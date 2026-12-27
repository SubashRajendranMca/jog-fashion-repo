import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, UserRound, X } from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import { BrandLogo } from './BrandLogo';
import { InstagramLink } from './InstagramLink';

const NAV_ITEMS = [
  { label: 'Collections', href: '/collections' },
  { label: 'Catalogue', href: '/catalogue' },
  { label: 'About', href: '/about' },
  { label: 'Stores', href: '/stores' },
  { label: 'Contact', href: '/contact' },
];

export function Header() {
  const { route, navigate } = useBrand();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [route.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleNav = (href: string) => {
    setMobileOpen(false);
    navigate(href);
  };

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-40 h-[72px] border-b transition-colors duration-200 ${
          scrolled || mobileOpen
            ? 'border-line bg-canvas/98 backdrop-blur-sm'
            : 'border-line/70 bg-canvas'
        }`}
      >
        <div className="mx-auto flex h-full max-w-[1320px] items-center justify-between gap-8 px-5 sm:px-8 lg:px-12">
          {/* Zone 1: Brand logo / wordmark */}
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="flex shrink-0 items-center whitespace-nowrap transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            aria-label="JOG – John O' Groats Home"
          >
            <BrandLogo variant="dark" size="md" />
          </button>

          {/* Zone 2: Single-line Manrope Medium 14px navigation */}
          <nav
            className="hidden items-center gap-8 md:flex"
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.map((item) => {
              const active =
                route.pathname === item.href ||
                route.pathname.startsWith(`${item.href}/`);
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => handleNav(item.href)}
                  className={`relative shrink-0 whitespace-nowrap py-1 text-[14px] font-medium tracking-[0.02em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink ${
                    active ? 'text-ink' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute right-0 -bottom-0.5 left-0 h-px bg-ink"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Customer account link + primary charcoal CTA + mobile trigger */}
          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => handleNav('/account')}
              className={`hidden h-10 w-10 items-center justify-center rounded-sm border transition-colors sm:inline-flex focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                route.pathname === '/account'
                  ? 'border-ink bg-ink text-canvas'
                  : 'border-line text-ink-muted hover:border-ink hover:text-ink'
              }`}
              aria-label="Customer Account"
              title="Customer Account"
            >
              <UserRound className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => handleNav('/contact')}
              className="jog-btn-primary hidden shrink-0 whitespace-nowrap px-6 py-2.5 text-[14px] font-medium tracking-[0.02em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:inline-flex"
            >
              Enquire
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              className="inline-flex h-11 w-11 items-center justify-center text-ink md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-30 flex flex-col justify-between bg-canvas px-6 pt-28 pb-10 text-ink md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <div>
              <nav className="flex flex-col divide-y divide-line border-t border-b border-line">
                {NAV_ITEMS.map((item, idx) => (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => handleNav(item.href)}
                    className="flex min-h-[58px] items-baseline justify-between py-4 text-left transition-opacity hover:opacity-70"
                  >
                    <span className="font-display text-3xl font-normal">
                      {item.label}
                    </span>
                    <span className="text-[12px] tabular-nums text-ink-muted">
                      0{idx + 1}
                    </span>
                  </button>
                ))}
              </nav>
            </div>

            <div className="space-y-5">
              <button
                type="button"
                onClick={() => handleNav('/contact')}
                className="jog-btn-primary flex min-h-[48px] w-full items-center justify-center px-6 text-[14px] font-medium"
              >
                Enquire
              </button>
              <div className="flex items-center justify-between text-[13px] text-ink-muted">
                <InstagramLink variant="dark" showUsername />
                <button
                  type="button"
                  onClick={() => handleNav('/account')}
                  className="inline-flex items-center gap-1.5 underline underline-offset-4 hover:text-ink"
                >
                  <UserRound className="h-3.5 w-3.5" />
                  Customer Account
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
