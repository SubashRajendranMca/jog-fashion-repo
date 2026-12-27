import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import { MediaFrame } from '../components/MediaFrame';
import { Reveal } from '../components/Reveal';
import { InstagramLink } from '../components/InstagramLink';

const SLIDE_DURATION_MS = 6500;

export function HomePage() {
  const { state, navigate } = useBrand();
  const { content, collections, products, stores } = state;

  const slides =
    content.heroSlides.length > 0
      ? content.heroSlides
      : [
          {
            id: 'fallback-slide',
            image: content.heroImage,
            eyebrow: content.heroEyebrow,
            headline: content.heroHeadline,
            statement: content.heroStatement,
            ctaLabel: 'Explore Collections',
            ctaRoute: '/collections',
          },
        ];

  const [activeSlide, setActiveSlide] = useState(0);
  const safeSlideIndex = activeSlide < slides.length ? activeSlide : 0;
  const currentSlide = slides[safeSlideIndex];

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const threeCategories = collections
    .filter((c) => c.visible)
    .sort((a, b) => (a.displayOrder ?? a.sortOrder) - (b.displayOrder ?? b.sortOrder))
    .slice(0, 3);

  const featuredProducts = products
    .filter((p) => p.published && p.visibilityStatus !== 'hidden')
    .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999))
    .slice(0, 6);

  return (
    <main className="pt-[72px]">
      {/* 01. SPLIT EDITORIAL HERO (Light Warm Ivory Palette) */}
      <section className="border-b border-line bg-canvas">
        <div className="mx-auto max-w-[1320px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Editorial Copy Column */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                >
                  <p className="type-label text-ink-muted">
                    {currentSlide.eyebrow}
                  </p>
                  <h1 className="type-hero mt-4 max-w-[14ch] text-balance text-ink">
                    {currentSlide.headline}
                  </h1>
                  <p className="type-body mt-5 max-w-[50ch] text-ink-muted">
                    {currentSlide.statement}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => navigate(currentSlide.ctaRoute)}
                      className="jog-btn-primary inline-flex min-h-[46px] items-center gap-2.5 px-7 text-[14px] font-medium"
                    >
                      {currentSlide.ctaLabel}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/stores')}
                      className="jog-btn-secondary inline-flex min-h-[46px] items-center px-7 text-[14px] font-medium"
                    >
                      Visit Our Stores
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Subtle Slide Controls */}
              {slides.length > 1 && (
                <div className="mt-10 flex items-center gap-5 border-t border-line pt-5">
                  <span className="text-[12px] font-medium tabular-nums text-ink-muted">
                    0{safeSlideIndex + 1} / 0{slides.length}
                  </span>
                  <div className="flex items-center gap-2">
                    {slides.map((slide, idx) => (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        aria-label={`View slide ${idx + 1}`}
                        className="py-2"
                      >
                        <span
                          className={`block h-[2px] transition-all duration-300 ${
                            idx === safeSlideIndex ? 'w-10 bg-ink' : 'w-5 bg-line hover:bg-ink-muted'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <div className="ml-auto flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length)
                      }
                      aria-label="Previous slide"
                      className="inline-flex h-9 w-9 items-center justify-center border border-line text-ink transition-colors hover:border-ink"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSlide((prev) => (prev + 1) % slides.length)}
                      aria-label="Next slide"
                      className="inline-flex h-9 w-9 items-center justify-center border border-line text-ink transition-colors hover:border-ink"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Campaign Image Frame */}
            <div className="lg:col-span-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`frame-${currentSlide.id}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45 }}
                >
                  <MediaFrame
                    src={currentSlide.image}
                    alt={currentSlide.headline}
                    aspectClassName="aspect-[4/4] sm:aspect-[4/3] lg:aspect-[4/4]"
                    imgClassName={safeSlideIndex === 2 ? 'object-center' : 'object-top'}
                    fallbackIndex={`0${safeSlideIndex + 1}`}
                    fallbackTitle={content.brandName}
                    fallbackNote="Casual Shirts, Cotton Trousers, and Denim — presented across four physical stores in Tamil Nadu."
                    darkSurface
                    loading="eager"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* 02. COMPACT CATEGORY INDEX BAR */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0">
            {threeCategories.map((col, idx) => (
              <button
                key={col.id}
                type="button"
                onClick={() => navigate(`/collections/${col.slug}`)}
                className="group flex items-center justify-between gap-4 py-5 text-left transition-colors hover:bg-canvas/40 md:px-6 md:first:pl-0 md:last:pr-0"
              >
                <div>
                  <span className="text-[11px] font-medium tabular-nums tracking-[0.12em] text-ink-muted">
                    0{idx + 1}
                  </span>
                  <span className="ml-3 font-display text-[22px] font-medium text-ink">
                    {col.name}
                  </span>
                </div>
                <ArrowUpRight className="h-4 w-4 text-ink-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 03. THREE CORE COLLECTIONS (Alternating Editorial Rows) */}
      <section className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
        <Reveal>
          <div className="flex flex-col justify-between gap-4 border-b border-line pb-7 md:flex-row md:items-end">
            <div>
              <p className="type-label text-ink-muted">The Collection</p>
              <h2 className="type-section mt-2 text-ink">
                Three Essential Men&apos;s Categories
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/collections')}
              className="jog-link-underline inline-flex w-fit items-center gap-1.5 text-[14px] font-medium text-ink"
            >
              All Collections
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </Reveal>

        <div className="mt-12 space-y-14 lg:space-y-16">
          {threeCategories.map((col, idx) => {
            const reverse = idx % 2 === 1;
            return (
              <Reveal key={col.id} delayMs={idx * 50}>
                <article className="grid grid-cols-1 items-center gap-8 border-b border-line pb-14 last:border-b-0 last:pb-0 lg:grid-cols-12 lg:gap-12">
                  <div
                    onClick={() => navigate(`/collections/${col.slug}`)}
                    className={`group cursor-pointer lg:col-span-6 ${reverse ? 'lg:order-2' : ''}`}
                  >
                    <MediaFrame
                      src={col.coverImage}
                      alt={`${col.name} — JOG`}
                      aspectClassName="aspect-[16/10]"
                      imgClassName={`group-hover:scale-105 ${idx === 1 ? 'object-center' : 'object-top'}`}
                      fallbackIndex={`0${idx + 1}`}
                      fallbackTitle={col.name}
                      fallbackNote={col.headline}
                      darkSurface={idx === 1}
                    />
                  </div>

                  <div className={`lg:col-span-6 ${reverse ? 'lg:order-1' : ''}`}>
                    <p className="type-label tabular-nums text-ink-muted">
                      0{idx + 1} · {col.name}
                    </p>
                    <h3 className="type-section mt-2.5 text-ink">
                      {col.headline}
                    </h3>
                    <p className="type-body mt-4 max-w-[56ch] text-ink-muted">
                      {col.shortDescription}
                    </p>
                    <p className="mt-3 max-w-[56ch] text-[15px] leading-[1.7] text-ink-muted/90">
                      {col.editorialStory}
                    </p>
                    <div className="mt-7">
                      <button
                        type="button"
                        onClick={() => navigate(`/collections/${col.slug}`)}
                        className="jog-link-underline inline-flex items-center gap-2 text-[14px] font-medium text-ink"
                      >
                        Explore {col.name}
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* 04. ABOUT JOG BAND (Soft Stone Background) */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <Reveal className="lg:col-span-5">
              <MediaFrame
                src={content.philosophyImage}
                alt="JOG menswear tailoring and fabric craft"
                aspectClassName="aspect-[4/3]"
                fallbackTitle={content.brandName}
              />
            </Reveal>

            <Reveal delayMs={60} className="lg:col-span-7">
              <p className="type-label text-ink-muted">About JOG</p>
              <h2 className="type-section mt-2.5 text-ink">
                {content.philosophyHeadline}
              </h2>
              <p className="type-body mt-5 max-w-[62ch] text-ink">
                {content.philosophyBody}
              </p>
              <p className="type-body mt-4 max-w-[62ch] text-ink-muted">
                {content.philosophySecondary}
              </p>
              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => navigate('/about')}
                  className="jog-btn-primary inline-flex min-h-[46px] items-center gap-2 px-7 text-[14px] font-medium"
                >
                  Read More About JOG
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 05. PRODUCT CATALOGUE PREVIEW */}
      <section className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
        <Reveal>
          <div className="flex flex-col justify-between gap-4 border-b border-line pb-7 md:flex-row md:items-end">
            <div>
              <p className="type-label text-ink-muted">Product Catalogue</p>
              <h2 className="type-section mt-2 text-ink">
                Featured Styles
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/catalogue')}
              className="jog-link-underline inline-flex w-fit items-center gap-1.5 text-[14px] font-medium text-ink"
            >
              Open Catalogue
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </Reveal>

        {featuredProducts.length === 0 ? (
          <Reveal delayMs={50} className="mt-8">
            <div className="flex flex-col justify-between gap-6 border border-line bg-paper p-7 sm:flex-row sm:items-center sm:p-9">
              <div className="max-w-xl">
                <h3 className="type-product text-ink">
                  Add styles in Admin Studio.
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">
                  Upload Casual Shirts, Cotton Trousers, and Denim photographs via Admin Studio to populate this featured catalogue grid.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="jog-btn-secondary inline-flex min-h-[44px] shrink-0 items-center justify-center px-6 text-[14px] font-medium"
              >
                Open Admin Studio
              </button>
            </div>
          </Reveal>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <article
                key={product.id}
                onClick={() => navigate(`/products/${product.slug}`)}
                className="group cursor-pointer"
              >
                <MediaFrame
                  src={product.images[0]}
                  alt={product.name}
                  aspectClassName="aspect-[3/4]"
                  imgClassName="object-top group-hover:scale-105"
                  fallbackTitle={product.category}
                />
                <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-line pt-3">
                  <div>
                    <p className="text-[12px] text-ink-muted">{product.category}</p>
                    <h3 className="type-product mt-1 text-ink group-hover:opacity-75">
                      {product.name}
                    </h3>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-muted" />
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 06. OUR STORES (4 REAL TAMIL NADU LOCATIONS INCLUDING SANKAGIRI) */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 border-b border-line pb-7 md:flex-row md:items-end">
              <div>
                <p className="type-label text-ink-muted">Retail Presence</p>
                <h2 className="type-section mt-2 text-ink">
                  Our Stores in Tamil Nadu
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/stores')}
                className="jog-link-underline inline-flex w-fit items-center gap-1.5 text-[14px] font-medium text-ink"
              >
                Store Details
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {stores.map((store, idx) => (
              <Reveal key={store.id} delayMs={idx * 45}>
                <article className="flex h-full flex-col justify-between border border-line bg-paper transition-colors duration-200 hover:border-ink">
                  <div>
                    <MediaFrame
                      src={store.images[0]}
                      alt={`${store.name} — ${store.landmark}`}
                      aspectClassName="aspect-[16/10]"
                      className="border-x-0 border-t-0"
                      imgClassName="hover:scale-105"
                      fallbackIndex={`STORE ${store.code}`}
                      fallbackTitle={store.name}
                      fallbackNote={store.landmark}
                    />
                    <div className="p-6 pb-0 sm:p-7 sm:pb-0">
                      <div className="flex items-center justify-between text-[12px] text-ink-muted">
                        <span className="font-medium tabular-nums tracking-[0.08em]">
                          STORE {store.code}
                        </span>
                        <MapPin className="h-4 w-4" />
                      </div>
                      <h3 className="type-product mt-3 text-ink">{store.name}</h3>
                      <p className="mt-1.5 text-[14px] font-medium text-peat">
                        {store.landmark}
                      </p>
                      <p className="mt-2 text-[14px] leading-relaxed text-ink-muted">
                        {store.address}
                      </p>
                    </div>
                  </div>

                  <div className="mx-6 mt-6 mb-6 flex items-center justify-between border-t border-line pt-4 text-[13px] sm:mx-7 sm:mb-7">
                    <button
                      type="button"
                      onClick={() => navigate('/stores')}
                      className="jog-link-underline font-medium text-ink"
                    >
                      View Store
                    </button>
                    <a
                      href={store.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-ink-muted transition-colors hover:text-ink"
                    >
                      Directions
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 07. INSTAGRAM & ENQUIRY SPLIT */}
      <section className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between border border-line bg-paper p-7 sm:p-9 lg:col-span-6">
            <div>
              <p className="type-label text-ink-muted">Instagram</p>
              <h2 className="type-product mt-2.5 text-ink">
                Follow @{content.socialHandle}
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">
                Stay connected with JOG – John O&apos; Groats on Instagram for brand updates and store highlights.
              </p>
              {content.socialImages.length > 0 && (
                <div className="mt-6 grid grid-cols-4 gap-2">
                  {content.socialImages.slice(0, 4).map((imgUrl, idx) => (
                    <a
                      key={`social-${idx}`}
                      href={content.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block"
                      aria-label={`View JOG look ${idx + 1} on Instagram`}
                    >
                      <MediaFrame
                        src={imgUrl}
                        alt={`JOG lookbook preview ${idx + 1}`}
                        aspectClassName="aspect-square"
                        imgClassName="object-top group-hover:scale-105"
                      />
                    </a>
                  ))}
                </div>
              )}
            </div>
            <div className="mt-7">
              <InstagramLink showUsername />
            </div>
          </div>

          <div className="flex flex-col justify-between border border-line bg-paper p-7 sm:p-9 lg:col-span-6">
            <div className="max-w-md">
              <p className="type-label text-ink-muted">Enquiries</p>
              <h2 className="type-product mt-2.5 text-ink">
                Have a question about our collections or stores?
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">
                Send an enquiry directly to the JOG team using our contact form.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-line pt-6">
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="jog-btn-primary inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 px-7 text-[14px] font-medium"
              >
                Contact Us
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/catalogue')}
                className="jog-btn-secondary inline-flex min-h-[46px] shrink-0 items-center justify-center px-6 text-[14px] font-medium"
              >
                Browse Catalogue
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
