import { useRef, useState } from 'react';
import { useDesign } from '../DesignProvider';
import { useCanvasScene } from './useCanvasScene';
import { createSceneCamera, useSceneCamera } from './useSceneCamera';
import { useScenePreferences } from './useScenePreferences';
import { SignalCore } from './SignalCore';
import { drawTree } from './christmasTree';
import './christmas.css';

const initial = { pitch: -0.1, yaw: 0 };

export function isChristmas(date = new Date()) {
  return date.getMonth() === 11 || (date.getMonth() === 0 && date.getDate() <= 5);
}

export function ChristmasScene() {
  const [festive, setFestive] = useState(() => {
    try { return sessionStorage.getItem('mirrage-classic-signal') !== 'true'; }
    catch { return true; }
  });
  function toggle() {
    try { sessionStorage.setItem('mirrage-classic-signal', String(festive)); }
    catch { /* Selection still works without storage. */ }
    setFestive(!festive);
  }

  return <div className="christmas-display">
    <div className="christmas-switch">
      <button className="mxv-button" type="button" onClick={toggle}>
        {festive ? 'Original signal' : 'Christmas tree'}
      </button>
    </div>
    {festive ? <Tree /> : <SignalCore compact={false} />}
  </div>;
}

function Tree() {
  const { theme } = useDesign();
  const { motion, intensity, depth, palette, motionReason } = useScenePreferences();
  const [paused, setPaused] = useState(false);
  const [lit, setLit] = useState(true);
  const camera = useRef(createSceneCamera(initial));
  const time = useRef(0);
  const moving = motion && !paused;
  const { viewportRef, canvasRef, supported, invalidate } = useCanvasScene(frame => {
    const view = camera.current;
    if (!view.dragging) time.current += frame.delta * intensity;
    drawTree(frame, {
      yaw: view.yaw + time.current * 0.17 + (moving ? view.parallaxX : 0),
      pitch: Math.max(-0.28, Math.min(0.12, view.pitch + (moving ? view.parallaxY : 0))),
    }, time.current, depth, lit, palette, theme === 'light');
  }, { automatic: moving, compact: false });

  const toggleLights = () => setLit(value => !value);
  const navigation = useSceneCamera({
    cameraRef: camera, initial, interactive: depth && supported !== false, invalidate, onTap: toggleLights,
  });

  return <>
    {motion && <div className="christmas-snow" aria-hidden="true" data-light={theme === 'light'} data-paused={paused}><i /><i /><i /></div>}
    <section className="mxv-core christmas-tree" aria-label="Christmas tree">
      <div className="mxv-core-meta"><span>MRG / CHRISTMAS</span></div>
      <div {...navigation.bindings} ref={viewportRef} className="mxv-viewport mxv-core-viewport"
        data-rotatable={depth && supported !== false || undefined} role="button"
        aria-label="Christmas tree lights" aria-pressed={lit} tabIndex={0}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            if (!event.repeat) toggleLights();
          } else navigation.bindings.onKeyDown(event);
        }}>
        <canvas ref={canvasRef} className="mxv-canvas" hidden={supported === false} aria-hidden="true" />
        {supported === false && <svg className="mxv-fallback" viewBox="0 0 320 320" aria-hidden="true">
          <path d="M160 52 100 139h26l-54 63h35l-61 68h228l-61-68h35l-54-63h26Z" fill="none" stroke="currentColor" strokeWidth="2"/>
          <g fill={lit ? '#f9ba54' : 'currentColor'}>
            <path d="m160 16 6 15 17 1-13 11 4 16-14-9-14 9 4-16-13-11 17-1Z"/>
            {lit && [[144,110],[174,127],[182,164],[138,180],[112,231],[171,216],[211,247]].map(([x,y]) =>
              <circle key={x} cx={x} cy={y} r="5"/>)}
          </g>
        </svg>}
      </div>
      <div className="mxv-core-footer">
        <output className="mxv-status"><i aria-hidden="true" />Merry Christmas</output>
        <fieldset className="mxv-controls" aria-label="Christmas controls">
          <button type="button" className="mxv-button mxv-button--accent" aria-pressed={lit} onClick={toggleLights}>Lights</button>
          <button type="button" className="mxv-button" disabled={!motion} title={motionReason || undefined}
            aria-label={paused ? 'Resume tree and snow' : 'Pause tree and snow'} onClick={() => setPaused(!paused)}>
            {paused ? 'Resume' : 'Pause'}
          </button>
        </fieldset>
      </div>
      <p className="mxv-help">{depth && supported !== false && 'Drag or use arrow keys to rotate · '}Tap to toggle lights.</p>
    </section>
  </>;
}
