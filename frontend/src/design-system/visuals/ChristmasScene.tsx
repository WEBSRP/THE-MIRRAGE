import { useEffect, useRef, useState } from 'react';
import { useDesign } from '../DesignProvider';
import { useCanvasScene } from './useCanvasScene';
import { useScenePreferences } from './useScenePreferences';
import { SignalCore } from './SignalCore';
import { SantaFlight } from './SantaFlight';
import { drawTree } from './christmasTree';
import './christmas.css';

// One edition only. Use the same cutoff worldwide, including already-open tabs.
const start = Date.parse('2026-12-01T00:00:00+05:30');
const end = Date.parse('2027-01-02T00:00:00+05:30');

export function SeasonalSignal() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const boundary = now < start ? start : end;
    if (now >= end) return;
    const refresh = () => setNow(Date.now());
    // Long waits can overflow the signed 32-bit browser timeout.
    const timer = window.setTimeout(refresh, Math.min(boundary - Date.now(), 2_147_483_647));
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('pageshow', refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('pageshow', refresh);
    };
  }, [now]);

  return now >= start && now < end ? <ChristmasScene /> : <SignalCore compact={false} />;
}

function ChristmasScene() {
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
  const time = useRef(0);
  const moving = motion && !paused;
  const { viewportRef, canvasRef, supported } = useCanvasScene(frame => {
    time.current += frame.delta * intensity;
    drawTree(frame, time.current, depth, lit, palette, theme === 'light');
  }, { automatic: moving, compact: false });

  const toggleLights = () => setLit(value => !value);

  return <>
    {motion && <div className="christmas-snow" aria-hidden="true" data-light={theme === 'light'} data-paused={paused}><i /><i /><i /></div>}
    {motion && <SantaFlight paused={paused} />}
    <section className="mxv-core christmas-tree" aria-label="Christmas tree">
      <div className="mxv-core-meta"><span>MRG / CHRISTMAS</span></div>
      <div ref={viewportRef} className="mxv-viewport mxv-core-viewport"
        role="img" aria-label="Christmas tree with a golden star">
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
            aria-label={paused ? 'Resume Christmas animation' : 'Pause Christmas animation'} onClick={() => setPaused(!paused)}>
            {paused ? 'Resume' : 'Pause'}
          </button>
        </fieldset>
      </div>
    </section>
  </>;
}
