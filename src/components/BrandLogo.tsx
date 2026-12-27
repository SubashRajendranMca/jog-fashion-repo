import { useBrand } from '../context/BrandContext';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Renders the client's exact uploaded original JOG logo preserving original
 * lettering, proportions, and aspect ratio. Falls back to a clean placeholder
 * mark solely until the original logo file is supplied via Admin Studio.
 */
export function BrandLogo({
  variant = 'dark',
  size = 'md',
  className = '',
}: BrandLogoProps) {
  const { state } = useBrand();
  const logoSrc = state.content.logoImage;

  const heightClass =
    size === 'sm' ? 'h-7' : size === 'lg' ? 'h-12 sm:h-14' : 'h-8 sm:h-9';

  const textSizeClass =
    size === 'sm'
      ? 'text-xl tracking-[0.26em]'
      : size === 'lg'
        ? 'text-4xl sm:text-5xl tracking-[0.26em]'
        : 'text-2xl sm:text-[26px] tracking-[0.26em]';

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
        variant === 'light' ? 'text-white' : 'text-ink'
      } ${className}`}
    >
      JOG
    </span>
  );
}
