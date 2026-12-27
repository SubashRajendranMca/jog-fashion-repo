import { X } from 'lucide-react';
import { useBrand } from '../context/BrandContext';

export function Toast() {
  const { toast, dismissToast } = useBrand();
  if (!toast) return null;

  return (
    <div
      className="fixed right-5 bottom-5 z-50 flex max-w-md items-center justify-between gap-4 border px-5 py-3.5 shadow-lg transition-all jog-fade-in"
      style={{
        backgroundColor: toast.tone === 'error' ? '#3d1c1a' : '#141413',
        borderColor: toast.tone === 'error' ? '#7a3531' : '#3a3834',
        color: '#f7f6f3',
      }}
      role="status"
      aria-live="polite"
    >
      <p className="text-xs leading-relaxed">{toast.text}</p>
      <button
        type="button"
        onClick={dismissToast}
        className="shrink-0 opacity-70 transition-opacity hover:opacity-100"
        aria-label="Dismiss notification"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
