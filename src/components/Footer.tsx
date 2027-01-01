import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import { InstagramLink } from './InstagramLink';
import { EDITORIAL_EASE } from './motion/MotionPrimitives';

export function Footer() {
  const { state, navigate, openEnquiryModal } = useBrand();
  const { content, collections, stores } = state;
  const prefersReduced = useReducedMotion();
  const visibleCollections = collections.filter((c) => c.visible);

  return (
    <footer className="jog-footer relative overflow-hidden bg-[#141412] text-[#FBF9F4]">
      <div className="mx-auto max-w-[1280px] px-4 pt-12 pb-7 sm:px-6 lg:px-10 lg:pt-16">
        {/* Top Brand & Action Band */}
        <div className="grid grid-cols-1 gap-8 border-b border-[#FBF9F4]/14 pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="type-label text-[#FF4D0D]">
              {content.brandName} · {content.fullName}
            </p>
            <h2 className="mt-2.5 max-w-[18ch] font-display text-[clamp(1.6rem,2.6vw,2.35rem)] leading-[1.06] font-normal text-[#FBF9F4]">
              Experience the collection in store across Tamil Nadu.
            </h2>
            <p className="mt-3 max-w-[46ch] text-[13.5px] leading-relaxed text-[#C9BFB0]">
              Men&apos;s clothing focused on Casual Shirts, Cotton Trousers, and Denim, presented through our four physical retail stores.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end">
            <button
              type="button"
              onClick={() => openEnquiryModal({ enquiryType: 'General Enquiry' })}
              className="group jog-btn-accent inline-flex min-h-[40px] items-center gap-2 px-5 font-sans text-[10.5px] font-semibold tracking-[0.13em] uppercase"
            >
              <span>Enquire Now</span>
              <ArrowUpRight className="jog-arrow h-3.5 w-3.5" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={() => navigate('/stores')}
              className="jog-btn-light-outline inline-flex min-h-[40px] items-center gap-2 px-5 font-sans text-[10.5px] font-semibold tracking-[0.13em] uppercase"
            >
              <span>Find a Store</span>
            </button>
          </div>
        </div>

        {/* Navigation & Stores Grid */}
        <div className="grid grid-cols-1 gap-10 py-10 lg:grid-cols-12">
          <div className="grid grid-cols-2 gap-6 lg:col-span-5">
            <div>
              <h3 className="type-label text-[#8B867D]">Collections</h3>
              <ul className="mt-3.5 space-y-2 text-[13.5px] text-[#FBF9F4]/86">
                {visibleCollections.map((col) => (
                  <li key={col.id}>
                    <button
                      type="button"
                      onClick={() => navigate(`/collections/${col.slug}`)}
                      className="jog-link-underline transition-colors hover:text-[#FF4D0D]"
                    >
                      {col.name}
                    </button>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/catalogue')}
                    className="jog-link-underline transition-colors hover:text-[#FF4D0D]"
                  >
                    Catalogue
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="type-label text-[#8B867D]">Brand</h3>
              <ul className="mt-3.5 space-y-2 text-[13.5px] text-[#FBF9F4]/86">
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/')}
                    className="jog-link-underline transition-colors hover:text-[#FF4D0D]"
                  >
                    Home
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/about')}
                    className="jog-link-underline transition-colors hover:text-[#FF4D0D]"
                  >
                    About
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/stores')}
                    className="jog-link-underline transition-colors hover:text-[#FF4D0D]"
                  >
                    Stores
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/contact')}
                    className="jog-link-underline transition-colors hover:text-[#FF4D0D]"
                  >
                    Contact
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/account')}
                    className="jog-link-underline transition-colors hover:text-[#FF4D0D]"
                  >
                    Account
                  </button>
                </li>
              </ul>
            </div>

            <div className="col-span-2 pt-3">
              <InstagramLink variant="light" showUsername />
              {(content.contactPhone || content.contactEmail) && (
                <div className="mt-5 flex flex-wrap gap-6 text-[14px] text-[#C9BFB0]">
                  {content.contactPhone && (
                    <a
                      href={`tel:${content.contactPhone.replace(/\s+/g, '')}`}
                      className="tabular-nums hover:text-[#FF4D0D]"
                    >
                      {content.contactPhone}
                    </a>
                  )}
                  {content.contactEmail && (
                    <a
                      href={`mailto:${content.contactEmail}`}
                      className="underline underline-offset-4 hover:text-[#FF4D0D]"
                    >
                      {content.contactEmail}
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <h3 className="type-label text-[#8B867D]">Physical Stores</h3>
            <ul className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {stores.map((store) => (
                <li
                  key={store.id}
                  className="border-t border-[#FBF9F4]/14 pt-4"
                >
                  <button
                    type="button"
                    onClick={() => navigate('/stores')}
                    className="group block w-full text-left"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-[1.05rem] text-[#FBF9F4] transition-colors group-hover:text-[#FF4D0D]">
                        {store.name}
                      </span>
                      <ArrowUpRight className="jog-arrow h-3.5 w-3.5 shrink-0 text-[#FF4D0D]" />
                    </div>
                    <p className="mt-1 text-[12px] leading-relaxed text-[#8B867D]">
                      {store.landmark}, {store.locality}, {store.district}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Editorial Bodoni Moda Wordmark Reveal */}
        <div className="overflow-hidden border-t border-[#FBF9F4]/14 pt-6 pb-4">
          <motion.div
            initial={prefersReduced ? false : { y: 36, opacity: 0.2 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.8, ease: EDITORIAL_EASE }}
            aria-hidden="true"
            className="flex select-none items-baseline justify-between gap-4"
          >
            <span className="font-display text-[clamp(3rem,9.5vw,7.5rem)] leading-[0.82] font-medium tracking-[0.02em] text-[#FBF9F4]">
              JOG
            </span>
            <span className="hidden font-display text-[clamp(1rem,2vw,1.75rem)] italic text-[#FBF9F4]/40 sm:inline">
              John O&apos; Groats
            </span>
          </motion.div>
        </div>

        {/* Legal & Discreet Admin Link */}
        <div className="flex flex-col gap-3 border-t border-[#FBF9F4]/14 pt-4 text-[12px] text-[#8B867D] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} JOG – John O&apos; Groats. Tamil Nadu, India.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => navigate('/privacy')}
              className="transition-colors hover:text-[#FBF9F4]"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="transition-colors hover:text-[#FF4D0D]"
            >
              Admin Studio
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
