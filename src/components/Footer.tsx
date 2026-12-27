import { useBrand } from '../context/BrandContext';
import { BrandLogo } from './BrandLogo';
import { InstagramLink } from './InstagramLink';

export function Footer() {
  const { state, navigate } = useBrand();
  const { content, collections, stores } = state;
  const visibleCollections = collections.filter((c) => c.visible);

  return (
    <footer className="jog-footer border-t border-line">
      <div className="mx-auto max-w-[1320px] px-5 pt-16 pb-10 sm:px-8 lg:px-12 lg:pt-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Brand introduction */}
          <div className="lg:col-span-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center transition-opacity hover:opacity-80"
              aria-label="JOG – John O' Groats Home"
            >
              <BrandLogo variant="light" size="lg" />
            </button>
            <p className="mt-2.5 text-[12px] tracking-[0.14em] opacity-65">
              {content.fullName}
            </p>
            <p className="mt-5 max-w-xs text-[14px] leading-relaxed opacity-75">
              Men&apos;s clothing focused on Casual Shirts, Cotton Trousers, and Denim, presented through our physical retail stores in Tamil Nadu.
            </p>
            <div className="mt-6">
              <InstagramLink variant="light" showUsername />
            </div>
          </div>

          {/* Collections */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-[12px] font-medium tracking-[0.12em] opacity-55">
              Collections
            </h3>
            <ul className="mt-4 space-y-2.5 text-[14px] opacity-85">
              {visibleCollections.map((col) => (
                <li key={col.id}>
                  <button
                    type="button"
                    onClick={() => navigate(`/collections/${col.slug}`)}
                    className="transition-opacity hover:opacity-100"
                  >
                    {col.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Website Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-[12px] font-medium tracking-[0.12em] opacity-55">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-[14px] opacity-85">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/catalogue')}
                  className="transition-opacity hover:opacity-100"
                >
                  Catalogue
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/about')}
                  className="transition-opacity hover:opacity-100"
                >
                  About
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/stores')}
                  className="transition-opacity hover:opacity-100"
                >
                  Stores
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="transition-opacity hover:opacity-100"
                >
                  Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/privacy')}
                  className="transition-opacity hover:opacity-100"
                >
                  Privacy Policy
                </button>
              </li>
            </ul>
          </div>

          {/* Four Store Locations */}
          <div className="lg:col-span-4">
            <h3 className="font-sans text-[12px] font-medium tracking-[0.12em] opacity-55">
              Our Stores
            </h3>
            <ul className="mt-4 grid grid-cols-1 gap-3.5 text-[13px] leading-relaxed opacity-85 sm:grid-cols-2 lg:grid-cols-1">
              {stores.map((store) => (
                <li key={store.id}>
                  <button
                    type="button"
                    onClick={() => navigate('/stores')}
                    className="text-left transition-opacity hover:opacity-100"
                  >
                    <span className="tabular-nums opacity-55">{store.code}</span>
                    <span className="mx-2 opacity-35">·</span>
                    <span className="font-medium">{store.name}</span>
                    <span className="block text-[12px] opacity-65">
                      {store.landmark}, {store.locality}, {store.district}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {(content.contactPhone || content.contactEmail) && (
              <div className="mt-5 space-y-1.5 border-t border-white/15 pt-4 text-[13px] opacity-80">
                {content.contactPhone && <p className="tabular-nums">{content.contactPhone}</p>}
                {content.contactEmail && (
                  <p>
                    <a
                      href={`mailto:${content.contactEmail}`}
                      className="underline underline-offset-4 hover:opacity-100"
                    >
                      {content.contactEmail}
                    </a>
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/15 pt-6 text-[12px] opacity-65 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} JOG – John O&apos; Groats. Brand showcase website.
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => navigate('/privacy')}
              className="transition-opacity hover:opacity-100"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="transition-opacity hover:opacity-100"
            >
              Admin Studio
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
