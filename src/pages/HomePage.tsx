import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Loader2,
  MapPin,
} from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import type { EnquiryType } from '../types/brand';
import { MediaFrame } from '../components/MediaFrame';
import { InstagramLink } from '../components/InstagramLink';
import {
  EDITORIAL_EASE,
  FadeUp,
} from '../components/motion/MotionPrimitives';
import {
  EDITORIAL_CHAPTERS,
  type EditorialPlate,
} from '../lib/campaignMedia';
import { getSocialFocusClass } from '../lib/mediaFocus';
import { saveGalleryScroll } from '../components/motion/SmoothScroll';
import {
  FloatingCollectionNav,
  type FloatingNavItem,
} from '../components/FloatingCollectionNav';
import type { CollectionTransitionRect } from '../components/CollectionTransition';

gsap.registerPlugin(ScrollTrigger);

const HOME_ENQUIRY_TYPES: EnquiryType[] = [
  'General Enquiry',
  'Casual Shirts',
  'Cotton Trousers',
  'Denim',
  'Store Visit',
  'Press & Editorial',
  'Business & Wholesale',
];

interface HomePageProps {
  onCollectionNavigate?: (
    slug: string,
    image?: string,
    name?: string,
    index?: number,
    sourceRect?: CollectionTransitionRect | null
  ) => void;
}

/** Position class presets matching the asymmetric gallery spread rhythm of the reference */
function getPlateDesktopLayout(index: number): string {
  switch (index) {
    case 0:
      // Frame 1 upper-left portrait
      return 'md:col-span-4 md:col-start-1 md:mt-16 lg:col-span-3 lg:col-start-1 lg:mt-20';
    case 1:
      // Frame 1 large right portrait overlapping title edge
      return 'md:col-span-5 md:col-start-8 md:mt-28 lg:col-span-4 lg:col-start-9 lg:mt-28';
    case 2:
      // Dead-center plate passing IN FRONT of the giant serif title
      return 'md:col-span-5 md:col-start-4 md:-mt-16 lg:col-span-4 lg:col-start-5 lg:-mt-24';
    case 3:
      // Lower-left landscape/detail study
      return 'md:col-span-5 md:col-start-1 md:mt-10 lg:col-span-4 lg:col-start-1 lg:mt-8';
    case 4:
      // Mid-right portrait floating freely in negative space
      return 'md:col-span-4 md:col-start-9 md:-mt-32 lg:col-span-3 lg:col-start-10 lg:-mt-40';
    case 5:
    default:
      // Closing center-offset plate leading cleanly toward next initial letter
      return 'md:col-span-5 md:col-start-5 md:mt-12 lg:col-span-4 lg:col-start-5 lg:mt-16';
  }
}

