import { useRef, type ReactNode } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

export const URBAN_EASE: [number, number, number, number] = [0.19, 1, 0.22, 1];
export const EDITORIAL_EASE = URBAN_EASE;
export const LUXURY_EASE = URBAN_EASE;

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 34,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="pointer-events-none fixed top-0 right-0 left-0 z-[60] h-[2px] bg-[#FF4D0D]"
    />
  );
}

interface ClipRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: 'up' | 'left' | 'right' | 'center';
}

export function ClipReveal({
  children,
  className = '',
  delay = 0,
  direction = 'up',
}: ClipRevealProps) {
  const prefersReduced = useReducedMotion();

  const initialClip =
    direction === 'left'
      ? 'inset(0% 100% 0% 0%)'
      : direction === 'right'
        ? 'inset(0% 0% 0% 100%)'
        : direction === 'center'
          ? 'inset(8% 4% 8% 4%)'
          : 'inset(12% 0% 0% 0%)';

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ clipPath: initialClip, opacity: 0.4 }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.78, delay, ease: EDITORIAL_EASE }}
      className={`overflow-hidden ${className}`}
    >
      {children}
    </motion.div>
  );
}

interface MaskRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function MaskReveal({
  children,
  className = '',
  delay = 0,
  y = 28,
}: MaskRevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        initial={{ opacity: 0.01, y }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.72, delay, ease: EDITORIAL_EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}

interface FadeUpProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function FadeUp({ children, className = '', delay = 0 }: FadeUpProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0.01, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.58, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface ParallaxFrameProps {
  children: ReactNode;
  className?: string;
  offset?: number;
}

export function ParallaxFrame({
  children,
  className = '',
  offset = 32,
}: ParallaxFrameProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);
  const hasPositionClass = /\b(absolute|fixed|sticky)\b/.test(className);

  return (
    <div
      ref={ref}
      className={`${hasPositionClass ? '' : 'relative '}overflow-hidden ${className}`}
    >
      <motion.div
        style={prefersReduced ? undefined : { y }}
        className="h-full w-full scale-[1.1] will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

export function EditorialRule({
  className = '',
  tone = 'light',
}: {
  className?: string;
  tone?: 'light' | 'dark' | 'accent';
}) {
  const prefersReduced = useReducedMotion();
  const color =
    tone === 'accent'
      ? 'bg-[#FF4D0D]'
      : tone === 'dark'
        ? 'bg-[#FBF9F4]/20'
        : 'bg-line';

  if (prefersReduced) {
    return <div className={`h-px w-full ${color} ${className}`} />;
  }

  return (
    <motion.div
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.85, ease: EDITORIAL_EASE }}
      style={{ transformOrigin: 'left center' }}
      className={`h-px w-full ${color} ${className}`}
    />
  );
}
