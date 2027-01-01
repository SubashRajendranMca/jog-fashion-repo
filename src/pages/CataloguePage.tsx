import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
  ZoomIn,
} from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import { MediaFrame } from '../components/MediaFrame';
import {
  EDITORIAL_EASE,
  FadeUp,
  MaskReveal,
} from '../components/motion/MotionPrimitives';
import { getProductFocusClass } from '../lib/mediaFocus';

interface CataloguePageProps {
  productSlug?: string;
}

const CORE_CATEGORIES = ['All', 'Casual Shirts', 'Cotton Trousers', 'Denim'];
const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'name', label: 'Name (A–Z)' },
] as const;
type SortOption = (typeof SORT_OPTIONS)[number]['value'];

const FILTER_STORAGE_KEY = 'jog_catalogue_filter_v2';

function loadSavedFilters(): { category: string; query: string; sort: SortOption } {
  try {
    const raw = window.sessionStorage.getItem(FILTER_STORAGE_KEY);
    if (!raw) return { category: 'All', query: '', sort: 'featured' };
    const parsed = JSON.parse(raw) as {
      category?: unknown;
      query?: unknown;
      sort?: unknown;
    };
    const category =
      typeof parsed.category === 'string' && parsed.category.trim()
        ? parsed.category.trim()
        : 'All';
    const query = typeof parsed.query === 'string' ? parsed.query : '';
    const sort: SortOption =
      parsed.sort === 'newest' || parsed.sort === 'name' ? parsed.sort : 'featured';
    return { category, query, sort };
  } catch {
    return { category: 'All', query: '', sort: 'featured' };
  }
}