export function HomePage({ onCollectionNavigate }: HomePageProps) {
  const { state, navigate, openEnquiryModal, submitEnquiry, supabaseConnected } = useBrand();
  const { content, collections, stores } = state;
  const prefersReduced = useReducedMotion();

  const exhibitionRef = useRef<HTMLDivElement>(null);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [titleCondensed, setTitleCondensed] = useState(false);
  const [inExhibition, setInExhibition] = useState(true);

  const [activeStoreIdx, setActiveStoreIdx] = useState(0);
  const [expandedMobileStore, setExpandedMobileStore] = useState<string | null>(
    stores[0]?.id ?? null
  );

  // Inline contact form state
  const [formName, setFormName] = useState('');
  const [formMobile, setFormMobile] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formCity, setFormCity] = useState('');
  const [formType, setFormType] = useState<EnquiryType>('General Enquiry');
  const [formMessage, setFormMessage] = useState('');
  const [formConsent, setFormConsent] = useState(false);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formRefCode, setFormRefCode] = useState<string | null>(null);

  const navItems: FloatingNavItem[] = useMemo(
    () =>
      EDITORIAL_CHAPTERS.map((ch) => ({
        id: ch.slug,
        label: ch.fullName,
        thumbnail: ch.thumbnail,
      })),
    []
  );

  // Track whether each chapter exists in state.collections (fallback safely to config)
  const chapterMeta = useMemo(() => {
    return EDITORIAL_CHAPTERS.map((cfg) => {
      const dbCol = collections.find((c) => c.slug === cfg.slug);
      return {
        ...cfg,
        fullName: dbCol?.name || cfg.fullName,
        coverImage: dbCol?.coverImage || cfg.heroImage,
        headline: dbCol?.headline || cfg.fullName,
      };
    });
  }, [collections]);

  const activeChapter = chapterMeta[activeChapterIdx] ?? chapterMeta[0];
  const safeStoreIdx = activeStoreIdx < stores.length ? activeStoreIdx : 0;
  const activeStore = stores[safeStoreIdx];

  const handleOpenPlate = (
    chapterSlug: string,
    chapterName: string,
    chapterIdx: number,
    plate: EditorialPlate,
    el: HTMLElement | null
  ) => {
    saveGalleryScroll(window.scrollY);
    const rect = el ? el.getBoundingClientRect() : null;
    const sourceRect: CollectionTransitionRect | null = rect
      ? { top: rect.top, left: rect.left, width: rect.width, height: rect.height }
      : null;

    if (onCollectionNavigate) {
      onCollectionNavigate(
        chapterSlug,
        plate.src,
        chapterName,
        chapterIdx,
        sourceRect
      );
    } else {
      navigate(`/collections/${chapterSlug}`);
    }
  };

  const scrollToChapter = (idx: number) => {
    const target = document.getElementById(`jog-exhibit-${idx}`);
    if (target) {
      target.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  // GSAP ScrollTrigger choreography: active chapter switching, letter-collapse morph, & multi-speed parallax
  useEffect(() => {
    const root = exhibitionRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      // Show floating contextual navigator while browsing the exhibition
      ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: 'bottom 85%',
        onToggle: (self) => setInExhibition(self.isActive),
      });

      const sections = gsap.utils.toArray<HTMLElement>('.exhibit-chapter');
      sections.forEach((section, idx) => {
        // Active chapter tracking
        ScrollTrigger.create({
          trigger: section,
          start: 'top 50%',
          end: 'bottom 50%',
          onEnter: () => {
            setActiveChapterIdx(idx);
            setTitleCondensed(false);
          },
          onEnterBack: () => {
            setActiveChapterIdx(idx);
            setTitleCondensed(false);
          },
        });

        // Signature letter-collapse beat as a chapter exits into the next
        if (idx < sections.length - 1) {
          ScrollTrigger.create({
            trigger: section,
            start: 'bottom 95%',
            end: 'bottom 45%',
            onEnter: () => setTitleCondensed(true),
            onLeave: () => setTitleCondensed(false),
            onEnterBack: () => setTitleCondensed(true),
            onLeaveBack: () => setTitleCondensed(false),
          });
        }

        // Scroll-linked opposing parallax speeds per photograph
        if (!prefersReduced) {
          const plates = section.querySelectorAll<HTMLElement>('.exhibit-plate');
          plates.forEach((plate) => {
            const speed = Number(plate.dataset.speed ?? 0);
            if (!speed) return;
            const travel = Math.round(speed * 180);
            gsap.fromTo(
              plate,
              { y: -travel },
              {
                y: travel,
                ease: 'none',
                scrollTrigger: {
                  trigger: plate,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.65,
                },
              }
            );
          });
        }
      });
    }, root);

    return () => ctx.revert();
  }, [prefersReduced]);

  const handleInlineSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedMobile = formMobile.trim();
    const trimmedEmail = formEmail.trim();
    const trimmedMessage = formMessage.trim();

    if (!trimmedMobile || !trimmedMessage) {
      setFormError('Please enter your mobile number and enquiry message.');
      return;
    }
    const digits = trimmedMobile.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      setFormError('Please enter a valid mobile number.');
      return;
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid email address or leave it blank.');
      return;
    }
    if (!formConsent) {
      setFormError('Please accept the privacy consent checkbox before submitting.');
      return;
    }

    setFormSubmitting(true);
    try {
      const saved = await submitEnquiry({
        name: formName.trim() || 'Customer',
        mobile: trimmedMobile,
        email: trimmedEmail || undefined,
        city: formCity.trim(),
        enquiryType: formType,
        subject: formType,
        message: trimmedMessage,
        consentAccepted: true,
      });
      setFormRefCode(saved.reference ?? saved.id);
      setFormName('');
      setFormMobile('');
      setFormEmail('');
      setFormCity('');
      setFormMessage('');
      setFormConsent(false);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your enquiry right now. Please try again.'
      );
    } finally {
      setFormSubmitting(false);
    }
  };

  return (
    <main className="bg-canvas text-ink">
      {/* ================================================================
          PHOTOGRAPHY-DRIVEN EDITORIAL EXHIBITION CANVAS
          No conventional hero banner. Warm ivory gallery space, anchored
          giant Bodoni Moda category title with letter-collapse transitions,
          and 18 overlapping menswear campaign & product plates scrolling
          fluidly around and in front of the typography.
         ================================================================ */}
      <div
        ref={exhibitionRef}
        aria-label="JOG Editorial Collection Exhibition"
        className="relative bg-canvas"
      >
        {/* Fixed Dead-Center Giant Serif Title Anchor (visible during exhibition) */}
        <div
          aria-live="polite"
          className={`pointer-events-none fixed inset-0 z-10 flex items-center justify-center px-4 transition-opacity duration-500 ${
            inExhibition ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="relative flex flex-col items-center text-center select-none">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeChapter.slug}
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -12 }}
                transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
                className="flex flex-col items-center"
              >
                <span
                  className={`mb-2 font-sans text-[10.5px] font-medium tracking-[0.22em] uppercase text-ink-muted transition-opacity duration-300 ${
                    titleCondensed ? 'opacity-0' : 'opacity-100'
                  }`}
                >
                  {activeChapter.prefixLabel}
                </span>

                <div className="relative flex items-start justify-center">
                  <motion.h1
                    layout
                    transition={{ duration: 0.48, ease: EDITORIAL_EASE }}
                    className="font-display text-[clamp(2.75rem,9vw,7.25rem)] leading-[0.88] font-normal tracking-[-0.032em] text-ink"
                  >
                    {titleCondensed
                      ? activeChapter.initialLetter
                      : activeChapter.displayWord}
                  </motion.h1>

                  <span
                    className={`mt-2 ml-1.5 font-sans text-[10.5px] font-medium tabular-nums tracking-[0.06em] text-ink-muted transition-opacity duration-300 sm:mt-3 sm:ml-2 sm:text-[11px] ${
                      titleCondensed ? 'opacity-0' : 'opacity-100'
                    }`}
                  >
                    {activeChapter.countLabel}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Three Continuous Scroll-Driven Photographic Chapters */}
        {chapterMeta.map((chapter, chapterIdx) => (
          <section
            key={chapter.slug}
            id={`jog-exhibit-${chapterIdx}`}
            aria-label={chapter.fullName}
            className="exhibit-chapter relative mx-auto max-w-[1280px] px-4 pt-16 pb-20 sm:px-6 sm:pt-20 sm:pb-24 lg:px-10 lg:pt-16 lg:pb-32"
          >
            {/* Opening Spacer & Accessible Screen-Reader Chapter Heading */}
            <h2 className="sr-only">
              0{chapterIdx + 1} · {chapter.fullName} — {chapter.headline}
            </h2>

            {/* Mobile quiet chapter marker */}
            <div className="relative z-20 mb-8 flex items-center justify-between md:hidden">
              <span className="font-sans text-[10.5px] font-semibold tabular-nums tracking-[0.16em] uppercase text-ink-muted">
                0{chapterIdx + 1} · {chapter.fullName}
              </span>
              <button
                type="button"
                onClick={() =>
                  handleOpenPlate(
                    chapter.slug,
                    chapter.fullName,
                    chapterIdx,
                    chapter.plates[0],
                    null
                  )
                }
                className="font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase text-[#C23500] underline underline-offset-4"
              >
                Open Chapter
              </button>
            </div>

            {/* Asymmetric Overlapping Exhibition Plates Grid */}
            <div className="relative grid grid-cols-1 gap-y-10 md:grid-cols-12 md:gap-x-5 md:gap-y-14 lg:gap-x-8 lg:gap-y-16">
              {chapter.plates.map((plate, plateIdx) => {
                const isFront = plate.zLayer === 'front';
                // Frame 1 & 2 eager for immediate visual richness on load
                const eager = chapterIdx === 0 && plateIdx <= 2;

                return (
                  <div
                    key={plate.id}
                    data-speed={plate.speed}
                    className={`exhibit-plate relative ${getPlateDesktopLayout(
                      plateIdx
                    )} ${isFront ? 'z-20' : 'z-0'}`}
                  >
                    <button
                      type="button"
                      onClick={(e) =>
                        handleOpenPlate(
                          chapter.slug,
                          chapter.fullName,
                          chapterIdx,
                          plate,
                          e.currentTarget.querySelector('.plate-media')
                        )
                      }
                      aria-label={`Explore ${chapter.fullName}: ${plate.caption}`}
                      className="group block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF4D0D]"
                    >
                      <div
                        className={`plate-media relative w-full overflow-hidden bg-[#E4DFD5] ${plate.aspectClass}`}
                      >
                        <img
                          src={plate.src}
                          alt={plate.alt}
                          loading={eager ? 'eager' : 'lazy'}
                          fetchPriority={eager ? 'high' : 'auto'}
                          referrerPolicy="no-referrer"
                          className={`jog-editorial-photo h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.035] ${
                            plate.focusClass
                          } ${plate.cropFilm ? 'scale-[1.07]' : ''}`}
                        />
                      </div>

                      {/* Subtle reveal-on-hover caption only — zero visual clutter at rest */}
                      <div className="mt-2 flex items-center justify-between gap-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                        <span className="truncate font-sans text-[11px] font-medium tracking-[0.06em] uppercase text-ink-muted">
                          {plate.caption}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#FF4D0D]" />
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Quiet centered chapter link at foot of chapter */}
            <div className="relative z-20 mt-12 flex justify-center md:mt-16">
              <button
                type="button"
                onClick={(e) =>
                  handleOpenPlate(
                    chapter.slug,
                    chapter.fullName,
                    chapterIdx,
                    chapter.plates[1] ?? chapter.plates[0],
                    e.currentTarget
                  )
                }
                className="group jog-link-rule min-h-[44px] font-sans text-[11px] font-semibold tracking-[0.16em] uppercase text-ink"
              >
                <span>View {chapter.fullName}</span>
                <ArrowUpRight className="jog-arrow h-3.5 w-3.5 text-[#FF4D0D]" />
              </button>
            </div>
          </section>
        ))}

        {/* Soft breathing room before retail info bands */}
        <div className="h-12 bg-canvas sm:h-20" />
      </div>

      {/* Floating Contextual Bottom-Center Navigator Pill (Reference Signature) */}
      <FloatingCollectionNav
        items={navItems}
        activeIndex={activeChapterIdx}
        onSelect={scrollToChapter}
      />

      {/* ================================================================
          QUIET BRAND STORY & RETAIL DISCOVERY (Below the Exhibition)
          Preserves all factual copy, 4 Tamil Nadu stores, enquiry form,
          and Instagram link without cluttering the opening gallery canvas.
         ================================================================ */}
      <section className="relative z-20 border-t border-line bg-canvas text-ink">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-end gap-6 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-10 lg:py-16">
          <FadeUp className="lg:col-span-7">
            <p className="type-label text-[#C23500]">
              {content.brandName} · {content.fullName} — Tamil Nadu
            </p>
            <h2 className="type-page mt-2.5 text-ink">
              Modern Menswear.{' '}
              <span className="font-serif-accent">Timeless Character.</span>
            </h2>
          </FadeUp>
          <FadeUp delay={0.06} className="lg:col-span-5">
            <p className="type-body text-ink-muted">{content.philosophyBody}</p>
            <button
              type="button"
              onClick={() => navigate('/about')}
              className="group jog-link-rule mt-5 min-h-[36px] font-sans text-[10.5px] font-semibold tracking-[0.15em] uppercase text-ink"
            >
              <span>Read Our Story</span>
              <ArrowUpRight className="jog-arrow h-3.5 w-3.5 text-[#FF4D0D]" />
            </button>
          </FadeUp>
        </div>
      </section>

      <section className="relative z-20 border-t border-line bg-paper text-ink">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-14 lg:px-10 lg:py-16">
          <div className="flex flex-col justify-between gap-3 border-b border-line pb-5 md:flex-row md:items-end">
            <FadeUp>
              <p className="type-label text-ink-muted">Physical Retail Presence</p>
              <h2 className="type-page mt-1.5 text-ink">
                Four Stores Across Tamil Nadu
              </h2>
            </FadeUp>
            <button
              type="button"
              onClick={() => navigate('/stores')}
              className="group jog-link-underline min-h-[38px] w-fit font-sans text-[10.5px] font-semibold tracking-[0.12em] uppercase text-ink"
            >
              <span>All Store Details</span>
              <ArrowUpRight className="jog-arrow h-3.5 w-3.5 text-[#FF4D0D]" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Crossfading Store Photograph (Desktop) */}
            <div className="hidden lg:col-span-6 lg:block">
              <div className="relative overflow-hidden bg-[#E4DFD5] aspect-[4/3]">
                <AnimatePresence mode="wait">
                  {activeStore && (
                    <motion.div
                      key={activeStore.id}
                      initial={{ opacity: 0.25, scale: prefersReduced ? 1 : 1.02 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0.2 }}
                      transition={{ duration: 0.38, ease: EDITORIAL_EASE }}
                      className="h-full w-full"
                    >
                      <MediaFrame
                        src={activeStore.images[0]}
                        alt={`${activeStore.name} — ${activeStore.landmark}`}
                        aspectClassName="aspect-[4/3]"
                        fallbackIndex={`STORE ${activeStore.code}`}
                        fallbackTitle={activeStore.name}
                        fallbackNote={activeStore.landmark}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              {activeStore && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4 text-[14px]">
                  <p className="flex items-start gap-2.5 text-ink">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4D0D]" />
                    <span>{activeStore.address}</span>
                  </p>
                  <a
                    href={activeStore.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex min-h-[44px] shrink-0 items-center gap-1.5 font-sans text-[11.5px] font-semibold tracking-[0.12em] uppercase text-[#C23500] hover:text-ink"
                  >
                    Directions
                    <ArrowUpRight className="jog-arrow h-4 w-4" />
                  </a>
                </div>
              )}
            </div>

            {/* Interactive Store Index */}
            <div className="divide-y divide-line border-y border-line lg:col-span-6">
              {stores.map((store, idx) => {
                const isActive = idx === safeStoreIdx;
                const isMobileOpen = expandedMobileStore === store.id;

                return (
                  <div
                    key={store.id}
                    onMouseEnter={() => setActiveStoreIdx(idx)}
                    onFocus={() => setActiveStoreIdx(idx)}
                    className={`transition-colors duration-200 ${
                      isActive ? 'lg:bg-canvas/70' : 'hover:bg-canvas/40'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveStoreIdx(idx);
                        setExpandedMobileStore((prev) =>
                          prev === store.id ? null : store.id
                        );
                      }}
                      aria-expanded={isMobileOpen}
                      className="flex w-full items-center justify-between gap-4 px-3 py-4 text-left sm:px-4"
                    >
                      <div className="flex items-baseline gap-3.5">
                        <span
                          className={`font-sans text-[10.5px] font-semibold tabular-nums tracking-[0.14em] ${
                            isActive ? 'text-[#C23500]' : 'text-ink-muted'
                          }`}
                        >
                          {store.code}
                        </span>
                        <div>
                          <h3 className="font-display text-[1.2rem] leading-tight text-ink sm:text-[1.35rem]">
                            {store.name}
                          </h3>
                          <p className="mt-0.5 text-[12.5px] text-ink-muted">
                            {store.landmark}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="hidden font-sans text-[11px] font-medium tracking-[0.1em] uppercase text-ink-muted sm:inline">
                          {store.district}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 text-ink-muted transition-transform duration-200 lg:hidden ${
                            isMobileOpen ? 'rotate-180 text-[#FF4D0D]' : ''
                          }`}
                        />
                      </div>
                    </button>

                    {/* Desktop Quick Actions */}
                    <div className="hidden items-center justify-between gap-4 px-5 pb-5 pl-14 lg:flex">
                      <span className="text-[13.5px] text-ink-muted">
                        {store.district}, {store.state}
                      </span>
                      <div className="flex items-center gap-6">
                        <button
                          type="button"
                          onClick={() =>
                            openEnquiryModal({
                              enquiryType: 'Store Visit',
                              subject: `Store Enquiry — ${store.name}`,
                            })
                          }
                          className="font-sans text-[11.5px] font-semibold tracking-[0.12em] uppercase text-ink-muted transition-colors hover:text-[#C23500]"
                        >
                          Enquire
                        </button>
                        <a
                          href={store.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex items-center gap-1 font-sans text-[11.5px] font-semibold tracking-[0.12em] uppercase text-[#C23500] hover:text-ink"
                        >
                          Directions
                          <ArrowUpRight className="jog-arrow h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>

                    {/* Mobile Accordion Detail */}
                    <AnimatePresence initial={false}>
                      {isMobileOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                          className="overflow-hidden lg:hidden"
                        >
                          <div className="space-y-4 px-3 pb-6 sm:px-5">
                            <MediaFrame
                              src={store.images[0]}
                              alt={store.name}
                              aspectClassName="aspect-[16/10]"
                              fallbackTitle={store.name}
                            />
                            <p className="text-[14px] leading-relaxed text-ink-muted">
                              {store.address}
                            </p>
                            <div className="flex flex-wrap gap-3">
                              <a
                                href={store.mapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="jog-btn-primary inline-flex min-h-[44px] items-center gap-2 px-5 font-sans text-[11px] font-semibold tracking-[0.14em] uppercase"
                              >
                                Directions
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </a>
                              <button
                                type="button"
                                onClick={() =>
                                  openEnquiryModal({
                                    enquiryType: 'Store Visit',
                                    subject: `Store Enquiry — ${store.name}`,
                                  })
                                }
                                className="jog-btn-secondary inline-flex min-h-[44px] items-center px-5 font-sans text-[11px] font-semibold tracking-[0.14em] uppercase"
                              >
                                Enquire
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Inline Enquiry + Instagram Journal */}
      <section className="relative z-20 border-t border-line bg-canvas text-ink">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-14 lg:px-10 lg:py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Inline Validated Enquiry Form */}
            <div className="lg:col-span-6">
              <FadeUp>
                <p className="type-label text-[#C23500]">Store Assistance</p>
                <h2 className="type-page mt-1.5 text-ink">Send an Enquiry</h2>
                <p className="type-body mt-2.5 max-w-[46ch] text-ink-muted">
                  Ask about Casual Shirts, Cotton Trousers, Denim availability, or visiting any of our four stores across Tamil Nadu.
                </p>
              </FadeUp>

              {formRefCode ? (
                <div className="mt-8 border border-line bg-paper p-8">
                  <div className="flex items-center gap-3 text-ink">
                    <span className="inline-flex h-8 w-8 items-center justify-center bg-[#FF4D0D] text-[#141412]">
                      <Check className="h-4 w-4" strokeWidth={2.5} />
                    </span>
                    <span className="font-display text-2xl">Enquiry Received</span>
                  </div>
                  <p className="mt-4 text-[14.5px] leading-relaxed text-ink-muted">
                    Thank you for contacting JOG – John O&apos; Groats. Your reference is{' '}
                    <strong className="font-semibold tabular-nums text-ink">
                      {formRefCode}
                    </strong>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={() => setFormRefCode(null)}
                    className="jog-btn-secondary mt-6 inline-flex min-h-[44px] items-center px-6 font-sans text-[11.5px] font-semibold tracking-[0.14em] uppercase"
                  >
                    Send Another Enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleInlineSubmit} className="mt-8 space-y-5" noValidate>
                  {formError && (
                    <div
                      role="alert"
                      className="border border-red-300 bg-red-50 px-4 py-3 text-[13.5px] text-red-900"
                    >
                      {formError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <label className="block">
                      <span className="type-label text-ink-muted">Mobile *</span>
                      <input
                        type="tel"
                        required
                        value={formMobile}
                        onChange={(e) => setFormMobile(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="mt-2 h-11 w-full border-b border-ink/30 bg-transparent text-[15px] text-ink placeholder:text-ink-muted/55 focus:border-[#FF4D0D] focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="type-label text-ink-muted">Full Name</span>
                      <input
                        type="text"
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="Your name"
                        className="mt-2 h-11 w-full border-b border-ink/30 bg-transparent text-[15px] text-ink placeholder:text-ink-muted/55 focus:border-[#FF4D0D] focus:outline-none"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <label className="block">
                      <span className="type-label text-ink-muted">Email (Optional)</span>
                      <input
                        type="email"
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-2 h-11 w-full border-b border-ink/30 bg-transparent text-[15px] text-ink placeholder:text-ink-muted/55 focus:border-[#FF4D0D] focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="type-label text-ink-muted">Enquiry Type</span>
                      <select
                        value={formType}
                        onChange={(e) => setFormType(e.target.value as EnquiryType)}
                        className="mt-2 h-11 w-full border-b border-ink/30 bg-transparent text-[15px] text-ink focus:border-[#FF4D0D] focus:outline-none"
                      >
                        {HOME_ENQUIRY_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="block">
                    <span className="type-label text-ink-muted">
                      City / Preferred Store
                    </span>
                    <input
                      type="text"
                      value={formCity}
                      onChange={(e) => setFormCity(e.target.value)}
                      placeholder="Komarapalayam, Sankagiri, Edappadi, or Sathyamangalam"
                      className="mt-2 h-11 w-full border-b border-ink/30 bg-transparent text-[15px] text-ink placeholder:text-ink-muted/55 focus:border-[#FF4D0D] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="type-label text-ink-muted">Message *</span>
                    <textarea
                      required
                      rows={3}
                      value={formMessage}
                      onChange={(e) => setFormMessage(e.target.value)}
                      placeholder="Tell us what garment or store details we can help with."
                      className="mt-2 w-full border-b border-ink/30 bg-transparent py-2 text-[15px] text-ink placeholder:text-ink-muted/55 focus:border-[#FF4D0D] focus:outline-none"
                    />
                  </label>

                  <label className="flex cursor-pointer items-start gap-3 pt-1 text-[13px] leading-relaxed text-ink-muted">
                    <input
                      type="checkbox"
                      checked={formConsent}
                      onChange={(e) => setFormConsent(e.target.checked)}
                      className="mt-1 h-4 w-4 accent-[#FF4D0D]"
                    />
                    <span>
                      I consent to JOG storing these details solely to respond to my enquiry under the{' '}
                      <button
                        type="button"
                        onClick={() => navigate('/privacy')}
                        className="font-medium text-ink underline underline-offset-2 hover:text-[#C23500]"
                      >
                        Privacy Policy
                      </button>
                      .
                    </span>
                  </label>

                  <div className="flex flex-wrap items-center gap-5 pt-2">
                    <button
                      type="submit"
                      disabled={formSubmitting}
                      className="jog-btn-primary inline-flex min-h-[48px] items-center gap-2.5 px-8 font-sans text-[11.5px] font-semibold tracking-[0.14em] uppercase disabled:opacity-60"
                    >
                      {formSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                      <span>Submit Enquiry</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/contact')}
                      className="jog-link-underline min-h-[44px] font-sans text-[11.5px] font-semibold tracking-[0.12em] uppercase text-ink-muted hover:text-ink"
                    >
                      Full Contact Page
                    </button>
                  </div>
                  {!supabaseConnected && (
                    <p className="text-[12px] text-ink-muted">
                      Saved locally in this preview session.
                    </p>
                  )}
                </form>
              )}
            </div>

            {/* Social Lookbook Journal */}
            <div className="lg:col-span-6">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
                <div>
                  <p className="type-label text-ink-muted">Social Journal</p>
                  <h2 className="type-section mt-1.5 text-ink">
                    @{content.socialHandle}
                  </h2>
                </div>
                <InstagramLink showUsername />
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                {content.socialImages.slice(0, 4).map((img, idx) => (
                  <a
                    key={`ig-${idx}`}
                    href={content.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block overflow-hidden bg-[#E4DFD5]"
                    aria-label={`View JOG on Instagram — post ${idx + 1}`}
                  >
                    <MediaFrame
                      src={img}
                      alt={`JOG menswear look ${idx + 1}`}
                      aspectClassName="aspect-[4/5]"
                      imgClassName={`${getSocialFocusClass(idx)} group-hover:scale-[1.04]`}
                      fallbackTitle="JOG"
                    />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
