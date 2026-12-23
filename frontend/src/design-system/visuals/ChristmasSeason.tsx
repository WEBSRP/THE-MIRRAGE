import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useTheme } from '../../state/AppState';
import { useScenePreferences } from './useScenePreferences';
import './christmas.css';

// One edition only. Use the same cutoff worldwide, including already-open tabs.
const start = Date.parse('2026-12-01T00:00:00+05:30');
const end = Date.parse('2027-01-02T00:00:00+05:30');

function useChristmasDates() {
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

  return now >= start && now < end;
}

type Season = {
  active: boolean;
  festive: boolean;
  paused: boolean;
  snow: boolean;
  toggle: () => void;
  togglePause: () => void;
};

const ChristmasContext = createContext<Season | null>(null);

export function useChristmas() {
  const season = useContext(ChristmasContext);
  if (!season) throw new Error('ChristmasSeason is missing');
  return season;
}

export function ChristmasSeason({ children }: { children: ReactNode }) {
  const active = useChristmasDates();
  const { theme } = useTheme();
  const { motion } = useScenePreferences();
  const [paused, setPaused] = useState(false);
  const [festive, setFestive] = useState(() => {
    try { return sessionStorage.getItem('mirrage-classic-signal') !== 'true'; }
    catch { return true; }
  });
  function toggle() {
    try { sessionStorage.setItem('mirrage-classic-signal', String(festive)); }
    catch { /* Selection still works without storage. */ }
    setFestive(!festive);
  }

  const togglePause = () => setPaused(value => !value);
  const snow = active && motion && festive;
  return <ChristmasContext.Provider value={{ active, festive, paused, snow, toggle, togglePause }}>
    {snow && <div className="christmas-snow" aria-hidden="true" data-light={theme === 'light'} data-paused={paused}>
      <i /><i /><i />
    </div>}
    {children}
  </ChristmasContext.Provider>;
}

export function SnowControl() {
  const { snow, paused, togglePause } = useChristmas();
  if (!snow) return null;
  return <button type="button" className="snow-control" onClick={togglePause}>
    {paused ? 'Resume snow' : 'Pause snow'}
  </button>;
}
