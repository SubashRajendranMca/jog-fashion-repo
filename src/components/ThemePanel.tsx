import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Moon, Palette, RotateCcw, Sun, X } from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import {
  BODY_FONT_OPTIONS,
  FONT_SCALE_OPTIONS,
  HEADING_FONT_OPTIONS,
  THEME_PRESETS,
  getBodyFontStack,
  getHeadingFontStack,
  isDarkHex,
} from '../data/themePresets';
import type { ThemeSettings } from '../types/brand';

const HEX_PATTERN = /^#[0-9a-fA-F]{6}$/;

interface ColorFieldProps {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}

function ColorField({ label, value, onChange }: ColorFieldProps) {
  const [draft, setDraft] = useState(value.toUpperCase());

  useEffect(() => {
    setDraft(value.toUpperCase());
  }, [value]);

  const handleTextChange = (raw: string) => {
    const normalized = raw.startsWith('#') ? raw : `#${raw}`;
    setDraft(normalized.toUpperCase());
    if (HEX_PATTERN.test(normalized)) {
      onChange(normalized.toUpperCase());
    }
  };

  const handleBlur = () => {
    if (!HEX_PATTERN.test(draft)) {
      setDraft(value.toUpperCase());
    }
  };

  return (
    <div className="flex items-center justify-between gap-3 border-b border-line/70 py-2.5 last:border-b-0">
      <span className="text-[13px] text-ink">{label}</span>
      <div className="flex items-center gap-2">
        <label className="relative flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center border border-line transition-transform hover:scale-105">
          <span
            className="block h-full w-full"
            style={{ backgroundColor: value }}
            aria-hidden="true"
          />
          <input
            type="color"
            value={HEX_PATTERN.test(value) ? value : '#1B1B19'}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="sr-only"
            aria-label={`Choose ${label}`}
          />
        </label>
        <input
          type="text"
          value={draft}
          onChange={(e) => handleTextChange(e.target.value)}
          onBlur={handleBlur}
          maxLength={7}
          spellCheck={false}
          className="h-7 w-[82px] border border-line bg-canvas px-2 font-mono text-[11px] tracking-[0.04em] text-ink focus:border-ink focus:outline-none"
          aria-label={`${label} hex value`}
        />
      </div>
    </div>
  );
}

interface ThemeControlsProps {
  compact?: boolean;
}

