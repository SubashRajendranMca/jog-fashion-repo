import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import { BrandLogo } from './BrandLogo';
import { CustomerAuthForm, type CustomerAuthMode } from './CustomerAuthForm';
import { EDITORIAL_EASE } from './motion/MotionPrimitives';
import aboutEditorialImg from '../assets/images/ed_trouser_portrait_1798522887414.jpg';
import enquiryEditorialImg from '../assets/images/ed_shirt_editorial_motion_1798522884533.jpg';

export type AuthPopupLocation = 'about' | 'enquiry';

interface CustomerRegisterModalProps {
  open: boolean;
  location: AuthPopupLocation;
  onClose: () => void;
  onAuthComplete?: () => void;
  onRegisterComplete?: () => void;
}

const LOCATION_COPY: Record<
  AuthPopupLocation,
  {
    eyebrow: string;
    editorialTitle: string;
    editorialNote: string;
    image: string;
    imageAlt: string;
    imageFocus: string;
    defaultMode: 'signin' | 'register';
  }
> = {
  about: {
    eyebrow: 'About JOG',
    editorialTitle: 'Modern Menswear. Timeless Character.',
    editorialNote:
      'Create a customer account to stay connected with new collections and store releases across Tamil Nadu.',
    image: aboutEditorialImg,
    imageAlt: 'JOG menswear olive cotton trousers and knit polo inside warm ivory plaster gallery',
    imageFocus: 'object-[50%_18%]',
    defaultMode: 'register',
  },
  enquiry: {
    eyebrow: 'Enquiry Concierge',
    editorialTitle: 'Personal Care for Every Wardrobe.',
    editorialNote:
      'Sign in or create a customer account alongside your enquiry for a closer connection with our retail team.',
    image: enquiryEditorialImg,
    imageAlt: 'JOG menswear grey casual shirt and charcoal trousers under pale stone colonnade',
    imageFocus: 'object-[50%_18%]',
    defaultMode: 'signin',
  },
};

