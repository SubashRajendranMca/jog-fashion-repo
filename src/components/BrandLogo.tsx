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
    size === 'sm' ? 'h-5 sm:h-6' : size === 'lg' ? 'h-10 sm:h-12' : 'h-6 sm:h-7';

  const textSizeClass =
    size === 'sm'
      ? 'text-[1.2rem] tracking-[0.04em]'
      : size === 'lg'
        ? 'text-[clamp(2.4rem,6vw,4rem)] tracking-[0.04em]'
        : 'text-[1.45rem] sm:text-[1.6rem] tracking-[0.05em]';

  if (logoSrc) {
    return (
      <img
        src={logoSrc}
        alt="JOG – John O' Groats logo"
        referrerPolicy="no-referrer"
        className={`w-auto max-w-[140px] object-contain ${heightClass} ${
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
