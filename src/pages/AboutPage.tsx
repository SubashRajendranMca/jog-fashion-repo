import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import { MediaFrame } from '../components/MediaFrame';
import {
  ClipReveal,
  FadeUp,
  MaskReveal,
} from '../components/motion/MotionPrimitives';
import { CAMPAIGN_MEDIA, getChapterSecondaryImage } from '../lib/campaignMedia';

export function AboutPage() {
  const { state, navigate, openEnquiryModal } = useBrand();
  const { content, collections } = state;

  const visibleCollections = collections
    .filter((c) => c.visible)
    .sort((a, b) => (a.displayOrder ?? a.sortOrder) - (b.displayOrder ?? b.sortOrder));

  return (
    <main className="bg-canvas pt-[76px] text-ink">
      {/* Editorial Story Hero */}
      <section className="border-b border-line bg-paper">
        <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-14 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <FadeUp>
                <p className="type-label text-[#C23500]">
                  {content.brandName} · {content.fullName}
                </p>
              </FadeUp>
              <MaskReveal delay={0.05} className="mt-4">
                <h1 className="type-monumental text-ink">
                  Modern Menswear.
                  <br />
                  <span className="font-serif-accent">Timeless Character.</span>
                </h1>
              </MaskReveal>
              <FadeUp delay={0.1} className="mt-8 space-y-5">
                <p className="type-body max-w-[54ch] text-ink">
                  {content.philosophyBody}
                </p>
                <p className="type-body max-w-[54ch] text-ink-muted">
                  {content.philosophySecondary}
                </p>
              </FadeUp>
            </div>

            <div className="grid grid-cols-12 items-end gap-4 lg:col-span-5">
              <div className="col-span-8">
                <ClipReveal delay={0.08}>
                  <MediaFrame
                    src={CAMPAIGN_MEDIA.introSilhouette}
                    alt="JOG contemporary menswear silhouette"
                    aspectClassName="aspect-[3/4]"
                    imgClassName="jog-crop-film object-[50%_18%]"
                    loading="eager"
                    fallbackTitle={content.brandName}
                  />
                </ClipReveal>
              </div>
              <div className="col-span-4">
                <ClipReveal delay={0.16}>
                  <MediaFrame
                    src={content.philosophyImage}
                    alt="JOG tailoring and fabric craft"
                    aspectClassName="aspect-[3/4]"
                    loading="eager"
                    fallbackTitle={content.brandName}
                  />
                </ClipReveal>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three Clothing Category Chapters */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-14 lg:py-28">
        <FadeUp className="border-b border-line pb-5">
          <p className="type-label text-ink-muted">What We Focus On</p>
          <h2 className="type-page mt-2 text-ink">Three Core Categories</h2>
        </FadeUp>

        <div className="mt-16 space-y-24">
          {visibleCollections.map((col, idx) => {
            const reverse = idx % 2 === 1;
            const secondary = getChapterSecondaryImage(col.slug);
            return (
              <article
                key={col.id}
                className="grid grid-cols-1 items-center gap-10 border-b border-line pb-18 last:border-b-0 last:pb-0 lg:grid-cols-12 lg:gap-16"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => navigate(`/collections/${col.slug}`)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(`/collections/${col.slug}`);
                    }
                  }}
                  className={`group cursor-pointer lg:col-span-6 ${
                    reverse ? 'lg:order-2' : ''
                  }`}
                >
                  <ClipReveal direction={reverse ? 'left' : 'up'}>
                    <MediaFrame
                      src={secondary.src || col.coverImage}
                      alt={col.name}
                      aspectClassName="aspect-[4/3] sm:aspect-[16/11]"
                      imgClassName={`group-hover:scale-[1.035] ${secondary.focusClass}`}
                      fallbackIndex={`0${idx + 1}`}
                      fallbackTitle={col.name}
                      fallbackNote={col.headline}
                    />
                  </ClipReveal>
                </div>

                <FadeUp
                  delay={0.06}
                  className={`lg:col-span-6 ${reverse ? 'lg:order-1' : ''}`}
                >
                  <p className="type-label tabular-nums text-[#C23500]">
                    0{idx + 1} · {col.name}
                  </p>
                  <h3 className="type-section mt-3 text-ink">{col.headline}</h3>
                  <p className="type-body mt-4 max-w-[52ch] text-ink">
                    {col.shortDescription}
                  </p>
                  <p className="mt-3.5 max-w-[52ch] text-[15px] leading-[1.72] text-ink-muted">
                    {col.editorialStory}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate(`/collections/${col.slug}`)}
                    className="group jog-link-rule mt-8 min-h-[44px] font-sans text-[11.5px] font-semibold tracking-[0.14em] uppercase text-ink"
                  >
                    <span>Explore {col.name}</span>
                    <ArrowRight className="jog-arrow-right h-4 w-4 text-[#FF4D0D]" />
                  </button>
                </FadeUp>
              </article>
            );
          })}
        </div>
      </section>

      {/* Physical Retail Presence Band */}
      <section className="bg-[#141412] text-[#FBF9F4]">
        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-14 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <FadeUp className="lg:col-span-7">
              <p className="type-label text-[#FF4D0D]">Retail Presence</p>
              <h2 className="type-page mt-3 text-[#FBF9F4]">
                Experience JOG in Store.
              </h2>
              <p className="type-body mt-4 max-w-[58ch] text-[#C9BFB0]">
                Visit our four physical retail stores in Komarapalayam (Namakkal District), Sankagiri (Salem District), Edappadi (Salem District), and Sathyamangalam (Erode District).
              </p>
            </FadeUp>
            <FadeUp
              delay={0.08}
              className="flex flex-wrap gap-4 lg:col-span-5 lg:justify-end"
            >
              <button
                type="button"
                onClick={() => navigate('/stores')}
                className="group jog-btn-accent inline-flex min-h-[48px] items-center gap-2.5 px-7 font-sans text-[11.5px] font-semibold tracking-[0.14em] uppercase"
              >
                <span>View Our Stores</span>
                <ArrowRight className="jog-arrow-right h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => openEnquiryModal({ enquiryType: 'General Enquiry' })}
                className="group jog-btn-light-outline inline-flex min-h-[48px] items-center gap-2 px-7 font-sans text-[11.5px] font-semibold tracking-[0.14em] uppercase"
              >
                <span>Enquire</span>
                <ArrowUpRight className="jog-arrow h-4 w-4" />
              </button>
            </FadeUp>
          </div>
        </div>
      </section>
    </main>
  );
}