export function CataloguePage({ productSlug }: CataloguePageProps) {
  const { state, catalogLoading, navigate, openEnquiryModal } = useBrand();
  const prefersReduced = useReducedMotion();

  const publishedProducts = useMemo(
    () =>
      state.products
        .filter((p) => p.published && p.visibilityStatus !== 'hidden')
        .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999)),
    [state.products]
  );

  const availableCategories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    const add = (name: string) => {
      const trimmed = name.trim();
      const key = trimmed.toLowerCase();
      if (!trimmed || key === 'uncategorized' || seen.has(key)) return;
      seen.add(key);
      list.push(trimmed);
    };
    CORE_CATEGORIES.forEach(add);
    state.collections.filter((c) => c.visible).forEach((c) => add(c.name));
    publishedProducts.forEach((p) => add(p.category));
    return list;
  }, [state.collections, publishedProducts]);

  const [selectedCategory, setSelectedCategory] = useState<string>(
    () => loadSavedFilters().category
  );
  const [searchQuery, setSearchQuery] = useState<string>(
    () => loadSavedFilters().query
  );
  const [sortBy, setSortBy] = useState<SortOption>(() => loadSavedFilters().sort);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedColour, setSelectedColour] = useState<string | null>(null);

  // Reset stale sessionStorage category if it no longer exists in availableCategories
  useEffect(() => {
    if (
      selectedCategory !== 'All' &&
      !availableCategories.some(
        (cat) => cat.toLowerCase() === selectedCategory.toLowerCase()
      )
    ) {
      setSelectedCategory('All');
    }
  }, [availableCategories, selectedCategory]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        FILTER_STORAGE_KEY,
        JSON.stringify({ category: selectedCategory, query: searchQuery, sort: sortBy })
      );
    } catch {
      // ignore storage errors
    }
  }, [selectedCategory, searchQuery, sortBy]);

  useEffect(() => {
    setActiveImageIndex(0);
    setSelectedColour(null);
    setLightboxOpen(false);
  }, [productSlug]);

  const activeProduct = productSlug
    ? publishedProducts.find((p) => p.slug === productSlug)
    : undefined;
  const activeImagesLength = activeProduct?.images.length ?? 0;

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      } else if (e.key === 'ArrowLeft' && activeImagesLength > 1) {
        setActiveImageIndex((prev) => (prev - 1 + activeImagesLength) % activeImagesLength);
      } else if (e.key === 'ArrowRight' && activeImagesLength > 1) {
        setActiveImageIndex((prev) => (prev + 1) % activeImagesLength);
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxOpen, activeImagesLength]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const catLower = selectedCategory.trim().toLowerCase();
    const activeCollection =
      selectedCategory === 'All'
        ? undefined
        : state.collections.find((c) => c.name.trim().toLowerCase() === catLower);

    const list = publishedProducts.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        product.category.trim().toLowerCase() === catLower ||
        (activeCollection ? product.collectionIds.includes(activeCollection.id) : false);
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        (product.sku ?? '').toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        (product.description ?? '').toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });

    if (sortBy === 'newest') {
      return [...list].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    if (sortBy === 'name') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [publishedProducts, state.collections, selectedCategory, searchQuery, sortBy]);

  if (productSlug) {
    const product = activeProduct;
    if (!product) {
      return (
        <main className="mx-auto max-w-[1280px] px-4 pt-24 pb-16 sm:px-6 lg:px-10">
          <p className="type-label text-ink-muted">Catalogue</p>
          <h1 className="type-page mt-2.5 text-ink">Garment not found</h1>
          <button
            type="button"
            onClick={() => navigate('/catalogue')}
            className="jog-btn-secondary mt-6 inline-flex min-h-[40px] items-center gap-2 px-5 font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Catalogue
          </button>
        </main>
      );
    }

    const safeIdx = activeImageIndex < product.images.length ? activeImageIndex : 0;
    const currentImage = product.images[safeIdx];
    const currentColourName = selectedColour ?? product.colours[0]?.name ?? '';
    const related = publishedProducts
      .filter(
        (p) =>
          p.id !== product.id &&
          (p.category.trim().toLowerCase() === product.category.trim().toLowerCase() ||
            p.collectionIds.some((cid) => product.collectionIds.includes(cid)))
      )
      .slice(0, 3);

    const parentCollection = state.collections.find(
      (c) =>
        product.collectionIds.includes(c.id) ||
        c.name.toLowerCase() === product.category.toLowerCase()
    );

    return (
      <main className="bg-canvas pt-[58px] text-ink">
        <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <div className="mb-6 flex items-center justify-between gap-4 border-b border-line pb-3">
            <button
              type="button"
              onClick={() => navigate('/catalogue')}
              className="inline-flex min-h-[36px] items-center gap-1.5 font-sans text-[11px] font-semibold tracking-[0.12em] uppercase text-ink-muted transition-colors hover:text-[#C23500]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Catalogue
            </button>
            {parentCollection && (
              <button
                type="button"
                onClick={() => navigate(`/collections/${parentCollection.slug}`)}
                className="jog-link-underline min-h-[36px] font-sans text-[11px] font-semibold tracking-[0.12em] uppercase text-ink"
              >
                {parentCollection.name}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Editorial Garment Gallery */}
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden bg-[#E4DFD5]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${product.id}-img-${safeIdx}`}
                    initial={{ opacity: 0.3, scale: prefersReduced ? 1 : 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.2 }}
                    transition={{ duration: 0.36, ease: EDITORIAL_EASE }}
                  >
                    <MediaFrame
                      src={currentImage}
                      alt={`${product.name} — view ${safeIdx + 1}`}
                      aspectClassName="aspect-[4/5] lg:max-h-[72vh]"
                      imgClassName={getProductFocusClass(product.category, safeIdx > 0)}
                      loading="eager"
                      fallbackTitle={product.name}
                    />
                  </motion.div>
                </AnimatePresence>

                {currentImage && (
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="absolute right-3 bottom-3 inline-flex min-h-[36px] items-center gap-1.5 bg-[#141412]/90 px-3.5 font-sans text-[10.5px] font-semibold tracking-[0.12em] uppercase text-[#FBF9F4] transition-colors hover:bg-[#FF4D0D] hover:text-[#141412]"
                    aria-label="Enlarge garment photograph"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                    Inspect
                  </button>
                )}
              </div>

              {product.images.length > 1 && (
                <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
                  {product.images.map((img, i) => (
                    <button
                      key={`${product.id}-thumb-${i}`}
                      type="button"
                      onClick={() => setActiveImageIndex(i)}
                      className={`overflow-hidden border transition-opacity duration-200 ${
                        safeIdx === i
                          ? 'border-[#FF4D0D] opacity-100'
                          : 'border-transparent opacity-60 hover:opacity-100'
                      }`}
                      aria-label={`Show image ${i + 1}`}
                    >
                      <MediaFrame
                        src={img}
                        alt={`${product.name} view ${i + 1}`}
                        aspectClassName="aspect-[4/5]"
                        imgClassName={getProductFocusClass(product.category, i > 0)}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Sticky Editorial Specification Column */}
            <div className="lg:col-span-6">
              <div className="lg:sticky lg:top-20">
                <div className="flex flex-wrap items-center gap-2 font-sans text-[11px] font-semibold tracking-[0.14em] uppercase text-[#C23500]">
                  <span>{product.category}</span>
                  {product.sku && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums text-ink-muted">{product.sku}</span>
                    </>
                  )}
                </div>

                <h1 className="type-page mt-2.5 text-ink">{product.name}</h1>

                {product.description && (
                  <p className="type-body mt-3.5 text-ink-muted">{product.description}</p>
                )}

                {product.colours.length > 0 && (
                  <div className="mt-6 border-t border-line pt-4">
                    <div className="flex items-center justify-between text-[12.5px]">
                      <span className="type-label text-ink-muted">Colour</span>
                      <span className="font-sans font-semibold text-ink">
                        {currentColourName}
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {product.colours.map((colour) => {
                        const isSelected = currentColourName === colour.name;
                        return (
                          <button
                            key={colour.name}
                            type="button"
                            onClick={() => setSelectedColour(colour.name)}
                            className={`inline-flex min-h-[34px] items-center gap-2 border px-3 text-[12px] transition-colors ${
                              isSelected
                                ? 'border-ink bg-paper font-medium text-ink'
                                : 'border-line bg-transparent text-ink-muted hover:border-ink hover:text-ink'
                            }`}
                          >
                            <span
                              className="h-3 w-3 rounded-full border border-black/20"
                              style={{ backgroundColor: colour.hex }}
                            />
                            {colour.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {product.sizes.length > 0 && (
                  <div className="mt-5 border-t border-line pt-4">
                    <span className="type-label text-ink-muted">Available Sizes</span>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {product.sizes.map((size) => (
                        <span
                          key={size}
                          className="inline-flex min-h-[34px] min-w-[40px] items-center justify-center border border-line bg-paper px-3 font-sans text-[11.5px] font-semibold tabular-nums text-ink"
                        >
                          {size}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {(product.composition || product.fitNote || product.careNote) && (
                  <dl className="mt-5 divide-y divide-line border-y border-line text-[13px]">
                    {product.composition && (
                      <div className="grid grid-cols-3 gap-3 py-3">
                        <dt className="type-label pt-0.5 text-ink-muted">Fabric</dt>
                        <dd className="col-span-2 text-ink">{product.composition}</dd>
                      </div>
                    )}
                    {product.fitNote && (
                      <div className="grid grid-cols-3 gap-3 py-3">
                        <dt className="type-label pt-0.5 text-ink-muted">Fit</dt>
                        <dd className="col-span-2 text-ink">{product.fitNote}</dd>
                      </div>
                    )}
                    {product.careNote && (
                      <div className="grid grid-cols-3 gap-3 py-3">
                        <dt className="type-label pt-0.5 text-ink-muted">Care</dt>
                        <dd className="col-span-2 text-ink">{product.careNote}</dd>
                      </div>
                    )}
                  </dl>
                )}

                <p className="mt-5 text-[12.5px] leading-relaxed text-ink-muted">
                  Visit our Tamil Nadu stores in Komarapalayam, Sankagiri, Edappadi, or Sathyamangalam to experience this garment in person.
                </p>

                <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={() =>
                      openEnquiryModal({
                        enquiryType: product.category,
                        subject: `Enquiry: ${product.name}`,
                        productRef: product.sku || product.name,
                        message: `I would like to enquire about ${product.name}${
                          currentColourName ? ` (${currentColourName})` : ''
                        }.`,
                      })
                    }
                    className="group jog-btn-primary inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 px-5 font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase"
                  >
                    <span>Enquire About This Piece</span>
                    <ArrowUpRight className="jog-arrow h-3.5 w-3.5 text-[#FF4D0D] group-hover:text-[#FBF9F4]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/stores')}
                    className="jog-btn-secondary inline-flex min-h-[42px] items-center justify-center px-5 font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase"
                  >
                    Stores
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Related Styles */}
          {related.length > 0 && (
            <section className="mt-12 border-t border-line pt-10">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="type-label text-ink-muted">More From Chapter</p>
                  <h2 className="type-section mt-1.5 text-ink">
                    Related in {product.category}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/catalogue')}
                  className="group jog-link-underline min-h-[36px] font-sans text-[11px] font-semibold tracking-[0.12em] uppercase text-ink"
                >
                  <span>View All</span>
                  <ArrowRight className="jog-arrow-right h-3.5 w-3.5 text-[#FF4D0D]" />
                </button>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
                {related.map((item) => (
                  <article key={item.id} className="group">
                    <button
                      type="button"
                      onClick={() => navigate(`/products/${item.slug}`)}
                      className="block w-full text-left"
                    >
                      <MediaFrame
                        src={item.images[0]}
                        alt={item.name}
                        aspectClassName="aspect-[4/5]"
                        imgClassName={`${getProductFocusClass(item.category)} group-hover:scale-[1.035]`}
                      />
                      <div className="mt-2.5 flex items-start justify-between gap-2">
                        <p className="font-display text-[1rem] text-ink transition-colors group-hover:text-[#C23500]">
                          {item.name}
                        </p>
                        <ArrowUpRight className="jog-arrow h-3.5 w-3.5 shrink-0 text-[#FF4D0D]" />
                      </div>
                    </button>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Full-screen Multi-Image Lightbox */}
        <AnimatePresence>
          {lightboxOpen && currentImage && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[90] flex items-center justify-center bg-[#141412]/96 p-4 sm:p-10"
              role="dialog"
              aria-modal="true"
              aria-label={`Enlarged view of ${product.name}`}
              onClick={() => setLightboxOpen(false)}
            >
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="absolute top-5 right-5 inline-flex h-11 w-11 items-center justify-center border border-[#FBF9F4]/30 text-[#FBF9F4] transition-colors hover:border-[#FF4D0D] hover:bg-[#FF4D0D] hover:text-[#141412]"
                aria-label="Close enlarged view"
              >
                <X className="h-5 w-5" />
              </button>

              {product.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveImageIndex(
                        (prev) => (prev - 1 + product.images.length) % product.images.length
                      );
                    }}
                    aria-label="Previous image"
                    className="absolute left-4 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-[#FBF9F4]/30 bg-[#141412]/60 text-[#FBF9F4] transition-colors hover:border-[#FF4D0D] hover:bg-[#FF4D0D] hover:text-[#141412] sm:left-8"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveImageIndex((prev) => (prev + 1) % product.images.length);
                    }}
                    aria-label="Next image"
                    className="absolute right-4 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-[#FBF9F4]/30 bg-[#141412]/60 text-[#FBF9F4] transition-colors hover:border-[#FF4D0D] hover:bg-[#FF4D0D] hover:text-[#141412] sm:right-8"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <span className="absolute bottom-6 left-1/2 -translate-x-1/2 font-sans text-[12px] font-semibold tabular-nums tracking-[0.14em] text-[#FBF9F4]/80">
                    0{safeIdx + 1} / 0{product.images.length}
                  </span>
                </>
              )}

              <motion.img
                key={currentImage}
                initial={{ scale: 0.97, opacity: 0.3 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.97, opacity: 0.2 }}
                transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                src={currentImage}
                alt={`${product.name} — enlarged view ${safeIdx + 1}`}
                referrerPolicy="no-referrer"
                onClick={(e) => e.stopPropagation()}
                className="max-h-[86vh] max-w-full object-contain"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    );
  }

  return (
    <main className="bg-canvas pt-[58px] text-ink">
      <div className="mx-auto max-w-[1280px] px-4 pt-8 pb-14 sm:px-6 lg:px-10 lg:pt-10">
        <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 lg:flex-row lg:items-end">
          <div>
            <FadeUp>
              <p className="type-label text-ink-muted">JOG – John O&apos; Groats</p>
            </FadeUp>
            <MaskReveal delay={0.04} className="mt-2">
              <h1 className="type-monumental text-ink">The Catalogue</h1>
            </MaskReveal>
            <FadeUp delay={0.08}>
              <p className="type-body mt-2.5 max-w-[54ch] text-ink-muted">
                Browse Casual Shirts, Cotton Trousers, and Denim. JOG garments are available to experience in person across our four Tamil Nadu stores.
              </p>
            </FadeUp>
          </div>

          <FadeUp delay={0.1} className="flex items-center gap-5">
            <span className="font-sans text-[11px] font-semibold tabular-nums tracking-[0.12em] uppercase text-ink-muted">
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'Piece' : 'Pieces'}
            </span>
            <button
              type="button"
              onClick={() => navigate('/collections')}
              className="group jog-link-underline min-h-[36px] font-sans text-[11px] font-semibold tracking-[0.12em] uppercase text-ink"
            >
              <span>Collections</span>
              <ArrowRight className="jog-arrow-right h-3.5 w-3.5 text-[#FF4D0D]" />
            </button>
          </FadeUp>
        </div>

        {/* Category Filter Tabs + Search + Sort Controls */}
        <div className="mt-4 flex flex-col justify-between gap-3 border-b border-line pb-3 lg:flex-row lg:items-center">
          <div
            className="jog-no-scrollbar flex items-center gap-5 overflow-x-auto sm:gap-6"
            role="tablist"
            aria-label="Filter garments by category"
          >
            {availableCategories.map((cat) => {
              const active = selectedCategory.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative min-h-[38px] shrink-0 whitespace-nowrap font-sans text-[11px] font-semibold tracking-[0.1em] uppercase transition-colors ${
                    active ? 'text-ink' : 'text-ink-muted hover:text-[#C23500]'
                  }`}
                >
                  {cat}
                  {active && (
                    <motion.span
                      layoutId="catalogue-filter-orange"
                      transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                      className="absolute right-0 bottom-0 left-0 h-[1.5px] bg-[#FF4D0D]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-[11px]">
              <span className="font-sans font-semibold tracking-[0.1em] uppercase text-ink-muted">
                Sort
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort garments"
                className="h-9 border-b border-line bg-transparent pr-2 font-sans text-[12.5px] font-medium text-ink focus:border-[#FF4D0D] focus:outline-none"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute top-1/2 left-0 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search styles or SKU..."
                aria-label="Search garments by style or SKU"
                className="h-9 w-full border-b border-line bg-transparent pr-7 pl-6 text-[13px] text-ink placeholder:text-ink-muted/65 focus:border-[#FF4D0D] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-0 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center text-ink-muted hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Borderless Editorial Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-8 border border-line bg-paper p-6 sm:p-8">
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <p className="type-label text-ink-muted">Catalogue</p>
                <h2 className="type-section mt-2 text-ink">
                  {catalogLoading && publishedProducts.length === 0
                    ? 'Loading catalogue…'
                    : publishedProducts.length === 0
                      ? 'No published pieces yet.'
                      : selectedCategory === 'All'
                        ? 'No matching styles found.'
                        : `No published ${selectedCategory} match your search.`}
                </h2>
                <p className="type-body mt-2.5 max-w-xl text-ink-muted">
                  {publishedProducts.length === 0
                    ? 'Visit our four Tamil Nadu stores or send an enquiry to check current in-store arrivals.'
                    : 'Reset your filters to browse the full wardrobe or contact our retail stores directly for availability.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5 lg:col-span-4 lg:justify-end">
                {publishedProducts.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('All');
                      setSearchQuery('');
                      setSortBy('featured');
                    }}
                    className="jog-btn-secondary inline-flex min-h-[40px] items-center px-5 font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase"
                  >
                    Reset Filters
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigate('/collections')}
                    className="jog-btn-secondary inline-flex min-h-[40px] items-center px-5 font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase"
                  >
                    Collections
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openEnquiryModal({ enquiryType: 'General Enquiry' })}
                  className="jog-btn-primary inline-flex min-h-[40px] items-center px-5 font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase"
                >
                  Enquire
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-5 lg:gap-y-10">
            {filteredProducts.map((product, idx) => {
              const primary = product.images[0];
              const secondary = product.images[1];
              return (
                <FadeUp key={product.id} delay={Math.min(idx * 0.035, 0.2)}>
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
                              secondary
                                ? 'group-hover:scale-[1.03] group-hover:opacity-0 group-focus-visible:opacity-0'
                                : 'group-hover:scale-[1.04]'
                            }`}
                          />
                          {secondary && (
                            <img
                              src={secondary}
                              alt={`${product.name} alternate view`}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className={`jog-editorial-photo absolute inset-0 h-full w-full scale-[1.04] object-cover opacity-0 transition-all duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-100 group-hover:opacity-100 group-focus-visible:opacity-100 ${getProductFocusClass(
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
                          fallbackTitle={product.category}
                        />
                      )}
                    </button>

                    <div className="mt-2.5 flex flex-1 flex-col">
                      <div className="flex items-center justify-between gap-2 font-sans text-[10px] font-medium tracking-[0.1em] uppercase text-ink-muted">
                        <span className="truncate">{product.category}</span>
                        {product.sku && (
                          <span className="hidden shrink-0 tabular-nums sm:inline">
                            {product.sku}
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/products/${product.slug}`)}
                          className="text-left font-display text-[1rem] leading-snug text-ink transition-colors hover:text-[#C23500] sm:text-[1.08rem]"
                        >
                          {product.name}
                        </button>
                        <ArrowUpRight className="jog-arrow mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF4D0D]" />
                      </div>
                      {(product.colours.length > 0 || product.sizes.length > 0) && (
                        <div className="mt-auto flex items-center justify-between pt-2 text-[11px] text-ink-muted">
                          <div className="flex items-center gap-1.5">
                            {product.colours.map((c) => (
                              <span
                                key={c.name}
                                title={c.name}
                                className="h-2.5 w-2.5 rounded-full border border-black/20"
                                style={{ backgroundColor: c.hex }}
                              />
                            ))}
                          </div>
                          {product.sizes.length > 0 && (
                            <span className="font-sans font-medium tabular-nums">
                              {product.sizes[0]}–{product.sizes[product.sizes.length - 1]}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                </FadeUp>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
