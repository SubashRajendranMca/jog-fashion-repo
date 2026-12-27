import { ArrowRight } from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import { MediaFrame } from '../components/MediaFrame';
import { Reveal } from '../components/Reveal';

export function AboutPage() {
  const { state, navigate } = useBrand();
  const { content, collections } = state;

  const visibleCollections = collections
    .filter((c) => c.visible)
    .sort((a, b) => (a.displayOrder ?? a.sortOrder) - (b.displayOrder ?? b.sortOrder));

  return (
    <main className="pt-[72px]">
      {/* Intro Band */}
      <section className="border-b border-line bg-canvas">
        <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
          <Reveal>
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-6">
                <p className="type-label text-ink-muted">
                  About {content.brandName} – {content.fullName}
                </p>
                <h1 className="type-page mt-3 text-balance text-ink">
                  Designed for Everyday Confidence.
                </h1>
                <div className="mt-6 space-y-4">
                  <p className="type-body text-ink">
                    {content.philosophyBody}
                  </p>
                  <p className="type-body text-ink-muted">
                    {content.philosophySecondary}
                  </p>
                </div>
              </div>
              <div className="lg:col-span-6">
                <MediaFrame
                  src={content.philosophyImage}
                  alt="JOG tailoring and fabric craft"
                  aspectClassName="aspect-[4/3]"
                  loading="eager"
                  fallbackTitle={content.brandName}
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Three Product Category Chapters */}
      <section className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
        <Reveal>
          <div className="border-b border-line pb-7">
            <p className="type-label text-ink-muted">What We Focus On</p>
            <h2 className="type-section mt-2 text-ink">
              Our Three Clothing Categories
            </h2>
          </div>
        </Reveal>

        <div className="mt-12 space-y-14">
          {visibleCollections.map((col, idx) => {
            const reverse = idx % 2 === 1;
            return (
              <Reveal key={col.id} delayMs={idx * 45}>
                <div className="grid grid-cols-1 items-center gap-8 border-b border-line pb-14 last:border-b-0 last:pb-0 lg:grid-cols-12 lg:gap-12">
                  <div className={`lg:col-span-5 ${reverse ? 'lg:order-2' : ''}`}>
                    <MediaFrame
                      src={col.coverImage}
                      alt={col.name}
                      aspectClassName="aspect-[16/10]"
                      imgClassName={idx === 1 ? 'object-center' : 'object-top'}
                      fallbackIndex={`0${idx + 1}`}
                      fallbackTitle={col.name}
                      fallbackNote={col.headline}
                      darkSurface={idx === 1}
                    />
                  </div>
                  <div className={`lg:col-span-7 ${reverse ? 'lg:order-1' : ''}`}>
                    <p className="type-label tabular-nums text-ink-muted">
                      0{idx + 1} · {col.name}
                    </p>
                    <h3 className="type-section mt-2 text-ink">
                      {col.headline}
                    </h3>
                    <p className="type-body mt-4 max-w-[60ch] text-ink-muted">
                      {col.shortDescription}
                    </p>
                    <p className="mt-3 max-w-[60ch] text-[15px] leading-[1.72] text-ink-muted">
                      {col.editorialStory}
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate(`/collections/${col.slug}`)}
                      className="jog-link-underline mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-ink"
                    >
                      Explore {col.name}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Physical Retail Presence Band */}
      <section className="border-t border-line bg-surface">
        <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
          <Reveal>
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="type-label text-ink-muted">Retail Presence</p>
                <h2 className="type-section mt-2 text-ink">
                  Experience JOG in Store.
                </h2>
                <p className="type-body mt-4 max-w-[58ch] text-ink-muted">
                  Visit our four physical retail stores in Komarapalayam (Namakkal District), Sankagiri (Salem District), Idappadi (Salem District), and Sathyamangalam (Erode District).
                </p>
              </div>
              <div className="flex flex-wrap gap-4 lg:col-span-5 lg:justify-end">
                <button
                  type="button"
                  onClick={() => navigate('/stores')}
                  className="jog-btn-primary inline-flex min-h-[46px] items-center gap-2 px-7 text-[14px] font-medium"
                >
                  View Our Stores
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="jog-btn-secondary inline-flex min-h-[46px] items-center px-7 text-[14px] font-medium"
                >
                  Contact Us
                </button>
              </div>
            </div>
            <div className="mt-12 flex justify-end border-t border-line/70 pt-5">
              <button
                type="button"
                onClick={() => navigate('/admin/login')}
                className="text-[12px] tracking-[0.04em] text-ink-muted/80 underline-offset-4 transition-colors hover:text-ink hover:underline"
              >
                Admin Dashboard
              </button>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
