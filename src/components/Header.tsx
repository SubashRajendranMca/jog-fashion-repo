import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown, MapPin, Menu, UserRound, X } from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import { BrandLogo } from './BrandLogo';
import { InstagramLink } from './InstagramLink';
import { EDITORIAL_EASE } from './motion/MotionPrimitives';
import { getCollectionFocusClass } from '../lib/mediaFocus';
import type { CollectionTransitionRect } from './CollectionTransition';

const NAV_ITEMS = [
  { label: 'Collections', href: '/collections', hasMenu: true },
  { label: 'Catalogue', href: '/catalogue' },
  { label: 'About', href: '/about' },
  { label: 'Stores', href: '/stores' },
  { label: 'Contact', href: '/contact' },
];

interface HeaderProps {
  onMobileMenuChange?: (open: boolean) => void;
  onCollectionNavigate?: (
    slug: string,
    image?: string,
    name?: string,
    index?: number,
    sourceRect?: CollectionTransitionRect | null
  ) => void;
}

export function Header({ onMobileMenuChange, onCollectionNavigate }: HeaderProps) {
  const { route, navigate, openEnquiryModal, state } = useBrand();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const isImmersiveGallery = route.pathname === '/';
  const isCollectionView =
    route.pathname === '/collections' || route.pathname.startsWith('/collections/');

  const visibleCollections = state.collections
    .filter((c) => c.visible)
    .sort((a, b) => (a.displayOrder ?? a.sortOrder) - (b.displayOrder ?? b.sortOrder));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setCollectionsOpen(false);
  }, [route.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    onMobileMenuChange?.(mobileOpen);
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen, onMobileMenuChange]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!collectionsOpen && !mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCollectionsOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [collectionsOpen, mobileOpen]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setCollectionsOpen(false);
      }
    };
    if (collectionsOpen) {
      document.addEventListener('mousedown', onClickOutside);
    }
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [collectionsOpen]);

  const handleNav = (href: string) => {
    setMobileOpen(false);
    setCollectionsOpen(false);
    navigate(href);
  };

  const handleCollectionSelect = (
    col: (typeof visibleCollections)[number],
    idx: number
  ) => {
    setMobileOpen(false);
    setCollectionsOpen(false);
    if (onCollectionNavigate) {
      onCollectionNavigate(col.slug, col.coverImage, col.name, idx, null);
    } else {
      navigate(`/collections/${col.slug}`);
    }
  };

  const handleEnquire = () => {
    setMobileOpen(false);
    setCollectionsOpen(false);
    openEnquiryModal({ enquiryType: 'General Enquiry' });
  };

  const openDropdown = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    setCollectionsOpen(true);
  };

  const scheduleCloseDropdown = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setCollectionsOpen(false), 140);
  };

  const useLightText = mobileOpen || (isCollectionView && !scrolled);

  // Ultra-minimal gallery ceiling on the immersive homepage (matches reference 00:08)
  if (isImmersiveGallery && !mobileOpen) {
    return (
      <>
        <header
          className={`pointer-events-none fixed top-0 right-0 left-0 z-40 transition-colors duration-300 ${
            scrolled ? 'text-ink' : 'text-ink'
          }`}
        >
          <div className="mx-auto flex h-[54px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
            {/* Left: Crisp original JOG logo / wordmark */}
            <button
              type="button"
              onClick={() => handleNav('/')}
              className="pointer-events-auto flex min-h-[36px] shrink-0 items-center whitespace-nowrap transition-opacity hover:opacity-70"
              aria-label="JOG – John O' Groats Home"
            >
              <BrandLogo variant="dark" size="sm" />
            </button>

            {/* Center: Quiet two-line uppercase editorial brand descriptor */}
            <div className="hidden text-center font-sans text-[9.5px] leading-[1.35] font-medium tracking-[0.15em] uppercase text-ink/75 md:block">
              <p>John O&apos; Groats · Menswear</p>
              <p className="text-ink-muted">Casual Shirts · Cotton Trousers · Denim</p>
            </div>

            {/* Right: Minimal quick links + Enquire */}
            <div className="pointer-events-auto flex shrink-0 items-center gap-3.5 sm:gap-5">
              <button
                type="button"
                onClick={() => handleNav('/catalogue')}
                className="hidden min-h-[36px] items-center whitespace-nowrap font-sans text-[10.5px] font-medium tracking-[0.12em] uppercase text-ink/80 transition-colors hover:text-[#C23500] sm:inline-flex"
              >
                Catalogue
              </button>
              <button
                type="button"
                onClick={() => handleNav('/stores')}
                className="hidden min-h-[36px] items-center whitespace-nowrap font-sans text-[10.5px] font-medium tracking-[0.12em] uppercase text-ink/80 transition-colors hover:text-[#C23500] sm:inline-flex"
              >
                Stores
              </button>
              <button
                type="button"
                onClick={handleEnquire}
                className="inline-flex min-h-[34px] items-center gap-1 whitespace-nowrap font-sans text-[10.5px] font-semibold tracking-[0.12em] uppercase text-ink underline underline-offset-4 transition-colors hover:text-[#C23500]"
              >
                <span>Enquire</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center text-ink transition-colors hover:text-[#C23500] sm:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>
      </>
    );
  }

  const headerClasses = mobileOpen
    ? 'h-[58px] border-b border-[#FBF9F4]/12 bg-[#141412] text-[#FBF9F4]'
    : isCollectionView && !scrolled
      ? 'h-[58px] bg-gradient-to-b from-[#141412]/55 to-transparent text-[#FBF9F4]'
      : scrolled
        ? 'h-[54px] border-b border-line bg-canvas/96 text-ink backdrop-blur-sm'
        : 'h-[58px] border-b border-line/80 bg-canvas text-ink';

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-40 transition-all duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] ${headerClasses}`}
      >
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-10">
          {/* Zone 1: Single Crisp Brand Wordmark / Logo */}
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="flex min-h-[36px] shrink-0 items-center whitespace-nowrap transition-opacity duration-200 hover:opacity-75"
            aria-label="JOG – John O' Groats Home"
          >
            <BrandLogo variant={useLightText ? 'light' : 'dark'} size="md" />
          </button>

          {/* Zone 2: Minimal Single-Line Navigation Links */}
          <nav
            ref={menuRef}
            className="hidden items-center gap-6 md:flex lg:gap-7"
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.map((item) => {
              const active =
                route.pathname === item.href ||
                route.pathname.startsWith(`${item.href}/`);

              if (item.hasMenu && visibleCollections.length > 0) {
                return (
                  <div
                    key={item.href}
                    className="relative"
                    onMouseEnter={openDropdown}
                    onMouseLeave={scheduleCloseDropdown}
                    onFocus={openDropdown}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                        scheduleCloseDropdown();
                      }
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => handleNav(item.href)}
                      aria-expanded={collectionsOpen}
                      aria-haspopup="true"
                      className={`relative inline-flex min-h-[38px] shrink-0 items-center gap-1 whitespace-nowrap font-sans text-[12px] font-medium tracking-[0.03em] transition-colors duration-200 ${
                        useLightText
                          ? active || collectionsOpen
                            ? 'text-[#FBF9F4]'
                            : 'text-[#FBF9F4]/80 hover:text-[#FBF9F4]'
                          : active || collectionsOpen
                            ? 'text-ink'
                            : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`h-3 w-3 transition-transform duration-200 ${
                          collectionsOpen ? 'rotate-180 text-[#FF4D0D]' : ''
                        }`}
                      />
                      {active && (
                        <motion.span
                          layoutId="nav-active-orange"
                          transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                          className="absolute right-0 bottom-1.5 left-0 h-[1.5px] bg-[#FF4D0D]"
                        />
                      )}
                    </button>

                    <AnimatePresence>
                      {collectionsOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 6 }}
                          transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                          className="absolute top-full left-1/2 w-[560px] -translate-x-1/2 pt-2.5"
                        >
                          <div className="border border-line bg-paper p-5 text-ink shadow-[0_24px_50px_-24px_rgba(20,20,18,0.28)]">
                            <div className="mb-4 flex items-center justify-between border-b border-line pb-2.5">
                              <span className="type-label text-ink-muted">
                                The Everyday Edit · Collections
                              </span>
                              <button
                                type="button"
                                onClick={() => handleNav('/collections')}
                                className="group jog-link-underline min-h-[30px] font-sans text-[11px] font-semibold tracking-[0.06em] uppercase text-[#C23500] hover:text-ink"
                              >
                                View All
                                <ArrowUpRight className="jog-arrow h-3.5 w-3.5" />
                              </button>
                            </div>
                            <div className="grid grid-cols-3 gap-6">
                              {visibleCollections.slice(0, 3).map((col, idx) => (
                                <button
                                  key={col.id}
                                  type="button"
                                  onClick={() => handleCollectionSelect(col, idx)}
                                  className="group text-left"
                                >
                                  <div className="aspect-[3/4] w-full overflow-hidden bg-[#E4DFD5]">
                                    {col.coverImage ? (
                                      <img
                                        src={col.coverImage}
                                        alt={col.name}
                                        className={`jog-editorial-photo h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.05] ${getCollectionFocusClass(
                                          col.slug
                                        )}`}
                                      />
                                    ) : (
                                      <div className="flex h-full items-center justify-center font-display text-lg text-ink-muted">
                                        {col.name}
                                      </div>
                                    )}
                                  </div>
                                  <div className="mt-3 flex items-center justify-between gap-2">
                                    <div>
                                      <span className="block font-sans text-[11px] tabular-nums tracking-[0.1em] text-ink-muted">
                                        0{idx + 1}
                                      </span>
                                      <span className="font-display text-[1.15rem] text-ink transition-colors group-hover:text-[#C23500]">
                                        {col.name}
                                      </span>
                                    </div>
                                    <ArrowUpRight className="jog-arrow h-4 w-4 shrink-0 text-[#FF4D0D]" />
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => handleNav(item.href)}
                  className={`relative min-h-[38px] shrink-0 whitespace-nowrap font-sans text-[12px] font-medium tracking-[0.03em] transition-colors duration-200 ${
                    useLightText
                      ? active
                        ? 'text-[#FBF9F4]'
                        : 'text-[#FBF9F4]/80 hover:text-[#FBF9F4]'
                      : active
                        ? 'text-ink'
                        : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-orange"
                      transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                      className="absolute right-0 bottom-1.5 left-0 h-[1.5px] bg-[#FF4D0D]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action + Account + Mobile Trigger */}
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleNav('/account')}
              className={`hidden h-8 w-8 items-center justify-center border transition-colors duration-200 sm:inline-flex ${
                useLightText
                  ? route.pathname === '/account'
                    ? 'border-[#FBF9F4] bg-[#FBF9F4] text-[#141412]'
                    : 'border-[#FBF9F4]/30 text-[#FBF9F4] hover:border-[#FBF9F4]'
                  : route.pathname === '/account'
                    ? 'border-ink bg-ink text-canvas'
                    : 'border-line text-ink hover:border-ink'
              }`}
              aria-label="Customer Account"
              title="Customer Account"
            >
              <UserRound className="h-3.5 w-3.5" strokeWidth={1.7} />
            </button>

            <button
              type="button"
              onClick={handleEnquire}
              className={`group hidden min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap px-4 font-sans text-[10.5px] font-semibold tracking-[0.12em] uppercase transition-colors duration-200 sm:inline-flex ${
                useLightText
                  ? 'border border-[#FBF9F4]/45 bg-[#FBF9F4]/10 text-[#FBF9F4] hover:border-[#FF4D0D] hover:bg-[#FF4D0D] hover:text-[#141412]'
                  : 'jog-btn-primary'
              }`}
            >
              <span>Enquire</span>
              <ArrowUpRight
                className={`jog-arrow h-3 w-3 ${
                  useLightText
                    ? 'text-[#FF4D0D] group-hover:text-[#141412]'
                    : 'text-[#FF4D0D] group-hover:text-[#FBF9F4]'
                }`}
                strokeWidth={2}
              />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              className={`inline-flex h-9 w-9 items-center justify-center border transition-colors md:hidden ${
                useLightText
                  ? 'border-[#FBF9F4]/30 text-[#FBF9F4] hover:border-[#FF4D0D]'
                  : 'border-line bg-paper text-ink'
              }`}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Editorial Mobile Navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
            className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[#141412] px-6 pt-8 pb-9 text-[#FBF9F4] md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <div>
              <div className="mb-8 flex items-center justify-between">
                <BrandLogo variant="light" size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-11 w-11 items-center justify-center border border-[#FBF9F4]/25 text-[#FBF9F4]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="font-sans text-[11px] font-semibold tracking-[0.18em] uppercase text-[#FF4D0D]">
                The Everyday Edit
              </p>
              <nav className="mt-5 flex flex-col divide-y divide-[#FBF9F4]/12 border-y border-[#FBF9F4]/12">
                {NAV_ITEMS.map((item, idx) => (
                  <motion.button
                    key={item.href}
                    type="button"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 + idx * 0.04, duration: 0.34, ease: EDITORIAL_EASE }}
                    onClick={() => handleNav(item.href)}
                    className="group flex min-h-[52px] items-center justify-between py-2.5 text-left"
                  >
                    <div className="flex items-baseline gap-3.5">
                      <span className="font-sans text-[10.5px] tabular-nums tracking-[0.12em] text-[#8B867D]">
                        0{idx + 1}
                      </span>
                      <span className="font-display text-[1.75rem] leading-none text-[#FBF9F4] transition-colors group-hover:text-[#FF4D0D]">
                        {item.label}
                      </span>
                    </div>
                    <ArrowUpRight className="jog-arrow h-4 w-4 text-[#FF4D0D]" />
                  </motion.button>
                ))}
              </nav>

              <button
                type="button"
                onClick={() => handleNav('/stores')}
                className="mt-7 flex min-h-[44px] w-full items-center gap-2.5 text-left text-[13px] text-[#C9BFB0] hover:text-[#FBF9F4]"
              >
                <MapPin className="h-4 w-4 shrink-0 text-[#FF4D0D]" />
                <span>{state.stores.map((s) => s.locality).join(' · ')}</span>
              </button>
            </div>

            <div className="mt-10 space-y-5">
              <button
                type="button"
                onClick={handleEnquire}
                className="jog-btn-accent flex min-h-[52px] w-full items-center justify-center gap-2 px-6 font-sans text-[12px] font-semibold tracking-[0.14em] uppercase"
              >
                <span>Enquire Now</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <div className="flex items-center justify-between pt-1 text-[13px] text-[#FBF9F4]/80">
                <InstagramLink variant="light" showUsername />
                <button
                  type="button"
                  onClick={() => handleNav('/account')}
                  className="inline-flex min-h-[44px] items-center gap-1.5 font-sans text-[11.5px] font-semibold tracking-[0.12em] uppercase underline underline-offset-4 hover:text-[#FF4D0D]"
                >
                  <UserRound className="h-4 w-4" />
                  Account
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
