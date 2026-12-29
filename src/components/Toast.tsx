import { X } from 'lucide-react';
import { useBrand } from '../context/BrandContext';

export function Toast() {
  const { toast, dismissToast } = useBrand();
  if (!toast) return null;

  const isError = toast.tone === 'error';

  return (
    <div
      className={`jog-fade-in fixed right-4 bottom-4 z-[105] flex max-w-md items-center justify-between gap-4 border px-5 py-3.5 shadow-[0_14px_38px_-12px_rgba(20,20,18,0.4)] sm:right-6 sm:bottom-6 ${
        isError
          ? 'border-[#C23500] bg-[#8E2404] text-[#FBF9F4]'
          : 'border-[#FBF9F4]/18 bg-[#141412] text-[#FBF9F4]'
      }`}
      role={isError ? 'alert' : 'status'}
      aria-live="polite"
    >
      <p className="font-sans text-[13px] leading-relaxed">{toast.text}</p>
      <button
        type="button"
        onClick={dismissToast}
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-[#FBF9F4]/70 transition-colors hover:bg-[#FBF9F4]/10 hover:text-[#FBF9F4]"
        aria-label="Dismiss notification"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
