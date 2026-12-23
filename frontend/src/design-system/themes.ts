import type { Theme } from '../data/mockData';

// CSS and canvas illustrations use the same colors. Accent colors also serve
// as foreground text on subtle tinted surfaces.
export const palettes = {
  dark: {
    ink: '#080e12', inkSoft: '#0d161b', panel: '#121e24', panelDeep: '#0e181e',
    white: '#f2f7f5', mutedLight: '#c1d0cc', muted: '#a1b5b1',
    line: '#35464d', lineSoft: '#26363d', controlLine: '#708588',
    lime: '#c6ff62', limeSoft: '#c6ff6217', blue: '#7edefe',
    orange: '#ffc17c', red: '#ff9f99', purple: '#ddbbff',
  },
  light: {
    ink: '#f5f8f6', inkSoft: '#eaf1ee', panel: '#ffffff', panelDeep: '#eef4f1',
    white: '#102521', mutedLight: '#304943', muted: '#49615c',
    line: '#becdc7', lineSoft: '#d8e2dd', controlLine: '#748781',
    lime: '#205f29', limeSoft: '#27833712', blue: '#075c7a',
    orange: '#804000', red: '#9b2230', purple: '#633795',
  },
} satisfies Record<Theme, Record<string, string>>;

export type Palette = typeof palettes.dark;

export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  for (const [name, value] of Object.entries(palettes[theme])) {
    const key = name.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase());
    root.style.setProperty('--' + key, value);
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', palettes[theme].ink);
}
