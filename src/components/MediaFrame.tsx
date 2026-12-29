import { useEffect, useState } from 'react';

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

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const showFallback = !src || failed;

  return (
    <div
      className={`relative overflow-hidden ${
        darkSurface ? 'bg-[#1E1D1A]' : 'bg-[#E4DFD5]'
      } ${aspectClassName} ${className}`}
    >
      {showFallback ? (
        <div
          className={`absolute inset-0 flex flex-col justify-between p-6 sm:p-8 ${
            darkSurface ? 'text-[#FBF9F4]' : 'text-ink'
          }`}
          role="img"
          aria-label={alt}
        >
          <div className="flex items-center justify-between font-sans text-[11px] font-semibold tracking-[0.14em] uppercase opacity-60">
            <span className="tabular-nums">{fallbackIndex ?? 'JOG'}</span>
            <span>John O&apos; Groats</span>
          </div>

          <div className="my-auto py-2">
            <p className="font-display text-2xl leading-tight sm:text-3xl">
              {fallbackTitle}
            </p>
            {fallbackNote && (
              <p className="mt-2 max-w-[30ch] text-[13px] leading-relaxed opacity-70">
                {fallbackNote}
              </p>
            )}
          </div>

          <div
            className={`border-t pt-3 font-sans text-[11px] font-medium tracking-[0.12em] uppercase opacity-45 ${
              darkSurface ? 'border-[#FBF9F4]/15' : 'border-ink/12'
            }`}
          >
            The Everyday Edit
          </div>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={loading}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`jog-editorial-photo h-full w-full object-cover ${
            /object-(top|bottom|left|right|center|\[)/.test(imgClassName)
              ? ''
              : 'object-center'
          } transition-transform duration-[900ms] ease-[cubic-bezier(0.19,1,0.22,1)] ${imgClassName}`}
        />
      )}
    </div>
  );
}
