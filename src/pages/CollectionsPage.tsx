import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import { MediaFrame } from '../components/MediaFrame';
import { Reveal } from '../components/Reveal';

interface CollectionsPageProps {
  slug?: string;
}

export function CollectionsPage({ slug }: CollectionsPageProps) {
  const { state, navigate } = useBrand();
  const visibleCollections = state.collections
    .filter((c) => c.visible)
    .sort((a, b) => (a.displayOrder ?? a.sortOrder) - (b.displayOrder ?? b.sortOrder));

  if (slug) {
    const collection = visibleCollections.find((c) => c.slug === slug);
    if (!collection) {
      return (
        <main className="mx-auto max-w-[1320px] px-5 pt-32 pb-24 sm:px-8 lg:px-12">
          <h1 className="type-page text-ink">Collection not found</h1>
          <button
            type="button"
            onClick={() => navigate('/collections')}
            className="jog-btn-secondary mt-8 inline-flex items-center gap-2 px-6 py-3 text-[14px] font-medium"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Collections
          </button>
        </main>
      );
    }

    const relatedProducts = state.products
      .filter(
        (p) =>
          p.published &&
          p.visibilityStatus !== 'hidden' &&
          (p.collectionIds.includes(collection.id) ||
            p.category.toLowerCase() === collection.name.toLowerCase())
      )
      .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));

    return (
      <main className="pt-[72px]">
        <section className="border-b border-line bg-surface">
          <div className="mx-auto max-w-[1320px] px-5 py-14 sm:px-8 sm:py-16 lg:px-12">
            <button
              type="button"
              onClick={() => navigate('/collections')}
              className="mb-6 inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-muted transition-colors hover:text-ink"
            >
              <ArrowLeft className="h-4 w-4" />
              All Collections
            </button>

            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-6">
                <p className="type-label text-ink-muted">{collection.name}</p>
                <h1 className="type-page mt-3 text-ink">
                  {collection.headline}
                </h1>
                <p className="type-body mt-5 max-w-[54ch] text-ink-muted">
                  {collection.shortDescription}
                </p>
                <p className="mt-4 max-w-[54ch] text-[15px] leading-[1.72] text-ink-muted">
                  {collection.editorialStory}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      `/contact?subject=${encodeURIComponent(`Enquiry: ${collection.name}`)}`
                    )
                  }
                  className="jog-btn-primary mt-8 inline-flex min-h-[46px] items-center gap-2 px-7 text-[14px] font-medium"
                >
                  Enquire About {collection.name}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="lg:col-span-6">
                <MediaFrame
                  src={collection.coverImage}
                  alt={collection.name}
                  aspectClassName="aspect-[16/10]"
                  imgClassName={collection.slug === 'cotton-trousers' ? 'object-center' : 'object-top'}
                  fallbackTitle={collection.name}
                  fallbackNote={collection.headline}
                  darkSurface
                  loading="eager"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
            <h2 className="type-section text-ink">{collection.name} Catalogue</h2>
            <button
              type="button"
              onClick={() => navigate('/catalogue')}
              className="jog-link-underline text-[14px] font-medium text-ink"
            >
              View Full Catalogue
            </button>
          </div>

          {relatedProducts.length === 0 ? (
            <div className="mt-8 flex flex-col justify-between gap-5 border border-line bg-paper p-8 sm:flex-row sm:items-center">
              <p className="max-w-xl text-[15px] leading-relaxed text-ink-muted">
                No {collection.name.toLowerCase()} products are currently published. Add or publish styles via Admin Studio.
              </p>
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="jog-btn-secondary shrink-0 px-6 py-2.5 text-[14px] font-medium"
              >
                Open Admin Studio
              </button>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.map((product) => (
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
                    fallbackTitle={collection.name}
                  />
                  <div className="mt-4 flex items-baseline justify-between border-t border-line pt-3">
                    <h3 className="type-product text-ink group-hover:opacity-75">
                      {product.name}
                    </h3>
                    <ArrowUpRight className="h-4 w-4 text-ink-muted" />
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1320px] px-5 pt-28 pb-20 sm:px-8 lg:px-12 lg:pt-32">
      <Reveal>
        <div className="max-w-2xl border-b border-line pb-8">
          <p className="type-label text-ink-muted">JOG – John O&apos; Groats</p>
          <h1 className="type-page mt-2.5 text-ink">Collections</h1>
          <p className="type-body mt-4 text-ink-muted">
            Three focused men&apos;s clothing categories designed for everyday wear, comfort, and versatile styling.
          </p>
        </div>
      </Reveal>

      <div className="mt-12 space-y-16">
        {visibleCollections.map((collection, idx) => {
          const reverse = idx % 2 === 1;

          return (
            <Reveal key={collection.id} delayMs={idx * 45}>
              <article className="grid grid-cols-1 items-center gap-8 border-b border-line pb-14 last:border-b-0 last:pb-0 lg:grid-cols-12 lg:gap-12">
                <div
                  onClick={() => navigate(`/collections/${collection.slug}`)}
                  className={`group cursor-pointer lg:col-span-6 ${reverse ? 'lg:order-2' : ''}`}
                >
                  <MediaFrame
                    src={collection.coverImage}
                    alt={collection.name}
                    aspectClassName="aspect-[16/10] w-full"
                    imgClassName={`group-hover:scale-105 ${idx === 1 ? 'object-center' : 'object-top'}`}
                    fallbackIndex={`0${idx + 1}`}
                    fallbackTitle={collection.name}
                    fallbackNote={collection.headline}
                    darkSurface={idx === 1}
                  />
                </div>

                <div className={`lg:col-span-6 ${reverse ? 'lg:order-1' : ''}`}>
                  <p className="type-label tabular-nums text-ink-muted">
                    0{idx + 1} – {collection.name}
                  </p>
                  <h2 className="type-section mt-2.5 text-ink">
                    {collection.headline}
                  </h2>
                  <p className="type-body mt-4 max-w-[56ch] text-ink-muted">
                    {collection.shortDescription}
                  </p>
                  <p className="mt-3 max-w-[56ch] text-[15px] leading-[1.7] text-ink-muted/90">
                    {collection.editorialStory}
                  </p>

                  <div className="mt-7">
                    <button
                      type="button"
                      onClick={() => navigate(`/collections/${collection.slug}`)}
                      className="jog-btn-primary inline-flex min-h-[44px] items-center gap-2 px-6 text-[14px] font-medium"
                    >
                      Explore Collection
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
    </main>
  );
}
