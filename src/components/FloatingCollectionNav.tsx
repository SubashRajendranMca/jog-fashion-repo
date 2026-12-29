import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import { EDITORIAL_EASE } from './motion/MotionPrimitives';
import { InstagramLink } from './InstagramLink';

export interface FloatingNavItem {
  id: string;
  label: string;
  thumbnail?: string;
}

interface FloatingCollectionNavProps {
  items: FloatingNavItem[];
  activeIndex: number;
  onSelect: (index: number) => void;
  /** Optional subtitle inside the bar (e.g., 'Next Chapter' or 'Collection') */
  contextLabel?: string;
  /** Show a subtle Back-to-Gallery action on detail pages */
  showBack?: boolean;
  onBack?: () => void;
}

const SITE_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Collections', href: '/collections' },
  { label: 'Catalogue', href: '/catalogue' },
  { label: 'About', href: '/about' },
  { label: 'Stores', href: '/stores' },
  { label: 'Contact', href: '/contact' },
  { label: 'Account', href: '/account' },
];

/**
 * Reference-inspired floating dark contextual navigator pill anchored at bottom center.
 * Shows the active collection thumbnail + label + prev/next arrows, and expands cleanly
 * into the full editorial site menu with instant access to every JOG route.
 */
export function FloatingCollectionNav({
  items,
  activeIndex,
  onSelect,
  contextLabel,
  showBack = false,
  onBack,
}: FloatingCollectionNavProps) {
  const { navigate, openEnquiryModal, state } = useBrand();
  const [expanded, setExpanded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const safeIdx =
    items.length > 0 ? ((activeIndex % items.length) + items.length) % items.length : 0;
  const activeItem = items[safeIdx];

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const handlePrev = () => {
    if (items.length < 2) return;
    onSelect((safeIdx - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    if (items.length < 2) return;
    onSelect((safeIdx + 1) % items.length);
  };

  const handleNavigate = (href: string) => {
    setMenuOpen(false);
    setExpanded(false);
    navigate(href);
  };

  if (!activeItem) return null;

  return (
    <>
      {/* Subtle scrim tint when pill is hovered/expanded (matches reference 00:52) */}
      <AnimatePresence>
        {(expanded || menuOpen) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            onClick={() => {
              setMenuOpen(false);
              setExpanded(false);
            }}
            aria-hidden="true"
            className="fixed inset-0 z-30 bg-[#141412]/38"
          />
        )}
      </AnimatePresence>

      {/* Full Editorial Navigation Overlay triggered from the pill */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
            role="dialog"
            aria-modal="true"
            aria-label="JOG Editorial Navigation"
            className="fixed right-4 bottom-24 left-4 z-50 mx-auto max-w-[780px] border border-[#FBF9F4]/14 bg-[#141412] p-6 text-[#FBF9F4] shadow-2xl sm:right-6 sm:left-6 sm:p-8"
          >
            <div className="flex items-center justify-between border-b border-[#FBF9F4]/12 pb-4">
              <span className="font-sans text-[11px] font-semibold tracking-[0.18em] uppercase text-[#8B867D]">
                JOG · John O&apos; Groats
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center text-[#FBF9F4]/75 transition-colors hover:text-[#FF4D0D]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-8 sm:grid-cols-12">
              {/* Left: Collection Previews */}
              <div className="sm:col-span-6">
                <p className="mb-3 font-sans text-[10.5px] font-semibold tracking-[0.16em] uppercase text-[#8B867D]">
                  Collections
                </p>
                <div className="space-y-2.5">
                  {items.map((item, idx) => {
                    const isCurrent = idx === safeIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onSelect(idx);
                          setMenuOpen(false);
                          setExpanded(false);
                        }}
                        className={`group flex w-full items-center gap-3.5 p-2 text-left transition-colors ${
                          isCurrent
                            ? 'bg-[#FBF9F4]/10 text-[#FBF9F4]'
                            : 'text-[#FBF9F4]/75 hover:bg-[#FBF9F4]/6 hover:text-[#FBF9F4]'
                        }`}
                      >
                        <div className="h-12 w-10 shrink-0 overflow-hidden bg-[#262522]">
                          {item.thumbnail && (
                            <img
                              src={item.thumbnail}
                              alt=""
                              className="h-full w-full object-cover object-top"
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="block font-sans text-[10px] tabular-nums tracking-[0.14em] text-[#8B867D]">
                            0{idx + 1}
                          </span>
                          <span className="block truncate font-display text-[1.25rem] leading-tight">
                            {item.label}
                          </span>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-[#FF4D0D] opacity-0 transition-opacity group-hover:opacity-100" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right: All Site Routes */}
              <div className="flex flex-col justify-between sm:col-span-6 sm:border-l sm:border-[#FBF9F4]/12 sm:pl-7">
                <div>
                  <p className="mb-3 font-sans text-[10.5px] font-semibold tracking-[0.16em] uppercase text-[#8B867D]">
                    Explore
                  </p>
                  <nav className="grid grid-cols-2 gap-x-4 gap-y-1.5" aria-label="Site directory">
                    {SITE_LINKS.map((link) => (
                      <button
                        key={link.href}
                        type="button"
                        onClick={() => handleNavigate(link.href)}
                        className="min-h-[38px] text-left font-sans text-[13.5px] font-medium text-[#FBF9F4]/85 transition-colors hover:text-[#FF4D0D]"
                      >
                        {link.label}
                      </button>
                    ))}
                  </nav>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#FBF9F4]/12 pt-5">
                  <InstagramLink variant="light" showUsername />
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setExpanded(false);
                      openEnquiryModal({ enquiryType: 'General Enquiry' });
                    }}
                    className="jog-btn-accent inline-flex min-h-[40px] items-center gap-2 px-5 font-sans text-[11px] font-semibold tracking-[0.14em] uppercase"
                  >
                    <span>Enquire</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <p className="mt-3 font-sans text-[11px] text-[#8B867D]">
                  {state.stores.map((s) => s.locality).join(' · ')}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Floating Bottom-Center Contextual Navigator Pill */}
      <div className="pointer-events-none fixed right-0 bottom-5 left-0 z-40 flex justify-center px-4 sm:bottom-6">
        <motion.nav
          aria-label="Collection navigator"
          onMouseEnter={() => setExpanded(true)}
          onMouseLeave={() => setExpanded(false)}
          layout
          transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
          className="pointer-events-auto flex h-[54px] items-center gap-1.5 rounded-full border border-[#FBF9F4]/14 bg-[#181715]/95 px-2 text-[#FBF9F4] shadow-[0_18px_40px_-14px_rgba(0,0,0,0.45)] backdrop-blur-md"
        >
          {showBack && onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to gallery"
              title="Back to gallery"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#FBF9F4]/78 transition-colors hover:bg-[#FBF9F4]/12 hover:text-[#FBF9F4]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}

          {items.length > 1 && (
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous collection"
              className={`inline-flex h-9 shrink-0 items-center justify-center rounded-full text-[#FBF9F4]/78 transition-all duration-200 hover:bg-[#FBF9F4]/12 hover:text-[#FBF9F4] ${
                expanded ? 'w-8 opacity-100' : 'w-8 opacity-75 sm:w-0 sm:overflow-hidden sm:opacity-0'
              }`}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={`Active collection: ${activeItem.label}. Open menu.`}
            className="flex min-w-0 items-center gap-3 rounded-full py-1 pr-3 pl-1 text-left transition-colors hover:bg-[#FBF9F4]/8"
          >
            <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-[#2A2926]">
              <AnimatePresence mode="popLayout">
                {activeItem.thumbnail && (
                  <motion.img
                    key={activeItem.id}
                    src={activeItem.thumbnail}
                    alt=""
                    initial={{ opacity: 0, scale: 1.12 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                    className="h-full w-full object-cover object-top"
                  />
                )}
              </AnimatePresence>
            </span>

            <span className="min-w-0 pr-1">
              {contextLabel && (
                <span className="block text-[9.5px] leading-none font-medium tracking-[0.12em] uppercase text-[#8B867D]">
                  {contextLabel}
                </span>
              )}
              <span className="block max-w-[140px] truncate whitespace-nowrap font-sans text-[12.5px] font-semibold tracking-[0.02em] text-[#FBF9F4]">
                {activeItem.label}
              </span>
            </span>

            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FBF9F4]/10 text-[#FBF9F4]/85">
              {menuOpen ? <X className="h-3.5 w-3.5" /> : <Menu className="h-3.5 w-3.5" />}
            </span>
          </button>

          {items.length > 1 && (
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next collection"
              className={`inline-flex h-9 shrink-0 items-center justify-center rounded-full text-[#FBF9F4]/78 transition-all duration-200 hover:bg-[#FBF9F4]/12 hover:text-[#FBF9F4] ${
                expanded ? 'w-8 opacity-100' : 'w-8 opacity-75 sm:w-0 sm:overflow-hidden sm:opacity-0'
              }`}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </motion.nav>
      </div>
    </>
  );
}