export function ThemeControls({ compact = false }: ThemeControlsProps) {
  const { state, updateTheme, resetTheme } = useBrand();
  const theme = state.theme;

  const applyPreset = (presetSettings: ThemeSettings) => {
    updateTheme({
      ...presetSettings,
      fontScale: theme.fontScale,
    });
  };

  const switchMode = (targetMode: 'light' | 'dark') => {
    if (theme.mode === targetMode) return;
    const targetPreset =
      targetMode === 'dark'
        ? THEME_PRESETS.find((p) => p.id === 'midnight-noir')
        : THEME_PRESETS.find((p) => p.id === 'ivory-editorial');
    if (targetPreset) {
      updateTheme({
        presetId: targetPreset.id,
        mode: targetMode,
        canvasColor: targetPreset.settings.canvasColor,
        surfaceColor: targetPreset.settings.surfaceColor,
        paperColor: targetPreset.settings.paperColor,
        lineColor: targetPreset.settings.lineColor,
        inkColor: targetPreset.settings.inkColor,
        mutedColor: targetPreset.settings.mutedColor,
        accentColor: targetPreset.settings.accentColor,
      });
    } else {
      updateTheme({ mode: targetMode });
    }
  };

  const patchColor = (key: keyof ThemeSettings, value: string) => {
    updateTheme({ [key]: value, presetId: 'custom' } as Partial<ThemeSettings>);
  };

  const handleReset = () => {
    resetTheme();
  };

  return (
    <div className={compact ? 'space-y-6' : 'grid grid-cols-1 gap-8 lg:grid-cols-12'}>
      <div className={compact ? 'space-y-6' : 'space-y-7 lg:col-span-7'}>
        {/* Mode Switch */}
        <section>
          <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-ink-muted">
            Appearance
          </p>
          <div className="mt-2.5 grid grid-cols-2 border border-line bg-canvas p-1">
            <button
              type="button"
              onClick={() => switchMode('light')}
              className={`inline-flex h-9 items-center justify-center gap-2 text-xs font-medium transition-colors ${
                theme.mode === 'light'
                  ? 'bg-ink text-canvas'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              Light
            </button>
            <button
              type="button"
              onClick={() => switchMode('dark')}
              className={`inline-flex h-9 items-center justify-center gap-2 text-xs font-medium transition-colors ${
                theme.mode === 'dark'
                  ? 'bg-ink text-canvas'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              Dark
            </button>
          </div>
        </section>

        {/* Presets */}
        <section>
          <div className="flex items-baseline justify-between">
            <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-ink-muted">
              Theme Presets
            </p>
            {theme.presetId === 'custom' && (
              <span className="text-[11px] text-ink-muted">Custom palette</span>
            )}
          </div>
          <div className={`mt-2.5 grid gap-2.5 ${compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`}>
            {THEME_PRESETS.map((preset) => {
              const active = theme.presetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.settings)}
                  className={`group flex flex-col border p-3 text-left transition-colors ${
                    active
                      ? 'border-ink bg-surface'
                      : 'border-line bg-canvas hover:border-ink-muted'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <div className="flex items-center -space-x-1">
                      <span
                        className="h-4 w-4 border border-black/15"
                        style={{ backgroundColor: preset.settings.canvasColor }}
                      />
                      <span
                        className="h-4 w-4 border border-black/15"
                        style={{ backgroundColor: preset.settings.surfaceColor }}
                      />
                      <span
                        className="h-4 w-4 border border-black/15"
                        style={{ backgroundColor: preset.settings.inkColor }}
                      />
                      <span
                        className="h-4 w-4 border border-black/15"
                        style={{ backgroundColor: preset.settings.accentColor }}
                      />
                    </div>
                    {active && <Check className="h-3.5 w-3.5 shrink-0 text-ink" />}
                  </div>
                  <span className="mt-2.5 text-[12px] font-medium text-ink">
                    {preset.name}
                  </span>
                  <span className="mt-0.5 text-[11px] leading-snug text-ink-muted">
                    {preset.note}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Colours */}
        <section>
          <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-ink-muted">
            Background &amp; Font Colours
          </p>
          <div className="mt-2 border border-line bg-paper px-4 py-1">
            <ColorField
              label="Background"
              value={theme.canvasColor}
              onChange={(hex) => patchColor('canvasColor', hex)}
            />
            <ColorField
              label="Secondary Surface"
              value={theme.surfaceColor}
              onChange={(hex) => patchColor('surfaceColor', hex)}
            />
            <ColorField
              label="Card & Panel"
              value={theme.paperColor}
              onChange={(hex) => patchColor('paperColor', hex)}
            />
            <ColorField
              label="Border Line"
              value={theme.lineColor}
              onChange={(hex) => patchColor('lineColor', hex)}
            />
            <ColorField
              label="Font Colour"
              value={theme.inkColor}
              onChange={(hex) => patchColor('inkColor', hex)}
            />
            <ColorField
              label="Muted Text"
              value={theme.mutedColor}
              onChange={(hex) => patchColor('mutedColor', hex)}
            />
            <ColorField
              label="Accent"
              value={theme.accentColor}
              onChange={(hex) => patchColor('accentColor', hex)}
            />
          </div>
        </section>
      </div>

      {/* Typography + Preview */}
      <div className={compact ? 'space-y-6' : 'space-y-7 lg:col-span-5'}>
        {/* Font Family */}
        <section className="space-y-4">
          <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-ink-muted">
            Font Style
          </p>
          <div className="space-y-3 border border-line bg-paper p-4">
            <label className="block">
              <span className="text-[12px] text-ink-muted">Heading Font</span>
              <select
                value={theme.headingFont}
                onChange={(e) => updateTheme({ headingFont: e.target.value, presetId: 'custom' })}
                className="mt-1.5 h-10 w-full border border-line bg-canvas px-3 text-[13px] text-ink focus:border-ink focus:outline-none"
                style={{ fontFamily: getHeadingFontStack(theme.headingFont) }}
              >
                {HEADING_FONT_OPTIONS.map((font) => (
                  <option key={font.value} value={font.value}>
                    {font.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-[12px] text-ink-muted">Body &amp; Navigation Font</span>
              <select
                value={theme.bodyFont}
                onChange={(e) => updateTheme({ bodyFont: e.target.value, presetId: 'custom' })}
                className="mt-1.5 h-10 w-full border border-line bg-canvas px-3 text-[13px] text-ink focus:border-ink focus:outline-none"
                style={{ fontFamily: getBodyFontStack(theme.bodyFont) }}
              >
                {BODY_FONT_OPTIONS.map((font) => (
                  <option key={font.value} value={font.value}>
                    {font.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        {/* Font Size Scale */}
        <section className="space-y-3">
          <div className="flex items-baseline justify-between">
            <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-ink-muted">
              Font Size
            </p>
            <span className="font-mono text-[12px] tabular-nums text-ink">
              {Math.round(theme.fontScale * 100)}%
            </span>
          </div>
          <div className="border border-line bg-paper p-4">
            <div className="grid grid-cols-4 gap-1.5">
              {FONT_SCALE_OPTIONS.map((opt) => {
                const active = Math.abs(theme.fontScale - opt.value) < 0.005;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => updateTheme({ fontScale: opt.value })}
                    className={`h-9 border text-[11px] font-medium transition-colors ${
                      active
                        ? 'border-ink bg-ink text-canvas'
                        : 'border-line bg-canvas text-ink-muted hover:border-ink hover:text-ink'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex items-center gap-3">
              <span className="text-[11px] text-ink-muted">A</span>
              <input
                type="range"
                min={0.85}
                max={1.25}
                step={0.01}
                value={theme.fontScale}
                onChange={(e) => updateTheme({ fontScale: parseFloat(e.target.value) })}
                className="h-1 flex-1 cursor-pointer appearance-none bg-line accent-ink"
                aria-label="Adjust font size scale"
              />
              <span className="text-[16px] font-medium text-ink">A</span>
            </div>
          </div>
        </section>

        {/* Live Preview */}
        <section>
          <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-ink-muted">
            Live Preview
          </p>
          <div
            className="mt-2.5 border p-5 transition-colors"
            style={{
              backgroundColor: theme.canvasColor,
              borderColor: theme.lineColor,
              color: theme.inkColor,
            }}
          >
            <p
              className="text-[11px] font-medium tracking-[0.14em] uppercase"
              style={{
                color: theme.mutedColor,
                fontFamily: getBodyFontStack(theme.bodyFont),
              }}
            >
              John O&apos; Groats
            </p>
            <h4
              className="mt-1.5 leading-tight font-normal"
              style={{
                fontFamily: getHeadingFontStack(theme.headingFont),
                fontSize: `${Math.round(28 * theme.fontScale)}px`,
              }}
            >
              Refined Menswear
            </h4>
            <p
              className="mt-2 leading-relaxed"
              style={{
                color: theme.mutedColor,
                fontFamily: getBodyFontStack(theme.bodyFont),
                fontSize: `${Math.round(13.5 * theme.fontScale)}px`,
              }}
            >
              Casual Shirts, Cotton Trousers, and Denim across our Tamil Nadu retail stores.
            </p>
            <span
              className="mt-4 inline-block px-4 py-1.5 text-[11px] font-medium tracking-[0.08em]"
              style={{
                backgroundColor: theme.accentColor,
                color: isDarkHex(theme.accentColor) ? '#F7F5F0' : '#1B1B19',
                fontFamily: getBodyFontStack(theme.bodyFont),
              }}
            >
              Accent Button
            </span>
          </div>
        </section>

        {/* Reset */}
        <div className="flex items-center justify-between border-t border-line pt-4">
          <p className="text-[11px] text-ink-muted">
            Saved automatically in your browser.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-9 items-center gap-1.5 border border-line px-3.5 text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-surface"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to Default
          </button>
        </div>
      </div>
    </div>
  );
}

export function ThemeDrawer() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 left-5 z-40 inline-flex h-10 items-center gap-2 border border-line bg-paper/95 px-3.5 text-[12px] font-medium tracking-[0.04em] text-ink shadow-[0_6px_24px_-12px_rgba(0,0,0,0.28)] backdrop-blur-md transition-colors hover:border-ink hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        aria-label="Open theme and typography customizer"
      >
        <Palette className="h-3.5 w-3.5" />
        <span>Theme</span>
      </button>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Theme and typography customizer">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
              onClick={() => setOpen(false)}
            />

            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 flex h-full w-full max-w-[390px] flex-col border-r border-line bg-paper text-ink shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-line px-6 py-4">
                <div>
                  <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-ink-muted">
                    Appearance
                  </p>
                  <h2 className="font-display text-2xl leading-tight font-normal text-ink">
                    Theme &amp; Typography
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-9 w-9 items-center justify-center border border-line text-ink-muted transition-colors hover:border-ink hover:text-ink"
                  aria-label="Close theme customizer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-5 jog-scroll-thin">
                <ThemeControls compact />
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
