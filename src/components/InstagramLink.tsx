import { useBrand } from '../context/BrandContext';

interface InstagramLinkProps {
  showUsername?: boolean;
  variant?: 'light' | 'dark';
  label?: string;
  className?: string;
}

/**
 * Clickable Instagram icon opening the official JOG profile in a new browser tab
 * without ever displaying the full URL string in the UI.
 */
export function InstagramLink({
  showUsername = false,
  variant = 'dark',
  label = 'Follow JOG on Instagram',
  className = '',
}: InstagramLinkProps) {
  const { state } = useBrand();
  const { instagramUrl, socialHandle } = state.content;

  return (
    <a
      href={instagramUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={`group inline-flex items-center gap-2.5 transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 ${
        variant === 'light'
          ? 'text-white focus-visible:outline-white'
          : 'text-ink focus-visible:outline-ink'
      } ${className}`}
    >
      <span
        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center border transition-colors duration-200 ${
          variant === 'light'
            ? 'border-white/35 group-hover:border-white group-hover:bg-white group-hover:text-obsidian'
            : 'border-ink/25 group-hover:border-ink group-hover:bg-ink group-hover:text-canvas'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      </span>
      {showUsername && (
        <span className="text-xs font-medium tracking-[0.06em]">
          @{socialHandle}
        </span>
      )}
    </a>
  );
}
