import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowUpRight } from 'lucide-react';
import { CAMPAIGN_MEDIA } from '../lib/campaignMedia';
import { BrandLogo } from './BrandLogo';

export const INTRO_STORAGE_KEY = 'jog_cinematic_intro_v3';

interface CinematicIntroProps {
  onComplete: () => void;
}

interface IntroPhotoLayer {
  id: string;
  src: string;
  alt: string;
  /** Initial clipPath mask revealing the photograph from a distinct direction */
  clipStart: string;
  /** Final clipPath (always full unclipped frame of its container) */
  clipEnd: string;
  /** Responsive frame geometry so successive shots overlap at varying scales & positions */
  frameClass: string;
  /** Focal crop class for clean framing without head cropping */
  focusClass: string;
  /** Subtle directional entry/drift offset in px */
  driftFrom: { x: number; y: number };
  driftTo: { x: number; y: number };
  /** Timeline overlap relative to previous photograph */
  offset: string;
  /** Duration of the clip-mask entrance */
  revealDuration: number;
  /** Starting image scale (settles smoothly to 1.0–1.03 for depth) */
  scaleStart: number;
  scaleEnd: number;
}

const INTRO_PHOTOS: IntroPhotoLayer[] = [
  {
    id: 'intro-layer-1',
    src: CAMPAIGN_MEDIA.fullHero,
    alt: 'South Asian male model walking in sunlit architectural courtyard wearing JOG menswear',
    clipStart: 'inset(100% 0% 0% 0%)',
    clipEnd: 'inset(0% 0% 0% 0%)',
    frameClass: 'inset-[10%_7%_12%_7%] sm:inset-[10%_10%_12%_8%] lg:inset-[11%_14%_13%_9%]',
    focusClass: 'object-[64%_20%]',
    driftFrom: { x: 0, y: 26 },
    driftTo: { x: 0, y: -12 },
    offset: '-=0.14',
    revealDuration: 0.62,
    scaleStart: 1.14,
    scaleEnd: 1.02,
  },
  {
    id: 'intro-layer-2',
    src: CAMPAIGN_MEDIA.edShirtMotion,
    alt: 'Men’s stone-grey casual shirt editorial portrait beneath pale limestone colonnade',
    clipStart: 'inset(0% 100% 0% 0%)',
    clipEnd: 'inset(0% 0% 0% 0%)',
    frameClass:
      'top-[8%] left-[4%] bottom-[12%] right-[16%] sm:top-[6%] sm:left-[5%] sm:bottom-[10%] sm:right-[42%] lg:top-[7%] lg:left-[6%] lg:bottom-[9%] lg:right-[49%]',
    focusClass: 'object-[50%_18%]',
    driftFrom: { x: -30, y: 12 },
    driftTo: { x: 8, y: -10 },
    offset: '-=0.22',
    revealDuration: 0.58,
    scaleStart: 1.16,
    scaleEnd: 1.02,
  },
  {
    id: 'intro-layer-3',
    src: CAMPAIGN_MEDIA.edShirtCollarMacro,
    alt: 'Close-up macro detail of ivory slub cotton shirt collar and matte button stitching',
    clipStart: 'inset(0% 0% 0% 100%)',
    clipEnd: 'inset(0% 0% 0% 0%)',
    frameClass:
      'top-[48%] left-[20%] bottom-[10%] right-[4%] sm:top-[44%] sm:left-[44%] sm:bottom-[8%] sm:right-[6%] lg:top-[42%] lg:left-[46%] lg:bottom-[10%] lg:right-[7%]',
    focusClass: 'object-center',
    driftFrom: { x: 34, y: 16 },
    driftTo: { x: -8, y: -6 },
    offset: '-=0.18',
    revealDuration: 0.52,
    scaleStart: 1.15,
    scaleEnd: 1.03,
  },
  {
    id: 'intro-layer-4',
    src: CAMPAIGN_MEDIA.edTrouserPortrait,
    alt: 'Tailored olive cotton twill trousers inside warm ivory plaster gallery',
    clipStart: 'inset(100% 0% 0% 0%)',
    clipEnd: 'inset(0% 0% 0% 0%)',
    frameClass:
      'top-[7%] left-[12%] bottom-[8%] right-[12%] sm:top-[5%] sm:left-[30%] sm:bottom-[7%] sm:right-[14%] lg:top-[6%] lg:left-[36%] lg:bottom-[6%] lg:right-[18%]',
    focusClass: 'object-[50%_18%]',
    driftFrom: { x: 14, y: 38 },
    driftTo: { x: -6, y: -12 },
    offset: '-=0.2',
    revealDuration: 0.6,
    scaleStart: 1.16,
    scaleEnd: 1.02,
  },
  {
    id: 'intro-layer-5',
    src: CAMPAIGN_MEDIA.edDenimFullbody,
    alt: 'Full-length menswear portrait in raw indigo denim and charcoal overshirt inside concrete courtyard',
    clipStart: 'inset(0% 0% 100% 0%)',
    clipEnd: 'inset(0% 0% 0% 0%)',
    frameClass:
      'top-[10%] left-[5%] bottom-[10%] right-[10%] sm:top-[8%] sm:left-[8%] sm:bottom-[8%] sm:right-[34%] lg:top-[8%] lg:left-[9%] lg:bottom-[8%] lg:right-[40%]',
    focusClass: 'object-[50%_18%]',
    driftFrom: { x: -20, y: -28 },
    driftTo: { x: 6, y: 8 },
    offset: '-=0.22',
    revealDuration: 0.58,
    scaleStart: 1.15,
    scaleEnd: 1.02,
  },
  {
    id: 'intro-layer-6',
    src: CAMPAIGN_MEDIA.edDenimStitchMacro,
    alt: 'Close-up editorial photograph of deep raw indigo denim weave, bronze rivet, and tonal stitching',
    clipStart: 'inset(14% 16% 14% 16%)',
    clipEnd: 'inset(0% 0% 0% 0%)',
    frameClass: 'inset-0',
    focusClass: 'object-center',
    driftFrom: { x: 0, y: 0 },
    driftTo: { x: 0, y: 0 },
    offset: '-=0.22',
    revealDuration: 0.68,
    scaleStart: 1.14,
    scaleEnd: 1.01,
  },
];

