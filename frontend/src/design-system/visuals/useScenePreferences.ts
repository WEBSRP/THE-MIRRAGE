import { useEffect, useState } from 'react';
import { useTheme } from '../../state/AppState';
import { palettes } from '../themes';

export function useScenePreferences() {
  const { theme } = useTheme();
  const [reducedMotion, setReducedMotion] = useState(() => (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ));

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  return {
    depth: true,
    motion: !reducedMotion,
    intensity: 1,
    palette: palettes[theme],
    mono: "'DM Mono', monospace",
    motionReason: reducedMotion ? 'Reduced motion preference' : '',
  };
}
