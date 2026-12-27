import { ArrowUpRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import { MediaFrame } from '../components/MediaFrame';
import { Reveal } from '../components/Reveal';

export function StoresPage() {
  const { state, navigate } = useBrand();
  const { stores } = state;

  return (
    <main className="mx-auto max-w-[1320px] px-5 pt-28 pb-20 sm:px-8 lg:px-12 lg:pt-32">
      <Reveal>
        <div className="max-w-2xl border-b border-line pb-8">
          <p className="type-label text-ink-muted">Physical Retail Presence</p>
          <h1 className="type-page mt-2.5 text-ink">Our Stores</h1>
          <p className="type-body mt-4 text-ink-muted">
            Visit JOG – John O&apos; Groats across our four physical stores in Namakkal, Salem, and Erode districts, Tamil Nadu.
          </p>
        </div>
      </Reveal>

      <div className="mt-12 space-y-12">
        {stores.map((store, idx) => (
          <Reveal key={store.id} delayMs={idx * 45}>
            <article className="border-b border-line pb-12 last:border-b-0 last:pb-0">
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
                <div className="lg:col-span-5">
                  <MediaFrame
                    src={store.images[0]}
                    alt={`${store.name} — ${store.landmark}`}
                    aspectClassName="aspect-[16/10] w-full"
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    fallbackIndex={`STORE ${store.code}`}
                    fallbackTitle={store.name}
                    fallbackNote={store.landmark}
                    darkSurface={idx % 2 === 1}
                  />
                </div>

                <div className="lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-ink-muted">
                    <span className="tabular-nums tracking-[0.08em]">STORE {store.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{store.district}</span>
                    <span aria-hidden="true">·</span>
                    <span>{store.state}</span>
                  </div>

                  <h2 className="type-section mt-2.5 text-ink">{store.name}</h2>

                  <p className="mt-2 text-[14px] font-medium text-peat">
                    {store.landmark}
                  </p>

                  {store.description && (
                    <p className="type-body mt-3.5 max-w-[58ch] text-ink-muted">
                      {store.description}
                    </p>
                  )}

                  <dl className="mt-6 space-y-3 border-t border-line pt-5 text-[15px]">
                    <div className="flex items-start gap-3">
                      <MapPin className="mt-1 h-4 w-4 shrink-0 text-ink-muted" />
                      <dd className="text-ink">{store.address}</dd>
                    </div>

                    {store.phone && (
                      <div className="flex items-start gap-3">
                        <Phone className="mt-1 h-4 w-4 shrink-0 text-ink-muted" />
                        <dd className="tabular-nums text-ink">
                          <a href={`tel:${store.phone.replace(/\s+/g, '')}`} className="hover:underline">
                            {store.phone}
                          </a>
                        </dd>
                      </div>
                    )}

                    {store.email && (
                      <div className="flex items-start gap-3">
                        <Mail className="mt-1 h-4 w-4 shrink-0 text-ink-muted" />
                        <dd className="text-ink">
                          <a href={`mailto:${store.email}`} className="underline underline-offset-4">
                            {store.email}
                          </a>
                        </dd>
                      </div>
                    )}

                    {store.openingHours && store.openingHours.length > 0 && (
                      <div className="flex items-start gap-3">
                        <Clock className="mt-1 h-4 w-4 shrink-0 text-ink-muted" />
                        <div className="w-full max-w-xs space-y-1 text-[14px]">
                          {store.openingHours.map((slot) => (
                            <div key={slot.days} className="flex justify-between gap-4">
                              <span className="text-ink-muted">{slot.days}</span>
                              <span className="tabular-nums text-ink">{slot.hours}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </dl>

                  <div className="mt-7 flex flex-wrap gap-3">
                    <a
                      href={store.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="jog-btn-primary inline-flex min-h-[44px] items-center gap-2 px-6 text-[14px] font-medium"
                    >
                      Directions
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/contact?subject=${encodeURIComponent(`Store Enquiry — ${store.name}`)}`
                        )
                      }
                      className="jog-btn-secondary inline-flex min-h-[44px] items-center px-6 text-[14px] font-medium"
                    >
                      Enquire
                    </button>
                  </div>
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </main>
  );
}