export function shouldPlayIntro(): boolean {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    return window.sessionStorage.getItem(INTRO_STORAGE_KEY) !== 'done';
  } catch {
    return false;
  }
}

export function markIntroDone(): void {
  try {
    window.sessionStorage.setItem(INTRO_STORAGE_KEY, 'done');
  } catch {
    // ignore storage errors
  }
}

/**
 * Reusable CinematicIntro overlay strictly scoped to the opening experience:
 * - 0.0–1.5s: Pure black screen, flanking labels & smooth 00 -> 100 serif counter
 * - 1.5–2.5s: JOG logo + JOHN O' GROATS masked brand reveal
 * - 2.5–6.0s: 6 overlapping multi-directional menswear campaign photographs
 * - 6.0–7.0s: Seamless vertical curtain reveal into the existing homepage
 * Always provides a working SKIP INTRO ↗ control and Escape key shortcut.
 */
export function CinematicIntro({ onComplete }: CinematicIntroProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const counterValueRef = useRef<HTMLSpanElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const exitTweenRef = useRef<gsap.core.Tween | null>(null);
  const finishedRef = useRef(false);
  const [counterAria, setCounterAria] = useState(0);

  const layers = useMemo(() => INTRO_PHOTOS, []);

  const dismissIntro = useCallback(
    (isSkip = false) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      markIntroDone();

      timelineRef.current?.kill();
      timelineRef.current = null;
      exitTweenRef.current?.kill();

      const root = rootRef.current;
      if (!root) {
        onComplete();
        return;
      }

      gsap.killTweensOf(root.querySelectorAll('*'));

      exitTweenRef.current = gsap.to(root, {
        clipPath: 'inset(0% 0% 100% 0%)',
        duration: isSkip ? 0.42 : 0.85,
        ease: 'expo.inOut',
        onComplete: () => {
          exitTweenRef.current = null;
          onComplete();
        },
      });
    },
    [onComplete]
  );

  // Escape key immediately skips intro
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dismissIntro(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dismissIntro]);

  useEffect(() => {
    finishedRef.current = false;
    const root = rootRef.current;
    if (!root) return;

    // Preload all intro photography + primary homepage campaign stills
    const preloadUrls = [
      ...layers.map((l) => l.src),
      CAMPAIGN_MEDIA.shirtsDetail,
      CAMPAIGN_MEDIA.trousersStride,
      CAMPAIGN_MEDIA.denimPortrait,
    ];
    let loadedCount = 0;
    const totalAssets = preloadUrls.length;
    let assetsReady = false;

    const markReady = () => {
      loadedCount += 1;
      if (loadedCount >= totalAssets) assetsReady = true;
    };

    const preloadedImages: HTMLImageElement[] = [];
    preloadUrls.forEach((url) => {
      const img = new Image();
      img.onload = markReady;
      img.onerror = markReady;
      img.src = url;
      preloadedImages.push(img);
    });

    // Guarantee slow or broken assets never delay the opening beyond 1.2s
    const assetCapTimer = window.setTimeout(() => {
      assetsReady = true;
    }, 1200);

    const ctx = gsap.context(() => {
      const counterProxy = { val: 0 };

      const tl = gsap.timeline({
        onComplete: () => dismissIntro(false),
      });
      timelineRef.current = tl;

      // 0.0–1.5s — Scene One: Black loading screen & 00 -> 100 serif counter
      tl.fromTo(
        '.jog-intro-label',
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.42,
          stagger: 0.05,
          ease: 'power3.out',
        },
        0
      );

      tl.fromTo(
        '.jog-intro-counter-inner',
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.45,
          ease: 'power4.out',
        },
        0.04
      );

      tl.to(
        counterProxy,
        {
          val: 100,
          duration: 1.42,
          ease: 'power2.inOut',
          onUpdate: () => {
            const raw = Math.round(counterProxy.val);
            const displayVal = !assetsReady && raw > 95 ? 95 : raw;
            const text = String(displayVal).padStart(2, '0');
            if (counterValueRef.current) {
              counterValueRef.current.textContent = text;
            }
            if (progressLineRef.current) {
              progressLineRef.current.style.transform = `scaleX(${displayVal / 100})`;
            }
            if (displayVal === 100 || displayVal % 25 === 0) {
              setCounterAria(displayVal);
            }
          },
          onComplete: () => {
            if (counterValueRef.current) {
              counterValueRef.current.textContent = '100';
            }
            if (progressLineRef.current) {
              progressLineRef.current.style.transform = 'scaleX(1)';
            }
            setCounterAria(100);
          },
        },
        0.05
      );

      // Exit Scene One cleanly (1.48–1.88s)
      tl.to(
        '.jog-intro-label-left',
        { x: 42, opacity: 0, duration: 0.38, ease: 'power3.in' },
        1.48
      );
      tl.to(
        '.jog-intro-label-right',
        { x: -42, opacity: 0, duration: 0.38, ease: 'power3.in' },
        1.48
      );
      tl.to(
        '.jog-intro-counter-inner',
        { yPercent: -110, opacity: 0, duration: 0.42, ease: 'power3.inOut' },
        1.48
      );
      tl.to(
        '.jog-intro-progress-wrap',
        { opacity: 0, scaleX: 0.5, duration: 0.32, ease: 'power2.in' },
        1.52
      );

      // 1.5–2.5s — Scene Two: JOG logo + JOHN O' GROATS masked brand reveal
      tl.fromTo(
        '.jog-intro-brand-item',
        { yPercent: 112, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power4.out',
        },
        1.72
      );

      tl.to(
        '.jog-intro-brand-stage',
        {
          opacity: 0,
          y: -18,
          duration: 0.36,
          ease: 'power2.in',
        },
        2.38
      );

      // 2.5–6.0s — Scene Three: 6 overlapping, multi-directional menswear photographs
      // Explicit timestamps prevent the longer scale-drift tweens from shifting subsequent layers
      const layerStarts = [2.5, 3.04, 3.56, 4.08, 4.62, 5.22];

      layers.forEach((layer, idx) => {
        const frameSel = `.jog-intro-frame-${idx}`;
        const imgSel = `.jog-intro-img-${idx}`;
        const startAt = layerStarts[idx] ?? 2.5 + idx * 0.54;

        tl.fromTo(
          frameSel,
          {
            clipPath: layer.clipStart,
            x: layer.driftFrom.x,
            y: layer.driftFrom.y,
            opacity: 1,
          },
          {
            clipPath: layer.clipEnd,
            x: layer.driftTo.x,
            y: layer.driftTo.y,
            duration: layer.revealDuration,
            ease: 'power4.inOut',
          },
          startAt
        );

        tl.fromTo(
          imgSel,
          { scale: layer.scaleStart },
          {
            scale: layer.scaleEnd,
            duration: layer.revealDuration + 0.65,
            ease: 'power2.out',
          },
          startAt
        );
      });

      // Hold final full-bleed indigo denim frame cleanly until 6.1s, then trigger seamless vertical curtain reveal
      tl.to({}, { duration: 0.01 }, 6.1);
    }, root);

    // Failsafe guarantee: intro can never permanently block access to the site
    const hardFailsafe = window.setTimeout(() => {
      dismissIntro(false);
    }, 8400);

    return () => {
      window.clearTimeout(assetCapTimer);
      window.clearTimeout(hardFailsafe);
      timelineRef.current?.kill();
      timelineRef.current = null;
      exitTweenRef.current?.kill();
      exitTweenRef.current = null;
      preloadedImages.length = 0;
      ctx.revert();
    };
  }, [dismissIntro, layers]);

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="JOG – John O' Groats opening campaign sequence"
      className="fixed inset-0 z-[120] overflow-hidden bg-[#000000] text-[#FBF9F4] select-none"
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
    >
      {/* Screen-reader live counter status */}
      <span className="sr-only" aria-live="polite">
        Loading {counterAria} percent
      </span>

      {/* Scene One — Pure black loading screen with flanking category markers & 00->100 serif counter */}
      <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-6 sm:px-10 lg:px-16">
        <div className="grid w-full max-w-[1440px] grid-cols-1 items-center gap-6 md:grid-cols-[1fr_auto_1fr] md:gap-10">
          {/* Left flanking labels */}
          <div className="jog-intro-label-left hidden items-center justify-between pr-8 font-sans text-[10.5px] font-medium tracking-[0.22em] uppercase text-[#FBF9F4]/68 md:flex">
            <span className="jog-intro-label opacity-0">Casual Shirts</span>
            <span className="jog-intro-label opacity-0">Cotton Trousers</span>
          </div>

          {/* Centered Minimal Serif Counter */}
          <div className="flex flex-col items-center justify-center">
            <div className="overflow-hidden px-2">
              <span
                ref={counterValueRef}
                className="jog-intro-counter-inner block min-w-[2.4ch] text-center font-display text-[clamp(4.6rem,14.5vw,9.8rem)] leading-[0.9] font-normal tracking-[-0.035em] tabular-nums text-[#FBF9F4] opacity-0"
              >
                00
              </span>
            </div>

            <div className="jog-intro-progress-wrap mt-6 h-[1px] w-28 overflow-hidden bg-[#FBF9F4]/18 sm:w-36">
              <div
                ref={progressLineRef}
                className="h-full w-full origin-left bg-[#FBF9F4]"
                style={{ transform: 'scaleX(0)' }}
              />
            </div>

            <p className="jog-intro-label mt-4 font-sans text-[10px] font-medium tracking-[0.22em] uppercase text-[#FBF9F4]/55 opacity-0 md:hidden">
              Casual Shirts · Trousers · Denim
            </p>
          </div>

          {/* Right flanking labels */}
          <div className="jog-intro-label-right hidden items-center justify-between pl-8 font-sans text-[10.5px] font-medium tracking-[0.22em] uppercase text-[#FBF9F4]/68 md:flex">
            <span className="jog-intro-label opacity-0">Denim</span>
            <span className="jog-intro-label opacity-0">Tamil Nadu</span>
          </div>
        </div>
      </div>

      {/* Scene Two — JOG Logo + JOHN O' GROATS Masked Reveal */}
      <div className="jog-intro-brand-stage pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center">
        <div className="overflow-hidden py-1">
          <div className="jog-intro-brand-item opacity-0">
            <BrandLogo variant="light" size="lg" />
          </div>
        </div>
        <div className="mt-3 overflow-hidden py-0.5">
          <p className="jog-intro-brand-item font-sans text-[11px] font-medium tracking-[0.34em] uppercase text-[#FBF9F4]/82 opacity-0 sm:text-[12.5px]">
            John O&apos; Groats
          </p>
        </div>
      </div>

      {/* Scene Three — Overlapping Multi-Directional Menswear Campaign Photography */}
      <div
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden bg-[#000000]"
        aria-hidden="true"
      >
        {layers.map((layer, idx) => (
          <div
            key={layer.id}
            className={`jog-intro-frame-${idx} absolute overflow-hidden bg-[#000000] opacity-0 will-change-transform ${layer.frameClass}`}
            style={{ zIndex: idx + 1 }}
          >
            <img
              src={layer.src}
              alt={layer.alt}
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              className={`jog-intro-img-${idx} h-full w-full object-cover will-change-transform ${layer.focusClass}`}
            />
          </div>
        ))}
      </div>

      {/* Always-Visible Minimal SKIP INTRO ↗ Control */}
      <div className="pointer-events-none absolute right-0 bottom-7 left-0 z-40 flex justify-center px-5 sm:bottom-8">
        <button
          type="button"
          onClick={() => dismissIntro(true)}
          aria-label="Skip introduction"
          className="pointer-events-auto inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#FBF9F4]/22 bg-[#0A0A09]/78 px-5 font-sans text-[10.5px] font-semibold tracking-[0.18em] uppercase text-[#FBF9F4] backdrop-blur-md transition-colors duration-200 hover:border-[#FBF9F4] hover:bg-[#FBF9F4] hover:text-[#000000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBF9F4]"
        >
          <span>Skip Intro</span>
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
        </button>
      </div>
    </div>
  );
}
