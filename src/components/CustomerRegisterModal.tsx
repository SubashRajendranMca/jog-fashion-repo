import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import { BrandLogo } from './BrandLogo';
import { CustomerAuthForm } from './CustomerAuthForm';
import { EDITORIAL_EASE } from './motion/MotionPrimitives';

interface CustomerRegisterModalProps {
  open: boolean;
  onClose: () => void;
}

export function CustomerRegisterModal({
  open,
  onClose,
}: CustomerRegisterModalProps) {
  const { navigate, authUser } = useBrand();
  const [mode, setMode] = useState<'signin' | 'register'>('register');

  useEffect(() => {
    if (!open) return;
    setMode('register');
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (open && authUser) {
      onClose();
    }
  }, [open, authUser, onClose]);

  return (
    <AnimatePresence>
      {open && !authUser && (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="jog-register-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="fixed inset-0 bg-[#141412]/72"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.99 }}
            transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
            className="jog-scroll-thin relative z-10 max-h-[92vh] w-full max-w-[480px] overflow-y-auto border border-[#D6CFC2] bg-[#FBF9F4] text-[#141412] shadow-2xl"
          >
            <div className="h-[2px] w-full bg-[#FF4D0D]" />

            <div className="p-6 sm:p-9">
              <div className="flex items-start justify-between gap-4">
                <BrandLogo variant="dark" size="md" />
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close customer account popup"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#D6CFC2] text-[#141412] transition-colors hover:border-[#141412] hover:bg-[#141412] hover:text-[#FBF9F4]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="type-label mt-4 text-[#C23500]">JOG – John O&apos; Groats</p>
              <h2
                id="jog-register-modal-title"
                className="mt-1.5 font-display text-[clamp(1.85rem,4vw,2.45rem)] leading-[1.02] text-[#141412]"
              >
                {mode === 'signin' ? 'Customer Sign In' : 'Create Account'}
              </h2>
              <p className="mt-2 max-w-[42ch] text-[13.5px] leading-relaxed text-[#5C574F]">
                Sign in or register to stay connected with JOG. Customer accounts do not grant access to the Admin Dashboard.
              </p>

              <CustomerAuthForm
                defaultMode="register"
                idPrefix="modal-cust"
                compact
                onModeChange={setMode}
                onSignInSuccess={onClose}
              />

              <div className="mt-5 flex items-center justify-between border-t border-[#D6CFC2] pt-4">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate('/account');
                  }}
                  className="text-left text-[12.5px] font-medium text-[#5C574F] underline underline-offset-4 transition-colors hover:text-[#141412]"
                >
                  Open full Account page
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="font-sans text-[11px] font-semibold tracking-[0.12em] uppercase text-[#5C574F] transition-colors hover:text-[#C23500]"
                >
                  Maybe Later
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
