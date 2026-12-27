import type { ThemeSettings } from '../types/brand';

export interface FontOption {
  label: string;
  value: string;
  stack: string;
}

export const HEADING_FONT_OPTIONS: FontOption[] = [
  {
    label: 'Cormorant Garamond',
    value: 'Cormorant Garamond',
    stack: '"Cormorant Garamond", Georgia, serif',
  },
  {
    label: 'Playfair Display',
    value: 'Playfair Display',
    stack: '"Playfair Display", Georgia, serif',
  },
  {
    label: 'Bodoni Moda',
    value: 'Bodoni Moda',
    stack: '"Bodoni Moda", Georgia, serif',
  },
  {
    label: 'Manrope',
    value: 'Manrope',
    stack: '"Manrope", -apple-system, BlinkMacSystemFont, sans-serif',
  },
  {
    label: 'DM Sans',
    value: 'DM Sans',
    stack: '"DM Sans", -apple-system, BlinkMacSystemFont, sans-serif',
  },
];

export const BODY_FONT_OPTIONS: FontOption[] = [
  {
    label: 'Manrope',
    value: 'Manrope',
    stack: '"Manrope", -apple-system, BlinkMacSystemFont, sans-serif',
  },
  {
    label: 'Plus Jakarta Sans',
    value: 'Plus Jakarta Sans',
    stack: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif',
  },
  {
    label: 'DM Sans',
    value: 'DM Sans',
    stack: '"DM Sans", -apple-system, BlinkMacSystemFont, sans-serif',
  },
  {
    label: 'Lora',
    value: 'Lora',
    stack: '"Lora", Georgia, serif',
  },
  {
    label: 'Source Serif 4',
    value: 'Source Serif 4',
    stack: '"Source Serif 4", Georgia, serif',
  },
];

export const FONT_SCALE_OPTIONS = [
  { label: 'Compact', value: 0.9 },
  { label: 'Default', value: 1 },
  { label: 'Comfortable', value: 1.08 },
  { label: 'Large', value: 1.16 },
];

export interface ThemePreset {
  id: string;
  name: string;
  note: string;
  settings: ThemeSettings;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'ivory-editorial',
    name: 'Ivory Editorial',
    note: 'Warm ivory canvas & deep charcoal',
    settings: {
      presetId: 'ivory-editorial',
      mode: 'light',
      canvasColor: '#F7F5F0',
      surfaceColor: '#ECE8DF',
      paperColor: '#FDFCFA',
      lineColor: '#D8D3C8',
      inkColor: '#1B1B19',
      mutedColor: '#5C5851',
      accentColor: '#3A3731',
      headingFont: 'Cormorant Garamond',
      bodyFont: 'Manrope',
      fontScale: 1,
    },
  },
  {
    id: 'midnight-noir',
    name: 'Midnight Noir',
    note: 'Deep obsidian canvas & ivory text',
    settings: {
      presetId: 'midnight-noir',
      mode: 'dark',
      canvasColor: '#111110',
      surfaceColor: '#1A1A18',
      paperColor: '#161614',
      lineColor: '#2E2D29',
      inkColor: '#F3F0E8',
      mutedColor: '#A9A49A',
      accentColor: '#C4B39B',
      headingFont: 'Cormorant Garamond',
      bodyFont: 'Manrope',
      fontScale: 1,
    },
  },
  {
    id: 'pure-gallery',
    name: 'Pure Gallery',
    note: 'Crisp white & jet black minimalism',
    settings: {
      presetId: 'pure-gallery',
      mode: 'light',
      canvasColor: '#FFFFFF',
      surfaceColor: '#F4F4F2',
      paperColor: '#FFFFFF',
      lineColor: '#E2E2DE',
      inkColor: '#111110',
      mutedColor: '#595956',
      accentColor: '#2C2C2A',
      headingFont: 'Bodoni Moda',
      bodyFont: 'DM Sans',
      fontScale: 1,
    },
  },
  {
    id: 'warm-stone',
    name: 'Warm Stone',
    note: 'Sand linen & rich espresso ink',
    settings: {
      presetId: 'warm-stone',
      mode: 'light',
      canvasColor: '#EFEAE0',
      surfaceColor: '#E3DCD0',
      paperColor: '#F8F4EC',
      lineColor: '#CCC3B3',
      inkColor: '#241F1A',
      mutedColor: '#635A50',
      accentColor: '#5B493A',
      headingFont: 'Playfair Display',
      bodyFont: 'Plus Jakarta Sans',
      fontScale: 1,
    },
  },
];

export const DEFAULT_THEME: ThemeSettings = THEME_PRESETS[0].settings;

export function getHeadingFontStack(name: string): string {
  return (
    HEADING_FONT_OPTIONS.find((opt) => opt.value === name)?.stack ??
    HEADING_FONT_OPTIONS[0].stack
  );
}

export function getBodyFontStack(name: string): string {
  return (
    BODY_FONT_OPTIONS.find((opt) => opt.value === name)?.stack ??
    BODY_FONT_OPTIONS[0].stack
  );
}

export function isDarkHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.45;
}

export function applyThemeToDocument(theme: ThemeSettings): void {
  const root = document.documentElement;
  const dark = theme.mode === 'dark' || isDarkHex(theme.canvasColor);

  root.style.setProperty('--color-canvas', theme.canvasColor);
  root.style.setProperty('--color-surface', theme.surfaceColor);
  root.style.setProperty('--color-paper', theme.paperColor);
  root.style.setProperty('--color-line', theme.lineColor);
  root.style.setProperty('--color-ink', theme.inkColor);
  root.style.setProperty('--color-ink-muted', theme.mutedColor);
  root.style.setProperty('--color-peat', theme.accentColor);
  root.style.setProperty('--color-footer-bg', dark ? '#090908' : theme.inkColor);
  root.style.setProperty('--color-footer-text', dark ? theme.inkColor : theme.canvasColor);
  root.style.setProperty('--font-display', getHeadingFontStack(theme.headingFont));
  root.style.setProperty('--font-sans', getBodyFontStack(theme.bodyFont));
  root.style.setProperty('--font-scale', String(theme.fontScale));

  if (dark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}
