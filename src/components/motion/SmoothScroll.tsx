import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const SCROLL_RESTORE_KEY = 'jog_gallery_scroll_y';

export function saveGalleryScroll(y?: number): void {
  try {
    const pos = typeof y === 'number' ? y : window.scrollY;
    window.sessionStorage.setItem(SCROLL_RESTORE_KEY, String(Math.round(pos)));
  } catch {
    // ignore storage errors
  }
}

export function consumeGalleryScroll(): number | null {
  try {
    const raw = window.sessionStorage.getItem(SCROLL_RESTORE_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(SCROLL_RESTORE_KEY);
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

interface SmoothScrollProps {
  enabled: boolean;
  locked: boolean;
  routeKey: string;
}

/**
 * Coordinates Lenis smooth inertia scrolling with GSAP ScrollTrigger.
 * Supports restoring homepage gallery scroll position after visiting a collection detail page.
 */
export function SmoothScroll({ enabled, locked, routeKey }: SmoothScrollProps) {
  const lenisRef = useRef<Lenis | null>(null);
  const prevRouteRef = useRef<string>(routeKey);

  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.35,
    });

    lenisRef.current = lenis;

    const onScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on('scroll', onScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.off('scroll', onScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [enabled]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (locked) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [locked]);

  useEffect(() => {
    if (!enabled) return;
    const prev = prevRouteRef.current;
    prevRouteRef.current = routeKey;

    const returningHomeFromCollection =
      routeKey === '/' && prev.startsWith('/collections');
    const savedY = returningHomeFromCollection ? consumeGalleryScroll() : null;
    const targetY = savedY ?? 0;

    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(targetY, { immediate: true });
    } else {
      window.scrollTo({ top: targetY, behavior: 'auto' });
    }

    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh(true);
    }, 120);
    const raf = window.requestAnimationFrame(() => {
      if (targetY > 0 && !lenis) {
        window.scrollTo({ top: targetY, behavior: 'auto' });
      }
      ScrollTrigger.refresh();
    });
    return () => {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(raf);
    };
  }, [enabled, routeKey]);

  return null;
}
