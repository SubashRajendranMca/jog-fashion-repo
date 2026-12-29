import type { ThemeSettings } from '../types/brand';

export interface FontOption {
  label: string;
  value: string;
  stack: string;
}

export const HEADING_FONT_OPTIONS: FontOption[] = [
  {
    label: 'Bodoni Moda',
    value: 'Bodoni Moda',
    stack: '"Bodoni Moda", Georgia, "Times New Roman", serif',
  },
  {
    label: 'Manrope',
    value: 'Manrope',
    stack: '"Manrope", -apple-system, BlinkMacSystemFont, sans-serif',
  },
];

export const BODY_FONT_OPTIONS: FontOption[] = [
  {
    label: 'Manrope',
    value: 'Manrope',
    stack: '"Manrope", -apple-system, BlinkMacSystemFont, sans-serif',
  },
];

export const FONT_SCALE_OPTIONS = [
  { label: 'Compact', value: 0.94 },
  { label: 'Default', value: 1 },
  { label: 'Comfortable', value: 1.06 },
  { label: 'Large', value: 1.12 },
];

export interface ThemePreset {
  id: string;
  name: string;
  note: string;
  settings: ThemeSettings;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'everyday-edit',
    name: 'Editorial Ivory',
    note: 'Warm ivory, deep black & JOG orange',
    settings: {
      presetId: 'everyday-edit',
      mode: 'light',
      canvasColor: '#EFEBE3',
      surfaceColor: '#E4DFD5',
      paperColor: '#FBF9F4',
      lineColor: '#D6CFC2',
      inkColor: '#141412',
      mutedColor: '#5C574F',
      accentColor: '#FF4D0D',
      headingFont: 'Bodoni Moda',
      bodyFont: 'Manrope',
      fontScale: 1,
    },
  },
  {
    id: 'midnight-noir',
    name: 'Deep Black',
    note: 'Cinematic charcoal & JOG orange accent',
    settings: {
      presetId: 'midnight-noir',
      mode: 'dark',
      canvasColor: '#141412',
      surfaceColor: '#1E1D1A',
      paperColor: '#191816',
      lineColor: '#2E2C27',
      inkColor: '#FBF9F4',
      mutedColor: '#ABA59B',
      accentColor: '#FF4D0D',
      headingFont: 'Bodoni Moda',
      bodyFont: 'Manrope',
      fontScale: 1,
    },
  },
  {
    id: 'soft-gallery',
    name: 'Soft White',
    note: 'Bright gallery paper & deep ink',
    settings: {
      presetId: 'soft-gallery',
      mode: 'light',
      canvasColor: '#FBF9F4',
      surfaceColor: '#EFEBE3',
      paperColor: '#FFFFFF',
      lineColor: '#DDD6C9',
      inkColor: '#141412',
      mutedColor: '#5C574F',
      accentColor: '#141412',
      headingFont: 'Bodoni Moda',
      bodyFont: 'Manrope',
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
  root.style.setProperty('--color-accent', '#FF4D0D');
  root.style.setProperty('--color-accent-ink', '#C23500');
  root.style.setProperty('--color-warm-grey', '#8B867D');
  root.style.setProperty('--color-olive', '#6E735C');
  root.style.setProperty('--color-sand', '#C9BFB0');
  root.style.setProperty('--color-obsidian', '#141412');
  root.style.setProperty('--color-footer-bg', '#141412');
  root.style.setProperty('--color-footer-text', '#FBF9F4');
  root.style.setProperty('--font-display', getHeadingFontStack(theme.headingFont));
  root.style.setProperty('--font-grotesk', getBodyFontStack(theme.bodyFont));
  root.style.setProperty('--font-serif-accent', '"Bodoni Moda", Georgia, serif');
  root.style.setProperty('--font-sans', getBodyFontStack(theme.bodyFont));
  root.style.setProperty('--font-scale', String(theme.fontScale));

  if (dark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}
