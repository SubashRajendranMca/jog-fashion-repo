import { ArrowLeft } from 'lucide-react';
import { useBrand } from '../context/BrandContext';

export function PrivacyPage() {
  const { state, navigate } = useBrand();

  return (
    <main className="mx-auto max-w-3xl px-5 pt-28 pb-20 sm:px-8 lg:pt-32">
      <button
        type="button"
        onClick={() => navigate('/')}
        className="mb-8 inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </button>

      <h1 className="type-page text-ink">Privacy Policy</h1>
      <p className="mt-2 text-[13px] text-ink-muted">Last updated December 2026</p>

      <div className="mt-8 space-y-7 border-t border-line pt-8 text-[15px] leading-[1.75] text-ink-muted">
        <section>
          <h2 className="type-product text-ink">1. Transparent Information Collection</h2>
          <p className="mt-2.5">
            JOG – John O&apos; Groats does not secretly track visitors or collect personal information in the background. Information is gathered only when you voluntarily complete and submit an enquiry form.
          </p>
        </section>

        <section>
          <h2 className="type-product text-ink">2. Information You May Submit</h2>
          <p className="mt-2.5">
            When contacting us, you may share your name, email address, mobile number, city, enquiry type, optional product reference, and message. These details are used solely to respond to your enquiry.
          </p>
        </section>

        <section>
          <h2 className="type-product text-ink">3. Storage &amp; Access</h2>
          <p className="mt-2.5">
            Submitted enquiries are intended strictly for authorized JOG administrators. In this preview environment, records are stored locally in your browser; once connected to a hosted database, Row Level Security policies enforce access control.
          </p>
        </section>

        {state.content.contactEmail && (
          <section>
            <h2 className="type-product text-ink">4. Requesting Removal</h2>
            <p className="mt-2.5">
              To request deletion of a submitted enquiry, write to{' '}
              <a
                href={`mailto:${state.content.contactEmail}`}
                className="text-ink underline underline-offset-4"
              >
                {state.content.contactEmail}
              </a>
              .
            </p>
          </section>
        )}
      </div>
    </main>
  );
}
