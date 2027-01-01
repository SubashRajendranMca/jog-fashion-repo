import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import { MediaFrame } from '../components/MediaFrame';
import {
  EDITORIAL_EASE,
  FadeUp,
} from '../components/motion/MotionPrimitives';
import { getProductFocusClass } from '../lib/mediaFocus';
import { EDITORIAL_CHAPTERS } from '../lib/campaignMedia';
import {
  FloatingCollectionNav,
  type FloatingNavItem,
} from '../components/FloatingCollectionNav';
import type { CollectionTransitionRect } from '../components/CollectionTransition';

gsap.registerPlugin(ScrollTrigger);

interface CollectionsPageProps {
  slug?: string;
  onCollectionNavigate?: (
    slug: string,
    image?: string,
    name?: string,
    index?: number,
    sourceRect?: CollectionTransitionRect | null
  ) => void;
}

export function CollectionsPage({ slug, onCollectionNavigate }: CollectionsPageProps) {
  const { state, catalogLoading, navigate, openEnquiryModal } = useBrand();
  const prefersReduced = useReducedMotion();
  const galleryRef = useRef<HTMLDivElement>(null);

  const visibleCollections = useMemo(
    () =>
      state.collections
        .filter((c) => c.visible)
        .sort((a, b) => (a.displayOrder ?? a.sortOrder) - (b.displayOrder ?? b.sortOrder)),
    [state.collections]
  );

  // Horizontal full-bleed showcase slide index on /collections
  const [slideIdx, setSlideIdx] = useState(0);

  const getChapterDisplay = (col?: { slug: string; name: string; coverImage?: string }) => {
    if (!col) return EDITORIAL_CHAPTERS[0];
    const matched = EDITORIAL_CHAPTERS.find((c) => c.slug === col.slug);
    if (matched) {
      return {
        ...matched,
        fullName: col.name || matched.fullName,
        heroImage: col.coverImage || matched.heroImage,
        thumbnail: col.coverImage || matched.thumbnail,
      };
    }
    const fallback = EDITORIAL_CHAPTERS[0];
    return {
      ...fallback,
      slug: col.slug,
      displayWord: col.name,
      prefixLabel: 'Collection',
      initialLetter: col.name.trim().charAt(0).toUpperCase() || 'J',
      fullName: col.name,
      heroImage: col.coverImage || fallback.heroImage,
      thumbnail: col.coverImage || fallback.thumbnail,
    };
  };

  const navItems: FloatingNavItem[] = useMemo(() => {
    if (visibleCollections.length === 0) {
      return EDITORIAL_CHAPTERS.map((ch) => ({
        id: ch.slug,
        label: ch.fullName,
        thumbnail: ch.thumbnail,
      }));
    }
    return visibleCollections.map((col) => {
      const cfg = getChapterDisplay(col);
      return {
        id: col.slug,
        label: col.name,
        thumbnail: col.coverImage || cfg.thumbnail,
      };
    });
  }, [visibleCollections]);

  const openCollection = (
    targetSlug: string,
    image?: string,
    name?: string,
    idx = 0,
    sourceRect?: CollectionTransitionRect | null
  ) => {
    if (onCollectionNavigate) {
      onCollectionNavigate(targetSlug, image, name, idx, sourceRect ?? null);
    } else {
      navigate(`/collections/${targetSlug}`);
    }
  };

  // Keyboard arrow navigation on horizontal /collections index
  useEffect(() => {
    if (slug || visibleCollections.length < 2) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setSlideIdx((prev) => (prev + 1) % visibleCollections.length);
      } else if (e.key === 'ArrowLeft') {
        setSlideIdx((prev) => (prev - 1 + visibleCollections.length) % visibleCollections.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [slug, visibleCollections.length]);

  // Subtle parallax inside collection detail gallery
  useEffect(() => {
    if (!slug || prefersReduced) return;
    const root = galleryRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.detail-plate').forEach((plate) => {
        const speed = Number(plate.dataset.speed ?? 0);
        if (!speed) return;
        gsap.fromTo(
          plate,
          { y: -speed * 90 },
          {
            y: speed * 90,
            ease: 'none',
            scrollTrigger: {
              trigger: plate,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.55,
            },
          }
        );
      });
    }, root);

    return () => ctx.revert();
  }, [slug, prefersReduced]);

  /* ================================================================
     COLLECTION DETAIL / CASE STUDY VIEW (Reference 01:08–02:26)
     Full-bleed photographic header -> centered portrait + specs ->
     warm ivory gallery around giant initial letter -> garment index ->
     full-bleed Next Chapter band.
     ================================================================ */
  if (slug) {
    const colIndex = visibleCollections.findIndex((c) => c.slug === slug);
    const collection = colIndex >= 0 ? visibleCollections[colIndex] : undefined;
    const chapterCfg = getChapterDisplay(collection);

    if (!collection) {
      return (
        <main className="mx-auto max-w-[1280px] px-4 pt-24 pb-16 sm:px-6 lg:px-10">
          <p className="type-label text-ink-muted">Collections</p>
          <h1 className="type-page mt-2.5 text-ink">
            {catalogLoading ? 'Loading collection…' : 'Collection not found'}
          </h1>
          <button
            type="button"
            onClick={() => navigate('/collections')}
            className="jog-btn-secondary mt-6 inline-flex min-h-[40px] items-center gap-2 px-5 font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Collections
          </button>
        </main>
      );
    }

    const colNameLower = collection.name.trim().toLowerCase();
    const colSlugWords = collection.slug.replace(/-/g, ' ').trim().toLowerCase();

    const relatedProducts = state.products
      .filter((p) => {
        if (!p.published || p.visibilityStatus === 'hidden') return false;
        const catLower = p.category.trim().toLowerCase();
        return (
          p.collectionIds.includes(collection.id) ||
          catLower === colNameLower ||
          catLower === colSlugWords
        );
      })
      .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));

    const nextCol =
      visibleCollections.length > 1
        ? visibleCollections[(colIndex + 1) % visibleCollections.length]
        : null;
    const nextColIdx =
      nextCol ? visibleCollections.findIndex((c) => c.id === nextCol.id) : 0;
    const nextCfg = nextCol ? getChapterDisplay(nextCol) : null;

    return (
      <main className="bg-canvas text-ink">
        {/* 1. Full-bleed Campaign Hero with Giant White Serif Title (Reference 01:09) */}
        <section className="relative flex min-h-[68svh] max-h-[620px] w-full flex-col justify-between overflow-hidden bg-[#141412] text-[#FBF9F4]">
          <div className="absolute inset-0">
            <img
              src={collection.coverImage || chapterCfg.heroImage}
              alt={collection.name}
              loading="eager"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              className={`jog-editorial-photo h-full w-full object-cover ${chapterCfg.heroFocusClass}`}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#141412]/58 via-[#141412]/16 to-[#141412]/72"
            />
          </div>

          <div className="relative z-10 flex flex-col items-center px-5 pt-20 text-center sm:pt-24">
            <p className="font-sans text-[10.5px] font-medium tabular-nums tracking-[0.22em] uppercase text-[#FBF9F4]/80">
              0{colIndex + 1} · {chapterCfg.prefixLabel}
            </p>
            <h1 className="mt-2 font-display text-[clamp(2.8rem,8.2vw,6.5rem)] leading-[0.88] font-normal tracking-[-0.03em] text-[#FBF9F4]">
              {chapterCfg.displayWord}
            </h1>
          </div>

          <div className="relative z-10 mx-auto flex w-full max-w-[1280px] flex-wrap items-end justify-between gap-4 px-4 pb-8 sm:px-6 lg:px-10">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex min-h-[36px] items-center gap-1.5 font-sans text-[10.5px] font-semibold tracking-[0.16em] uppercase text-[#FBF9F4]/85 transition-colors hover:text-[#FF4D0D]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Gallery
            </button>
            <p className="font-sans text-[10.5px] tracking-[0.14em] uppercase text-[#FBF9F4]/72">
              {collection.headline}
            </p>
          </div>
        </section>

        {/* 2. Dark Centered Portrait + Minimal Credits Band (Reference 01:13) */}
        <section className="relative bg-[#141412] text-[#FBF9F4]">
          <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-10 lg:py-16">
            <div className="lg:col-span-4">
              <p className="font-sans text-[10.5px] tracking-[0.18em] uppercase text-[#FF4D0D]">
                Chapter 0{colIndex + 1}
              </p>
              <h2 className="mt-2.5 font-display text-[clamp(1.6rem,2.6vw,2.35rem)] leading-[1.06] text-[#FBF9F4]">
                {collection.name}
              </h2>
              <p className="mt-3 max-w-[36ch] text-[13.5px] leading-[1.65] text-[#C9BFB0]">
                {collection.shortDescription}
              </p>
            </div>

            <div className="lg:col-span-4">
              <MediaFrame
                src={collection.coverImage || chapterCfg.thumbnail}
                alt={`${collection.name} lead study`}
                aspectClassName="aspect-[4/5]"
                darkSurface
                fallbackTitle={collection.name}
              />
            </div>

            <div className="space-y-5 lg:col-span-4 lg:pl-4">
              <p className="text-[13.5px] leading-[1.65] text-[#FBF9F4]/80">
                {collection.editorialStory}
              </p>
              <dl className="divide-y divide-[#FBF9F4]/14 border-y border-[#FBF9F4]/14 text-[11.5px]">
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="tracking-[0.14em] uppercase text-[#8B867D]">Category</dt>
                  <dd className="text-right font-medium text-[#FBF9F4]">{collection.name}</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="tracking-[0.14em] uppercase text-[#8B867D]">Availability</dt>
                  <dd className="text-right font-medium text-[#FBF9F4]">Four Tamil Nadu Stores</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="tracking-[0.14em] uppercase text-[#8B867D]">Pieces</dt>
                  <dd className="text-right font-medium tabular-nums text-[#FBF9F4]">
                    {String(relatedProducts.length).padStart(2, '0')} Published
                  </dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={() =>
                  openEnquiryModal({
                    enquiryType: collection.name,
                    subject: `Enquiry: ${collection.name}`,
                  })
                }
                className="group jog-btn-accent inline-flex min-h-[40px] items-center gap-2 px-5 font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase"
              >
                <span>Enquire About {collection.name}</span>
                <ArrowUpRight className="jog-arrow h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* 3. Warm Ivory Gallery Around Giant Centered Initial Letter (Reference 01:17–01:24) */}
        <div
          ref={galleryRef}
          className="relative overflow-x-clip bg-canvas py-14 sm:py-20"
        >
          {/* Anchored Initial Letter */}
          <div
            aria-hidden="true"
            className="pointer-events-none sticky top-[18svh] z-0 -mb-[48svh] flex h-[48svh] items-center justify-center"
          >
            <span className="select-none font-display text-[clamp(9rem,20vw,17rem)] leading-none font-normal text-ink/90">
              {chapterCfg.initialLetter}
            </span>
          </div>

          <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
            <div className="grid grid-cols-1 gap-y-12 md:grid-cols-12 md:gap-x-6 md:gap-y-16">
              {chapterCfg.plates.map((plate, idx) => {
                const layout =
                  idx === 0
                    ? 'md:col-span-5 md:col-start-1'
                    : idx === 1
                      ? 'md:col-span-6 md:col-start-7 md:mt-24'
                      : idx === 2
                        ? 'md:col-span-6 md:col-start-4'
                        : idx === 3
                          ? 'md:col-span-5 md:col-start-1'
                          : idx === 4
                            ? 'md:col-span-5 md:col-start-8 md:mt-14'
                            : 'md:col-span-6 md:col-start-4';

                return (
                  <div
                    key={plate.id}
                    data-speed={idx % 2 === 0 ? -0.35 : 0.4}
                    className={`detail-plate ${layout}`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        plate.productSlug
                          ? navigate(`/products/${plate.productSlug}`)
                          : navigate('/catalogue')
                      }
                      className="group block w-full text-left"
                    >
                      <MediaFrame
                        src={plate.src}
                        alt={plate.alt}
                        aspectClassName={plate.aspectClass}
                        imgClassName={`${plate.focusClass} group-hover:scale-[1.03]`}
                        fallbackTitle={collection.name}
                      />
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span className="font-sans text-[11px] font-medium tracking-[0.1em] uppercase text-ink-muted">
                          {plate.caption}
                        </span>
                        <ArrowUpRight className="jog-arrow h-3.5 w-3.5 text-[#FF4D0D]" />
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 4. Published Catalogue Pieces in This Collection */}
        <section className="relative z-20 border-t border-line bg-paper">
          <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
            <div className="flex flex-col justify-between gap-3 border-b border-line pb-4 sm:flex-row sm:items-end">
              <div>
                <p className="type-label text-ink-muted">Catalogue</p>
                <h2 className="type-page mt-1.5 text-ink">{collection.name} Selection</h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/catalogue')}
                className="group jog-link-underline min-h-[36px] w-fit font-sans text-[11px] font-semibold tracking-[0.12em] uppercase text-ink"
              >
                <span>Full Catalogue</span>
                <ArrowRight className="jog-arrow-right h-3.5 w-3.5 text-[#FF4D0D]" />
              </button>
            </div>

            {relatedProducts.length === 0 ? (
              <div className="mt-7 flex flex-col justify-between gap-5 border border-line bg-canvas p-6 sm:flex-row sm:items-center sm:p-8">
                <p className="max-w-xl text-[14px] leading-relaxed text-ink-muted">
                  No {collection.name.toLowerCase()} pieces are currently published in the online catalogue. Contact our store team for in-store availability.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    openEnquiryModal({
                      enquiryType: collection.name,
                      subject: `Availability: ${collection.name}`,
                    })
                  }
                  className="jog-btn-primary inline-flex min-h-[40px] shrink-0 items-center px-5 font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase"
                >
                  Enquire Now
                </button>
              </div>
            ) : (
              <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-5">
                {relatedProducts.map((product, idx) => {
                  const primary = product.images[0];
                  const secondaryImg = product.images[1];
                  return (
                    <FadeUp key={product.id} delay={Math.min(idx * 0.04, 0.16)}>
                      <article className="group flex h-full flex-col">
                        <button
                          type="button"
                          onClick={() => navigate(`/products/${product.slug}`)}
                          className="relative block w-full overflow-hidden bg-[#E4DFD5] text-left aspect-[4/5]"
                          aria-label={`View ${product.name}`}
                        >
                          {primary ? (
                            <>
                              <img
                                src={primary}
                                alt={product.name}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                className={`jog-editorial-photo h-full w-full object-cover transition-all duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] ${getProductFocusClass(
                                  product.category,
                                  false
                                )} ${
                                  secondaryImg
                                    ? 'group-hover:scale-[1.03] group-hover:opacity-0'
                                    : 'group-hover:scale-[1.04]'
                                }`}
                              />
                              {secondaryImg && (
                                <img
                                  src={secondaryImg}
                                  alt={`${product.name} detail`}
                                  loading="lazy"
                                  referrerPolicy="no-referrer"
                                  className={`jog-editorial-photo absolute inset-0 h-full w-full scale-[1.04] object-cover opacity-0 transition-all duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-100 group-hover:opacity-100 ${getProductFocusClass(
                                    product.category,
                                    true
                                  )}`}
                                />
                              )}
                            </>
                          ) : (
                            <MediaFrame
                              alt={product.name}
                              aspectClassName="aspect-[4/5]"
                              fallbackTitle={collection.name}
                            />
                          )}
                        </button>
                        <div className="mt-2.5 flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => navigate(`/products/${product.slug}`)}
                            className="text-left font-display text-[1rem] text-ink transition-colors hover:text-[#C23500] sm:text-[1.08rem]"
                          >
                            {product.name}
                          </button>
                          <ArrowUpRight className="jog-arrow mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF4D0D]" />
                        </div>
                      </article>
                    </FadeUp>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* 5. Full-Bleed Dramatic Next Chapter Band (Reference 01:27 / 02:24) */}
        {nextCol && nextCfg && (
          <section className="relative z-20 overflow-hidden bg-[#141412]">
            <button
              type="button"
              onClick={() =>
                openCollection(
                  nextCol.slug,
                  nextCfg.heroImage,
                  nextCol.name,
                  nextColIdx
                )
              }
              className="group relative flex min-h-[48svh] max-h-[480px] w-full flex-col items-center justify-center overflow-hidden px-6 text-center text-[#FBF9F4]"
            >
              <img
                src={nextCfg.heroImage}
                alt=""
                className={`absolute inset-0 h-full w-full object-cover opacity-65 transition-transform duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.05] ${nextCfg.heroFocusClass}`}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[#141412]/42 transition-opacity group-hover:bg-[#141412]/30"
              />
              <div className="relative z-10">
                <p className="font-sans text-[10.5px] font-medium tracking-[0.22em] uppercase text-[#FBF9F4]/80">
                  Next Chapter · 0{nextColIdx + 1}
                </p>
                <p className="mt-2 font-display text-[clamp(2.6rem,7.5vw,6rem)] leading-[0.88] text-[#FBF9F4]">
                  {nextCfg.displayWord}
                </p>
              </div>
            </button>
          </section>
        )}

        <FloatingCollectionNav
          items={navItems}
          activeIndex={Math.max(0, colIndex)}
          contextLabel="Chapter"
          showBack
          onBack={() => navigate('/')}
          onSelect={(idx) => {
            const target = visibleCollections[idx];
            if (target) {
              const targetCfg = getChapterDisplay(target);
              openCollection(
                target.slug,
                target.coverImage || targetCfg.heroImage,
                target.name,
                idx
              );
            }
          }}
        />
      </main>
    );
  }

  /* ================================================================
     COLLECTIONS INDEX — FULL-BLEED HORIZONTAL SLIDE SHOWCASE
     Directly inspired by reference 01:48–01:58.
     ================================================================ */
  if (visibleCollections.length === 0) {
    return (
      <main className="bg-canvas pt-[58px] text-ink">
        <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-10">
          <p className="type-label text-ink-muted">JOG – John O&apos; Groats</p>
          <h1 className="type-monumental mt-2.5 text-ink">Collections</h1>
          <div className="mt-7 border border-line bg-paper p-6 sm:p-8">
            <h2 className="type-section text-ink">
              {catalogLoading
                ? 'Loading collections…'
                : 'No collections are currently published.'}
            </h2>
            <p className="type-body mt-2.5 max-w-xl text-ink-muted">
              Browse the full catalogue or contact our four Tamil Nadu stores for current in-store arrivals.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/catalogue')}
                className="jog-btn-primary inline-flex min-h-[40px] items-center px-5 font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase"
              >
                Browse Catalogue
              </button>
              <button
                type="button"
                onClick={() => openEnquiryModal({ enquiryType: 'General Enquiry' })}
                className="jog-btn-secondary inline-flex min-h-[40px] items-center px-5 font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase"
              >
                Enquire Now
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }
  const safeSlide =
    visibleCollections.length > 0 ? slideIdx % visibleCollections.length : 0;
  const activeSlide = visibleCollections[safeSlide];
  const activeCfg = activeSlide ? getChapterDisplay(activeSlide) : EDITORIAL_CHAPTERS[0];

  return (
    <main className="relative bg-[#141412] text-[#FBF9F4]">
      {/* Full-bleed horizontal editorial slide showcase */}
      <section className="relative flex h-[72svh] min-h-[460px] max-h-[620px] w-full items-center justify-center overflow-hidden bg-[#141412]">
        <AnimatePresence mode="wait">
          {activeSlide && (
            <motion.div
              key={activeSlide.id}
              initial={prefersReduced ? false : { x: '6%', opacity: 0.4 }}
              animate={{ x: 0, opacity: 1 }}
              exit={prefersReduced ? undefined : { x: '-6%', opacity: 0.35 }}
              transition={{ duration: 0.56, ease: EDITORIAL_EASE }}
              className="absolute inset-0"
            >
              <img
                src={activeSlide.coverImage || activeCfg.heroImage}
                alt={activeSlide.name}
                loading="eager"
                referrerPolicy="no-referrer"
                className={`h-full w-full object-cover ${activeCfg.heroFocusClass}`}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-[#141412]/50 via-[#141412]/22 to-[#141412]/62"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Centered Monumental Title */}
        {activeSlide && (
          <div className="relative z-10 flex flex-col items-center px-6 text-center">
            <p className="font-sans text-[10.5px] font-medium tabular-nums tracking-[0.22em] uppercase text-[#FBF9F4]/80">
              {String(safeSlide + 1).padStart(2, '0')} / {String(visibleCollections.length).padStart(2, '0')} · {activeCfg.prefixLabel}
            </p>
            <button
              type="button"
              onClick={(e) => {
                const rect = e.currentTarget.closest('section')?.getBoundingClientRect();
                openCollection(
                  activeSlide.slug,
                  activeSlide.coverImage || activeCfg.heroImage,
                  activeSlide.name,
                  safeSlide,
                  rect
                    ? { top: rect.top, left: rect.left, width: rect.width, height: rect.height }
                    : null
                );
              }}
              className="group mt-2 text-center focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#FF4D0D]"
            >
              <h1 className="font-display text-[clamp(2.8rem,8.2vw,6.5rem)] leading-[0.88] font-normal tracking-[-0.03em] text-[#FBF9F4] transition-opacity group-hover:opacity-85">
                {activeCfg.displayWord}
              </h1>
              <span className="mt-4 inline-flex items-center gap-2 font-sans text-[10.5px] font-semibold tracking-[0.18em] uppercase text-[#FBF9F4]/90 underline underline-offset-4 group-hover:text-[#FF4D0D]">
                Enter Collection
                <ArrowUpRight className="jog-arrow h-3.5 w-3.5" />
              </span>
            </button>
          </div>
        )}

        {/* Side desktop slide arrows */}
        {visibleCollections.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setSlideIdx(
                  (prev) => (prev - 1 + visibleCollections.length) % visibleCollections.length
                )
              }
              aria-label="Previous collection slide"
              className="absolute top-1/2 left-4 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#FBF9F4]/25 bg-[#141412]/40 text-[#FBF9F4] transition-colors hover:border-[#FBF9F4] hover:bg-[#FBF9F4] hover:text-[#141412] sm:flex lg:left-8"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                setSlideIdx((prev) => (prev + 1) % visibleCollections.length)
              }
              aria-label="Next collection slide"
              className="absolute top-1/2 right-4 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#FBF9F4]/25 bg-[#141412]/40 text-[#FBF9F4] transition-colors hover:border-[#FBF9F4] hover:bg-[#FBF9F4] hover:text-[#141412] sm:flex lg:right-8"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </>
        )}
      </section>

      {/* Clean Accessible Editorial Index Below the Showcase */}
      <section className="relative z-20 bg-canvas text-ink">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
          <p className="type-label text-ink-muted">JOG – John O&apos; Groats</p>
          <h2 className="type-page mt-1.5 text-ink">
            {visibleCollections.length === 3 ? 'All Three Collections' : 'All Collections'}
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:gap-8">
            {visibleCollections.map((col, idx) => {
              const cfg = getChapterDisplay(col);
              return (
                <article key={col.id} className="group flex flex-col">
                  <button
                    type="button"
                    onClick={(e) => {
                      const imgEl = e.currentTarget.querySelector('img');
                      const rect = imgEl?.getBoundingClientRect();
                      openCollection(
                        col.slug,
                        cfg.heroImage || col.coverImage,
                        col.name,
                        idx,
                        rect
                          ? {
                              top: rect.top,
                              left: rect.left,
                              width: rect.width,
                              height: rect.height,
                            }
                          : null
                      );
                    }}
                    className="block w-full overflow-hidden text-left"
                  >
                    <MediaFrame
                      src={col.coverImage || cfg.thumbnail}
                      alt={col.name}
                      aspectClassName="aspect-[4/5]"
                      imgClassName="group-hover:scale-[1.04]"
                      fallbackIndex={`0${idx + 1}`}
                      fallbackTitle={col.name}
                    />
                  </button>
                  <div className="mt-3">
                    <span className="font-sans text-[10.5px] font-semibold tabular-nums tracking-[0.14em] uppercase text-[#C23500]">
                      0{idx + 1} · {col.name}
                    </span>
                    <h3 className="mt-1 font-display text-[1.3rem] leading-tight text-ink">
                      {col.headline}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">
                      {col.shortDescription}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        openCollection(col.slug, cfg.heroImage || col.coverImage, col.name, idx)
                      }
                      className="group jog-link-rule mt-3.5 min-h-[36px] font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase text-ink"
                    >
                      <span>Explore {col.name}</span>
                      <ArrowRight className="jog-arrow-right h-3.5 w-3.5 text-[#FF4D0D]" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <FloatingCollectionNav
        items={navItems}
        activeIndex={safeSlide}
        contextLabel="Collection"
        showBack
        onBack={() => navigate('/')}
        onSelect={(idx) => setSlideIdx(idx % Math.max(1, visibleCollections.length))}
      />
    </main>
  );
}