export function CustomerRegisterModal({
  open,
  location,
  onClose,
  onAuthComplete,
  onRegisterComplete,
}: CustomerRegisterModalProps) {
  const { navigate, authUser } = useBrand();
  const prefersReducedMotion = useReducedMotion();
  const copy = LOCATION_COPY[location];

  const [mode, setMode] = useState<CustomerAuthMode>(copy.defaultMode);

  useEffect(() => {
    if (!open) return;
    setMode(copy.defaultMode);
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, copy.defaultMode, onClose]);

  useEffect(() => {
    if (open && authUser) {
      onAuthComplete?.();
    }
  }, [open, authUser, onAuthComplete]);

  const titleText =
    mode === 'signin'
      ? 'Welcome Back'
      : mode === 'register'
        ? 'Create Account'
        : 'Reset Password';

  const subtitleText =
    mode === 'signin'
      ? "Sign in with your JOG customer account or continue with Google."
      : mode === 'register'
        ? "Join JOG – John O' Groats. Customer accounts never grant admin dashboard access."
        : "Recover access to your JOG customer account securely.";

  return (
    <AnimatePresence>
      {open && !authUser && (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center p-3.5 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="jog-auth-modal-title"
        >
          {/* Forest-tinted backdrop overlay */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.28, ease: EDITORIAL_EASE }}
            onClick={onClose}
            className="fixed inset-0 bg-[#10261C]/68 backdrop-blur-[3px]"
          />

          {/* Editorial Split-Panel Luxury Modal */}
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 24, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 14, scale: 0.97 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.4,
              ease: EDITORIAL_EASE,
            }}
            className="relative z-10 flex max-h-[92vh] w-full max-w-[880px] flex-col overflow-hidden rounded-2xl border border-[#C4A15D]/35 bg-[#FBF9F4] text-[#1A3025] shadow-[0_34px_90px_-24px_rgba(12,34,24,0.58)] md:grid md:grid-cols-12"
          >
            {/* Subtle animated antique-gold top hairline */}
            <div className="pointer-events-none absolute top-0 right-0 left-0 z-20 h-[3px] overflow-hidden bg-gradient-to-r from-[#9F7D3C] via-[#C4A15D] to-[#DFC896]">
              {!prefersReducedMotion && (
                <motion.div
                  aria-hidden="true"
                  initial={{ x: '-100%' }}
                  animate={{ x: '200%' }}
                  transition={{ duration: 1.8, ease: EDITORIAL_EASE, delay: 0.2 }}
                  className="h-full w-1/2 bg-gradient-to-r from-transparent via-[#FBF9F4]/70 to-transparent"
                />
              )}
            </div>

            {/* Always-visible circular Close (X) button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sign in and create account popup"
              className="absolute top-3.5 right-3.5 z-30 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#FBF9F4]/35 bg-[#133325]/70 text-[#FBF9F4] backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:border-[#C4A15D] hover:bg-[#133325] hover:text-[#DFC896] focus-visible:outline-[#C4A15D] md:top-5 md:right-5 md:border-[#D8D1C4] md:bg-[#FFFFFF]/90 md:text-[#1A4331] md:hover:border-[#1A4331] md:hover:bg-[#1A4331] md:hover:text-[#FBF9F4]"
            >
              <X className="h-4 w-4" strokeWidth={2} />
            </button>

            {/* Left / Top Editorial Menswear Visual Panel */}
            <div className="relative h-[168px] shrink-0 overflow-hidden bg-[#1A4331] md:col-span-5 md:h-auto">
              <motion.img
                src={copy.image}
                alt={copy.imageAlt}
                initial={prefersReducedMotion ? false : { scale: 1.07 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.9, ease: EDITORIAL_EASE }}
                className={`h-full w-full object-cover ${copy.imageFocus}`}
              />
              {/* Forest green editorial scrim */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#10261C]/92 via-[#1A4331]/42 to-[#10261C]/35 md:bg-gradient-to-t md:from-[#10261C]/94 md:via-[#1A4331]/28 md:to-[#10261C]/35"
              />
              {/* Subtle inner antique-gold editorial border */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3.5 hidden rounded-xl border border-[#C4A15D]/28 md:block"
              />

              <div className="relative z-10 flex h-full flex-col justify-between p-5 text-[#FBF9F4] md:p-8">
                <BrandLogo variant="light" size="sm" />

                <div>
                  <p className="inline-flex items-center gap-2 font-sans text-[10px] font-semibold tracking-[0.2em] uppercase text-[#DFC896]">
                    <span className="inline-block h-px w-5 bg-[#C4A15D]" />
                    {copy.eyebrow}
                  </p>
                  <h3 className="mt-1.5 font-display text-[1.45rem] leading-[1.08] tracking-[-0.02em] text-[#FBF9F4] md:mt-2.5 md:text-[2rem]">
                    {copy.editorialTitle}
                  </h3>
                  <p className="mt-3 hidden max-w-[28ch] text-[13px] leading-relaxed text-[#E7E2D8]/88 md:block">
                    {copy.editorialNote}
                  </p>
                  <p className="mt-5 hidden border-t border-[#C4A15D]/25 pt-3.5 font-sans text-[10px] font-medium tracking-[0.16em] uppercase text-[#D8D1C4] md:block">
                    Komarapalayam · Sankagiri · Edappadi · Sathyamangalam
                  </p>
                </div>
              </div>
            </div>

            {/* Right / Bottom Warm Ivory Form Panel */}
            <div className="jog-scroll-thin flex-1 overflow-y-auto px-6 py-6 sm:px-8 sm:py-7 md:col-span-7 md:px-10 md:py-9">
              <div className="pr-8">
                <p className="font-sans text-[10.5px] font-semibold tracking-[0.18em] uppercase text-[#8F6F31]">
                  JOG – John O&apos; Groats
                </p>
                <h2
                  id="jog-auth-modal-title"
                  className="mt-1 font-display text-[clamp(1.85rem,3.4vw,2.4rem)] leading-[1.02] tracking-[-0.02em] text-[#1A4331]"
                >
                  {titleText}
                </h2>
                <p className="mt-2 max-w-[42ch] text-[13.5px] leading-relaxed text-[#5C645E]">
                  {subtitleText}
                </p>
              </div>

              <CustomerAuthForm
                defaultMode={copy.defaultMode}
                idPrefix="modal-cust"
                compact
                variant="luxury"
                onModeChange={setMode}
                onSignInSuccess={() => {
                  onAuthComplete?.();
                }}
                onRegisterSuccess={onRegisterComplete}
              />

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2DBD0] pt-4">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate('/account');
                  }}
                  className="text-left font-sans text-[12px] font-medium text-[#5C645E] underline underline-offset-4 transition-colors hover:text-[#1A4331]"
                >
                  Open Account page
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="font-sans text-[11px] font-semibold tracking-[0.14em] uppercase text-[#5C645E] transition-colors hover:text-[#8F6F31]"
                >
                  Continue Browsing
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
