import { useBrand } from '../context/BrandContext';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Renders the client's exact uploaded original JOG logo preserving original
 * lettering, proportions, and aspect ratio. Falls back to the editorial
 * Bodoni Moda wordmark solely until an image file is uploaded via Admin Studio.
 */
export function BrandLogo({
  variant = 'dark',
  size = 'md',
  className = '',
}: BrandLogoProps) {
  const { state } = useBrand();
  const logoSrc = state.content.logoImage;

  const heightClass =
    size === 'sm' ? 'h-7' : size === 'lg' ? 'h-12 sm:h-16' : 'h-8 sm:h-9';

  const textSizeClass =
    size === 'sm'
      ? 'text-[1.45rem] tracking-[0.04em]'
      : size === 'lg'
        ? 'text-[clamp(3.2rem,8vw,5.25rem)] tracking-[0.04em]'
        : 'text-[1.95rem] sm:text-[2.15rem] tracking-[0.05em]';

  if (logoSrc) {
    return (
      <img
        src={logoSrc}
        alt="JOG – John O' Groats logo"
        referrerPolicy="no-referrer"
        className={`w-auto max-w-[180px] object-contain ${heightClass} ${
          variant === 'light' ? 'brightness-0 invert' : ''
        } ${className}`}
      />
    );
  }

  return (
    <span
      className={`inline-block shrink-0 whitespace-nowrap font-display font-medium leading-none ${textSizeClass} ${
        variant === 'light' ? 'text-[#FBF9F4]' : 'text-ink'
      } ${className}`}
    >
      JOG
    </span>
  );
}
