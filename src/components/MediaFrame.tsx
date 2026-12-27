import { useState } from 'react';

interface MediaFrameProps {
  src?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  aspectClassName?: string;
  loading?: 'lazy' | 'eager';
  fallbackIndex?: string;
  fallbackTitle?: string;
  fallbackNote?: string;
  darkSurface?: boolean;
}

export function MediaFrame({
  src,
  alt,
  className = '',
  imgClassName = '',
  aspectClassName = 'aspect-[4/3]',
  loading = 'lazy',
  fallbackIndex,
  fallbackTitle = 'JOG',
  fallbackNote,
  darkSurface = false,
}: MediaFrameProps) {
  const [failed, setFailed] = useState(false);

  const showFallback = !src || failed;

  return (
    <div
      className={`relative overflow-hidden ${
        darkSurface
          ? 'border border-white/10 bg-[#262522]'
          : 'border border-line bg-surface'
      } ${aspectClassName} ${className}`}
    >
      {showFallback ? (
        <div
          className={`absolute inset-0 flex flex-col justify-between p-6 sm:p-8 ${
            darkSurface ? 'text-[#f6f4ef]' : 'text-ink'
          }`}
          role="img"
          aria-label={alt}
        >
          <div className="flex items-center justify-between text-[11px] font-medium tracking-[0.14em] opacity-60">
            <span className="tabular-nums">{fallbackIndex ?? 'JOG'}</span>
            <span>John O&apos; Groats</span>
          </div>

          <div className="my-auto py-2">
            <p className="font-display text-3xl leading-tight font-normal tracking-[-0.01em] sm:text-4xl">
              {fallbackTitle}
            </p>
            {fallbackNote && (
              <p className="mt-2 max-w-[30ch] text-[13px] leading-relaxed opacity-70">
                {fallbackNote}
              </p>
            )}
          </div>

          <div
            className={`flex items-center justify-between border-t pt-3 text-[11px] tracking-[0.06em] opacity-60 ${
              darkSurface ? 'border-white/15' : 'border-ink/12'
            }`}
          >
            <span>Image slot</span>
            <span>Admin Studio</span>
          </div>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={loading}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover ${
            /object-(top|bottom|left|right|center)/.test(imgClassName) ? '' : 'object-center'
          } transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${imgClassName}`}
        />
      )}
    </div>
  );
}
