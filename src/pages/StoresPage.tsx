import { ArrowUpRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import { MediaFrame } from '../components/MediaFrame';
import {
  ClipReveal,
  FadeUp,
  MaskReveal,
} from '../components/motion/MotionPrimitives';

export function StoresPage() {
  const { state, openEnquiryModal } = useBrand();
  const { stores } = state;

  return (
    <main className="bg-canvas pt-[58px] text-ink">
      {/* Masthead */}
      <section className="border-b border-line bg-canvas">
        <div className="mx-auto max-w-[1280px] px-4 pt-8 pb-8 sm:px-6 lg:px-10 lg:pt-10 lg:pb-10">
          <FadeUp>
            <p className="type-label text-ink-muted">Physical Retail Presence</p>
          </FadeUp>
          <MaskReveal delay={0.04} className="mt-2">
            <h1 className="type-monumental text-ink">Our Stores</h1>
          </MaskReveal>
          <FadeUp delay={0.08}>
            <p className="type-body mt-2.5 max-w-[56ch] text-ink-muted">
              Visit JOG – John O&apos; Groats across our four physical showrooms in Namakkal, Salem, and Erode districts, Tamil Nadu.
            </p>
          </FadeUp>
        </div>
      </section>

      {/* Store Showcases */}
      <div>
        {stores.map((store, idx) => {
          const isPaper = idx % 2 === 0;
          const reverse = idx % 2 === 1;

          return (
            <section
              key={store.id}
              className={`border-b border-line ${isPaper ? 'bg-paper' : 'bg-canvas'} text-ink`}
            >
              <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
                <article className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
                  <div className={`lg:col-span-6 ${reverse ? 'lg:order-2' : ''}`}>
                    <ClipReveal direction={reverse ? 'left' : 'up'}>
                      <MediaFrame
                        src={store.images[0]}
                        alt={`${store.name} — ${store.landmark}`}
                        aspectClassName="aspect-[16/10]"
                        loading={idx === 0 ? 'eager' : 'lazy'}
                        fallbackIndex={`STORE ${store.code}`}
                        fallbackTitle={store.name}
                        fallbackNote={store.landmark}
                      />
                    </ClipReveal>
                  </div>

                  <FadeUp
                    delay={0.06}
                    className={`lg:col-span-6 ${reverse ? 'lg:order-1' : ''}`}
                  >
                    <div className="flex flex-wrap items-center gap-2 font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase text-[#C23500]">
                      <span className="tabular-nums">Store {store.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>{store.district}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-ink-muted">{store.state}</span>
                    </div>

                    <h2 className="type-page mt-2 text-ink">{store.name}</h2>

                    <p className="mt-2 font-display text-[1.08rem] italic text-ink/85">
                      {store.landmark}
                    </p>

                    {store.description && (
                      <p className="type-body mt-3 max-w-[54ch] text-ink-muted">
                        {store.description}
                      </p>
                    )}

                    <dl className="mt-5 space-y-2.5 border-t border-line pt-4 text-[13.5px]">
                      <div className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF4D0D]" />
                        <dd className="text-ink">{store.address}</dd>
                      </div>

                      {store.phone && (
                        <div className="flex items-start gap-2.5">
                          <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF4D0D]" />
                          <dd className="tabular-nums text-ink">
                            <a
                              href={`tel:${store.phone.replace(/\s+/g, '')}`}
                              className="underline underline-offset-4 hover:text-[#C23500]"
                            >
                              {store.phone}
                            </a>
                          </dd>
                        </div>
                      )}

                      {store.email && (
                        <div className="flex items-start gap-2.5">
                          <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF4D0D]" />
                          <dd className="text-ink">
                            <a
                              href={`mailto:${store.email}`}
                              className="underline underline-offset-4 hover:text-[#C23500]"
                            >
                              {store.email}
                            </a>
                          </dd>
                        </div>
                      )}

                      {store.openingHours && store.openingHours.length > 0 && (
                        <div className="flex items-start gap-2.5">
                          <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF4D0D]" />
                          <div className="w-full max-w-xs space-y-1 text-[12.5px]">
                            {store.openingHours.map((slot) => (
                              <div key={slot.days} className="flex justify-between gap-4">
                                <span className="text-ink-muted">{slot.days}</span>
                                <span className="font-medium tabular-nums text-ink">
                                  {slot.hours}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </dl>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <a
                        href={store.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group jog-btn-primary inline-flex min-h-[40px] items-center gap-1.5 px-5 font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase"
                      >
                        <span>Directions</span>
                        <ArrowUpRight className="jog-arrow h-3.5 w-3.5 text-[#FF4D0D] group-hover:text-[#FBF9F4]" />
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          openEnquiryModal({
                            enquiryType: 'Store Visit',
                            subject: `Store Enquiry — ${store.name}`,
                          })
                        }
                        className="jog-btn-secondary inline-flex min-h-[40px] items-center px-5 font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase"
                      >
                        Enquire
                      </button>
                    </div>
                  </FadeUp>
                </article>
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
