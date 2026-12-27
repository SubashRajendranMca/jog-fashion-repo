import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search, X, ZoomIn } from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import { MediaFrame } from '../components/MediaFrame';
import { Reveal } from '../components/Reveal';

interface CataloguePageProps {
  productSlug?: string;
}

const CORE_CATEGORIES = ['All', 'Casual Shirts', 'Cotton Trousers', 'Denim'];

export function CataloguePage({ productSlug }: CataloguePageProps) {
  const { state, navigate } = useBrand();
  const publishedProducts = useMemo(
    () =>
      state.products
        .filter((p) => p.published && p.visibilityStatus !== 'hidden')
        .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999)),
    [state.products]
  );

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [selectedColour, setSelectedColour] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedProducts.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All' || product.category === selectedCategory;
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        (product.sku ?? '').toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        (product.description ?? '').toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [publishedProducts, selectedCategory, searchQuery]);

  if (productSlug) {
    const product = publishedProducts.find((p) => p.slug === productSlug);
    if (!product) {
      return (
        <main className="mx-auto max-w-[1320px] px-5 pt-32 pb-24 sm:px-8 lg:px-12">
          <h1 className="type-page text-ink">Product not found</h1>
          <button
            type="button"
            onClick={() => navigate('/catalogue')}
            className="jog-btn-secondary mt-8 inline-flex items-center gap-2 px-6 py-3 text-[14px] font-medium"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Catalogue
          </button>
        </main>
      );
    }

    const safeIdx = activeImageIndex < product.images.length ? activeImageIndex : 0;
    const currentImage = product.images[safeIdx];
    const currentColourName = selectedColour ?? product.colours[0]?.name ?? '';
    const related = publishedProducts
      .filter((p) => p.id !== product.id && p.category === product.category)
      .slice(0, 3);

    return (
      <main className="mx-auto max-w-[1320px] px-5 pt-28 pb-20 sm:px-8 lg:px-12 lg:pt-32">
        <div className="mb-8 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('/catalogue')}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Catalogue
          </button>
          <button
            type="button"
            onClick={() => navigate('/collections')}
            className="jog-link-underline text-[13px] font-medium text-ink"
          >
            View Collections
          </button>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="relative">
              <MediaFrame
                src={currentImage}
                alt={`${product.name} — view ${safeIdx + 1}`}
                aspectClassName="aspect-[3/4] sm:aspect-[4/5]"
                imgClassName="object-top"
                loading="eager"
                fallbackTitle={product.name}
              />
              {currentImage && (
                <button
                  type="button"
                  onClick={() => setLightboxImage(currentImage)}
                  className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 bg-ink/85 px-3.5 py-2 text-[12px] font-medium text-canvas hover:bg-ink"
                  aria-label="Enlarge product photograph"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                  Zoom
                </button>
              )}
            </div>

            {product.images.length > 1 && (
              <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
                {product.images.map((img, i) => (
                  <button
                    key={`${product.id}-thumb-${i}`}
                    type="button"
                    onClick={() => setActiveImageIndex(i)}
                    className={`overflow-hidden border transition-opacity ${
                      safeIdx === i
                        ? 'border-ink opacity-100'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                    aria-label={`Show image ${i + 1}`}
                  >
                    <MediaFrame
                      src={img}
                      alt={`${product.name} view ${i + 1}`}
                      aspectClassName="aspect-[3/4]"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <div className="flex items-center gap-2 text-[12px] font-medium text-ink-muted">
                <span>{product.category}</span>
                {product.sku && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{product.sku}</span>
                  </>
                )}
              </div>

              <h1 className="type-page mt-3 text-ink">{product.name}</h1>

              {product.description && (
                <p className="type-body mt-5 text-ink-muted">
                  {product.description}
                </p>
              )}

              {product.colours.length > 0 && (
                <div className="mt-8 border-t border-line pt-6">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-ink-muted">Available Colours</span>
                    <span className="font-medium text-ink">{currentColourName}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {product.colours.map((colour) => {
                      const isSelected = currentColourName === colour.name;
                      return (
                        <button
                          key={colour.name}
                          type="button"
                          onClick={() => setSelectedColour(colour.name)}
                          className={`inline-flex items-center gap-2 border px-3 py-2 text-[13px] transition-colors ${
                            isSelected
                              ? 'border-ink bg-paper text-ink'
                              : 'border-line text-ink-muted hover:border-ink/60 hover:text-ink'
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-black/15"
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
                <div className="mt-6 border-t border-line pt-6">
                  <span className="text-[13px] text-ink-muted">Available Sizes</span>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <span
                        key={size}
                        className="inline-flex min-w-[44px] items-center justify-center border border-line bg-paper px-3 py-2 text-[13px] tabular-nums text-ink"
                      >
                        {size}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {(product.composition || product.fitNote || product.careNote) && (
                <dl className="mt-8 divide-y divide-line border-y border-line text-[14px]">
                  {product.composition && (
                    <div className="grid grid-cols-3 gap-4 py-3.5">
                      <dt className="text-ink-muted">Composition</dt>
                      <dd className="col-span-2 text-ink">{product.composition}</dd>
                    </div>
                  )}
                  {product.fitNote && (
                    <div className="grid grid-cols-3 gap-4 py-3.5">
                      <dt className="text-ink-muted">Fit</dt>
                      <dd className="col-span-2 text-ink">{product.fitNote}</dd>
                    </div>
                  )}
                  {product.careNote && (
                    <div className="grid grid-cols-3 gap-4 py-3.5">
                      <dt className="text-ink-muted">Care</dt>
                      <dd className="col-span-2 text-ink">{product.careNote}</dd>
                    </div>
                  )}
                </dl>
              )}

              <p className="mt-6 text-[13px] leading-relaxed text-ink-muted">
                Brand showcase only. Visit our stores in Komarapalayam, Sankagiri, Idappadi, or Sathyamangalam to explore this style in person.
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      `/contact?subject=${encodeURIComponent(`Enquiry: ${product.name}`)}${
                        product.sku ? `&product=${encodeURIComponent(product.sku)}` : ''
                      }`
                    )
                  }
                  className="jog-btn-primary inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 px-6 text-[14px] font-medium"
                >
                  Enquire About This Style
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/stores')}
                  className="jog-btn-secondary inline-flex min-h-[48px] items-center justify-center px-6 text-[14px] font-medium"
                >
                  Find a Store
                </button>
              </div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-20 border-t border-line pt-12">
            <h2 className="type-section text-ink">More in {product.category}</h2>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
              {related.map((item) => (
                <article
                  key={item.id}
                  onClick={() => {
                    setActiveImageIndex(0);
                    setSelectedColour(null);
                    navigate(`/products/${item.slug}`);
                  }}
                  className="group cursor-pointer"
                >
                  <MediaFrame
                    src={item.images[0]}
                    alt={item.name}
                    aspectClassName="aspect-[3/4]"
                    imgClassName="group-hover:scale-105"
                  />
                  <p className="type-product mt-3 text-ink group-hover:opacity-75">
                    {item.name}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}

        {lightboxImage && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c0c0b]/94 p-4 sm:p-10 jog-fade-in"
            role="dialog"
            aria-modal="true"
            onClick={() => setLightboxImage(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="absolute top-5 right-5 inline-flex h-11 w-11 items-center justify-center border border-white/30 text-white hover:bg-white/10"
              aria-label="Close enlarged view"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightboxImage}
              alt={product.name}
              referrerPolicy="no-referrer"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] max-w-full object-contain"
            />
          </div>
        )}
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1320px] px-5 pt-28 pb-20 sm:px-8 lg:px-12 lg:pt-32">
      <Reveal>
        <div className="flex flex-col justify-between gap-6 border-b border-line pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="type-label text-ink-muted">JOG – John O&apos; Groats</p>
            <h1 className="type-page mt-2.5 text-ink">Product Catalogue</h1>
            <p className="type-body mt-4 text-ink-muted">
              Browse Casual Shirts, Cotton Trousers, and Denim. JOG garments are presented online and available in person at our four physical stores.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/collections')}
            className="jog-link-underline w-fit text-[14px] font-medium text-ink"
          >
            Back to Collections
          </button>
        </div>
      </Reveal>

      <div className="mt-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {CORE_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 whitespace-nowrap px-4 py-2 text-[14px] font-medium transition-colors ${
                  active
                    ? 'bg-ink text-canvas'
                    : 'border border-line bg-paper text-ink-muted hover:border-ink hover:text-ink'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search catalogue..."
            className="h-10 w-full border border-line bg-paper pr-3 pl-10 text-[14px] text-ink placeholder:text-ink-muted/70 focus:border-ink focus:outline-none"
          />
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="mt-10 border border-line bg-paper p-8 sm:p-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="type-label text-ink-muted">Catalogue Ready</p>
              <h2 className="type-section mt-2 text-ink">
                {selectedCategory === 'All'
                  ? 'No matching styles found.'
                  : `No published ${selectedCategory} match your search.`}
              </h2>
              <p className="type-body mt-3 max-w-xl text-ink-muted">
                Clear your search filter or manage and upload original JOG product photographs in Admin Studio.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <button
                type="button"
                onClick={() => navigate('/collections')}
                className="jog-btn-secondary inline-flex min-h-[44px] items-center px-6 text-[14px] font-medium"
              >
                Explore Categories
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="jog-btn-primary inline-flex min-h-[44px] items-center px-6 text-[14px] font-medium"
              >
                Admin Studio
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product, idx) => (
            <Reveal key={product.id} delayMs={Math.min(idx * 40, 200)}>
              <article
                onClick={() => {
                  setActiveImageIndex(0);
                  setSelectedColour(null);
                  navigate(`/products/${product.slug}`);
                }}
                className="group flex h-full cursor-pointer flex-col"
              >
                <MediaFrame
                  src={product.images[0]}
                  alt={product.name}
                  aspectClassName="aspect-[3/4]"
                  imgClassName="object-top group-hover:scale-105"
                  fallbackTitle={product.category}
                />
                <div className="mt-4 flex flex-1 flex-col">
                  <div className="flex items-center justify-between gap-2 text-[12px] text-ink-muted">
                    <span>{product.category}</span>
                    {product.sku && <span className="tabular-nums">{product.sku}</span>}
                  </div>
                  <h2 className="type-product mt-1.5 text-ink group-hover:opacity-75">
                    {product.name}
                  </h2>
                  {product.description && (
                    <p className="mt-2 line-clamp-2 text-[14px] leading-relaxed text-ink-muted">
                      {product.description}
                    </p>
                  )}
                  {(product.colours.length > 0 || product.sizes.length > 0) && (
                    <div className="mt-auto flex items-center justify-between border-t border-line pt-3.5 text-[12px] text-ink-muted">
                      <div className="flex items-center gap-1.5">
                        {product.colours.map((c) => (
                          <span
                            key={c.name}
                            title={c.name}
                            className="h-3 w-3 rounded-full border border-black/15"
                            style={{ backgroundColor: c.hex }}
                          />
                        ))}
                      </div>
                      {product.sizes.length > 0 && (
                        <span className="tabular-nums">
                          {product.sizes[0]}–{product.sizes[product.sizes.length - 1]}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      )}
    </main>
  );
}
