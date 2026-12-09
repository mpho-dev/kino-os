import { ThemeAccent } from '../types/os';

export interface ThemePalette {
  id: ThemeAccent;
  label: string;
  swatchLight: string;
  swatchDark: string;
  light: {
    accent: string;
    accentHover: string;
    onAccent: string;
    container: string;
    onContainer: string;
  };
  dark: {
    accent: string;
    accentHover: string;
    onAccent: string;
    container: string;
    onContainer: string;
  };
}

export const THEME_PALETTES: ThemePalette[] = [
  {
    id: 'pine',
    label: 'Pine',
    swatchLight: '#135D54',
    swatchDark: '#7ED8C8',
    light: {
      accent: '#135D54',
      accentHover: '#0F4C45',
      onAccent: '#FFFFFF',
      container: '#CBECE6',
      onContainer: '#08332E',
    },
    dark: {
      accent: '#7ED8C8',
      accentHover: '#6ACBB9',
      onAccent: '#042B25',
      container: '#13463F',
      onContainer: '#CBECE6',
    },
  },
  {
    id: 'cobalt',
    label: 'Cobalt',
    swatchLight: '#1E40AF',
    swatchDark: '#93C5FD',
    light: {
      accent: '#1E40AF',
      accentHover: '#193593',
      onAccent: '#FFFFFF',
      container: '#DBEAFE',
      onContainer: '#172554',
    },
    dark: {
      accent: '#93C5FD',
      accentHover: '#7AB4FC',
      onAccent: '#0B1D45',
      container: '#1E3A5F',
      onContainer: '#DBEAFE',
    },
  },
  {
    id: 'ochre',
    label: 'Ochre',
    swatchLight: '#8C4F0E',
    swatchDark: '#F3C47C',
    light: {
      accent: '#8C4F0E',
      accentHover: '#75410B',
      onAccent: '#FFFFFF',
      container: '#FDE7C8',
      onContainer: '#3B1F04',
    },
    dark: {
      accent: '#F3C47C',
      accentHover: '#EAB462',
      onAccent: '#2E1802',
      container: '#4A3010',
      onContainer: '#FDE7C8',
    },
  },
  {
    id: 'crimson',
    label: 'Crimson',
    swatchLight: '#9A2433',
    swatchDark: '#F3A2AD',
    light: {
      accent: '#9A2433',
      accentHover: '#821D2A',
      onAccent: '#FFFFFF',
      container: '#FADCE0',
      onContainer: '#420D14',
    },
    dark: {
      accent: '#F3A2AD',
      accentHover: '#EC8B98',
      onAccent: '#3B0B12',
      container: '#4F1B23',
      onContainer: '#FADCE0',
    },
  },
  {
    id: 'sage',
    label: 'Sage',
    swatchLight: '#3B5915',
    swatchDark: '#B6D986',
    light: {
      accent: '#3B5915',
      accentHover: '#304910',
      onAccent: '#FFFFFF',
      container: '#DFECCB',
      onContainer: '#1B2B07',
    },
    dark: {
      accent: '#B6D986',
      accentHover: '#A4CE6C',
      onAccent: '#172505',
      container: '#2A3E12',
      onContainer: '#DFECCB',
    },
  },
  {
    id: 'mono',
    label: 'Mono',
    swatchLight: '#181C1B',
    swatchDark: '#E8EEEC',
    light: {
      accent: '#181C1B',
      accentHover: '#2B3130',
      onAccent: '#FFFFFF',
      container: '#DFE4E2',
      onContainer: '#111413',
    },
    dark: {
      accent: '#E8EEEC',
      accentHover: '#D4DDD9',
      onAccent: '#101413',
      container: '#2A312F',
      onContainer: '#E8EEEC',
    },
  },
];

export function applyThemeCssVars(accent: ThemeAccent, isDark: boolean) {
  const palette =
    THEME_PALETTES.find((p) => p.id === accent) ?? THEME_PALETTES[0];
  const tokens = isDark ? palette.dark : palette.light;
  const root = document.documentElement;
  root.style.setProperty('--kino-accent', tokens.accent);
  root.style.setProperty('--kino-accent-hover', tokens.accentHover);
  root.style.setProperty('--kino-on-accent', tokens.onAccent);
  root.style.setProperty('--kino-container', tokens.container);
  root.style.setProperty('--kino-on-container', tokens.onContainer);
}
