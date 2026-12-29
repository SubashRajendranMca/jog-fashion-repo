import { ArrowLeft } from 'lucide-react';
import { useBrand } from '../context/BrandContext';

export function PrivacyPage() {
  const { state, navigate } = useBrand();

  return (
    <main className="mx-auto max-w-3xl px-5 pt-36 pb-24 sm:px-8 lg:pt-40">
      <button
        type="button"
        onClick={() => navigate('/')}
        className="mb-8 inline-flex min-h-[44px] items-center gap-2 font-sans text-[11.5px] font-semibold tracking-[0.14em] uppercase text-ink-muted transition-colors hover:text-[#C23500]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </button>

      <p className="type-label text-ink-muted">Legal &amp; Transparency</p>
      <h1 className="type-page mt-3 text-ink">Privacy Policy</h1>
      <p className="mt-3 border-b border-line pb-7 font-sans text-[11.5px] font-semibold tracking-[0.12em] uppercase text-ink-muted">
        Last updated December 2026
      </p>

      <div className="mt-9 space-y-9 text-[15px] leading-[1.78] text-ink-muted">
        <section>
          <h2 className="font-display text-[1.45rem] text-ink">
            1. Transparent Information Collection
          </h2>
          <p className="mt-2.5">
            JOG – John O&apos; Groats does not secretly track visitors or collect personal information in the background. Information is gathered only when you voluntarily complete and submit an enquiry form.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[1.45rem] text-ink">
            2. Information You May Submit
          </h2>
          <p className="mt-2.5">
            When contacting us, you may share your name, email address, mobile number, city, enquiry type, optional product reference, and message. These details are used solely to respond to your enquiry.
          </p>
        </section>

        <section>
          <h2 className="font-display text-[1.45rem] text-ink">
            3. Storage &amp; Access
          </h2>
          <p className="mt-2.5">
            Submitted enquiries are intended strictly for authorized JOG administrators. When connected to our hosted Supabase backend, Row Level Security policies enforce access control.
          </p>
        </section>

        {state.content.contactEmail && (
          <section>
            <h2 className="font-display text-[1.45rem] text-ink">
              4. Requesting Removal
            </h2>
            <p className="mt-2.5">
              To request deletion of a submitted enquiry, write to{' '}
              <a
                href={`mailto:${state.content.contactEmail}`}
                className="font-medium text-ink underline underline-offset-4 hover:text-[#C23500]"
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
