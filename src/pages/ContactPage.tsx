import { useState, type FormEvent } from 'react';
import { ArrowRight, Check, Loader2, Mail, MapPin, Phone } from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import type { EnquiryType } from '../types/brand';
import { InstagramLink } from '../components/InstagramLink';
import { FadeUp, MaskReveal } from '../components/motion/MotionPrimitives';

const ENQUIRY_TYPES: EnquiryType[] = [
  'General Enquiry',
  'Casual Shirts',
  'Cotton Trousers',
  'Denim',
  'Store Visit',
  'Press & Editorial',
  'Business & Wholesale',
];

export function ContactPage() {
  const { state, route, navigate, submitEnquiry, supabaseConnected } = useBrand();
  const { content, stores } = state;

  const initialProduct = route.query.get('product') ?? '';
  const initialSubject = route.query.get('subject') ?? '';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [city, setCity] = useState('');
  const [enquiryType, setEnquiryType] = useState<EnquiryType>('General Enquiry');
  const [subject, setSubject] = useState(initialSubject);
  const [message, setMessage] = useState('');
  const [productRef, setProductRef] = useState(initialProduct);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedMobile = mobile.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();
    const trimmedName = name.trim();
    const trimmedSubject = subject.trim();

    if (!trimmedMobile || !trimmedMessage) {
      setError('Please enter your mobile number and query message.');
      return;
    }

    const mobileDigits = trimmedMobile.replace(/\D/g, '');
    if (mobileDigits.length < 7 || mobileDigits.length > 15) {
      setError('Please enter a valid mobile number.');
      return;
    }

    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address or leave it blank.');
      return;
    }

    if (!consentAccepted) {
      setError('Please accept the privacy consent statement before submitting your enquiry.');
      return;
    }

    setSubmitting(true);
    try {
      const saved = await submitEnquiry({
        name: trimmedName || 'Customer',
        email: trimmedEmail || undefined,
        mobile: trimmedMobile,
        city: city.trim(),
        enquiryType,
        subject: trimmedSubject || enquiryType || 'Customer Enquiry',
        message: trimmedMessage,
        productRef: productRef.trim() || undefined,
        consentAccepted: true,
      });

      setSubmittedRef(saved.reference ?? saved.id);
      setName('');
      setEmail('');
      setMobile('');
      setCity('');
      setSubject('');
      setMessage('');
      setProductRef('');
      setConsentAccepted(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your enquiry right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="bg-canvas pt-[58px] text-ink">
      <div className="mx-auto max-w-[1280px] px-4 pt-8 pb-14 sm:px-6 lg:px-10 lg:pt-10">
        <div className="border-b border-line pb-6">
          <FadeUp>
            <p className="type-label text-ink-muted">Contact &amp; Enquiries</p>
          </FadeUp>
          <MaskReveal delay={0.04} className="mt-2">
            <h1 className="type-monumental text-ink">Get in Touch</h1>
          </MaskReveal>
          <FadeUp delay={0.08}>
            <p className="type-body mt-2.5 max-w-[56ch] text-ink-muted">
              Reach out regarding Casual Shirts, Cotton Trousers, Denim, or visiting our four physical stores across Tamil Nadu.
            </p>
          </FadeUp>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Deep Black Store Directory Rail */}
          <FadeUp className="space-y-6 bg-[#141412] p-6 text-[#FBF9F4] sm:p-7 lg:col-span-4">
            <div>
              <p className="type-label text-[#FF4D0D]">Physical Retail</p>
              <h2 className="type-section mt-1.5 text-[#FBF9F4]">Our Stores</h2>
              <ul className="mt-4 space-y-4 divide-y divide-[#FBF9F4]/12 text-[13px]">
                {stores.map((store) => (
                  <li key={store.id} className="flex items-start gap-3 pt-4 first:pt-0">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4D0D]" />
                    <div>
                      <p className="font-display text-[1.12rem] text-[#FBF9F4]">
                        {store.name}
                      </p>
                      <p className="mt-0.5 text-[13px] leading-relaxed text-[#C9BFB0]">
                        {store.address}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              {(content.contactPhone || content.contactEmail) && (
                <dl className="mt-7 space-y-3 border-t border-[#FBF9F4]/15 pt-5 text-[13.5px]">
                  {content.contactPhone && (
                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-[#FF4D0D]" />
                      <dd className="tabular-nums text-[#FBF9F4]">
                        {content.contactPhone}
                      </dd>
                    </div>
                  )}
                  {content.contactEmail && (
                    <div className="flex items-center gap-3">
                      <Mail className="h-4 w-4 text-[#FF4D0D]" />
                      <dd>
                        <a
                          href={`mailto:${content.contactEmail}`}
                          className="text-[#FBF9F4] underline underline-offset-4 hover:text-[#FF4D0D]"
                        >
                          {content.contactEmail}
                        </a>
                      </dd>
                    </div>
                  )}
                </dl>
              )}
            </div>

            <div className="border-t border-[#FBF9F4]/15 pt-6">
              <p className="type-label text-[#FF4D0D]">Social</p>
              <p className="mt-2 mb-4 text-[13px] text-[#C9BFB0]">
                Follow the official JOG – John O&apos; Groats page.
              </p>
              <InstagramLink variant="light" showUsername />
            </div>

            <div className="border-t border-[#FBF9F4]/15 pt-6">
              <p className="text-[12.5px] leading-relaxed text-[#8B867D]">
                Details submitted here are used solely to respond to your enquiry.{' '}
                <button
                  type="button"
                  onClick={() => navigate('/privacy')}
                  className="text-[#FBF9F4] underline underline-offset-4 hover:text-[#FF4D0D]"
                >
                  Privacy Policy
                </button>
              </p>
            </div>
          </FadeUp>

          {/* Enquiry Form */}
          <FadeUp delay={0.06} className="lg:col-span-8">
            {submittedRef ? (
              <div className="border border-line bg-paper p-6 sm:p-8">
                <div className="inline-flex h-10 w-10 items-center justify-center bg-[#141412] text-[#FF4D0D]">
                  <Check className="h-4 w-4" />
                </div>
                <h2 className="type-page mt-5 text-ink">
                  Thank you for contacting JOG.
                </h2>
                <p className="type-body mt-2.5 max-w-lg text-ink-muted">
                  Your enquiry has been recorded under reference{' '}
                  <span className="font-mono font-semibold tabular-nums text-ink">
                    {submittedRef}
                  </span>{' '}
                  {supabaseConnected
                    ? 'and submitted to our store team.'
                    : 'in local preview storage (connect Supabase to enable live sync).'}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setSubmittedRef(null)}
                    className="jog-btn-primary inline-flex min-h-[40px] items-center px-5 font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase"
                  >
                    Send Another Enquiry
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/collections')}
                    className="jog-btn-secondary inline-flex min-h-[40px] items-center px-5 font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase"
                  >
                    Explore Collections
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="border border-line bg-paper p-6 sm:p-8"
                noValidate
              >
                {error && (
                  <div
                    className="mb-7 border border-[#C23500]/40 bg-[#FF4D0D]/8 px-4 py-3 text-[13.5px] font-medium text-[#9A2804]"
                    role="alert"
                  >
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="enq-mobile" className="type-label text-ink-muted">
                      Mobile Number <span className="text-[#C23500]">*</span>
                    </label>
                    <input
                      id="enq-mobile"
                      type="tel"
                      required
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="mt-1.5 h-9 w-full border-b border-line bg-transparent px-0 text-[14px] text-ink placeholder:text-ink-muted/60 focus:border-[#FF4D0D] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="enq-email" className="type-label text-ink-muted">
                      Email Address (Optional)
                    </label>
                    <input
                      id="enq-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1.5 h-9 w-full border-b border-line bg-transparent px-0 text-[14px] text-ink placeholder:text-ink-muted/60 focus:border-[#FF4D0D] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="enq-name" className="type-label text-ink-muted">
                      Full Name (Optional)
                    </label>
                    <input
                      id="enq-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-1.5 h-9 w-full border-b border-line bg-transparent px-0 text-[14px] text-ink placeholder:text-ink-muted/60 focus:border-[#FF4D0D] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="enq-city" className="type-label text-ink-muted">
                      City / Preferred Store
                    </label>
                    <input
                      id="enq-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Sankagiri, Komarapalayam"
                      className="mt-1.5 h-9 w-full border-b border-line bg-transparent px-0 text-[14px] text-ink placeholder:text-ink-muted/60 focus:border-[#FF4D0D] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="enq-type" className="type-label text-ink-muted">
                      Enquiry Type <span className="text-[#C23500]">*</span>
                    </label>
                    <select
                      id="enq-type"
                      value={enquiryType}
                      onChange={(e) => setEnquiryType(e.target.value as EnquiryType)}
                      className="mt-1.5 h-9 w-full border-b border-line bg-transparent px-0 text-[14px] text-ink focus:border-[#FF4D0D] focus:outline-none"
                    >
                      {ENQUIRY_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="enq-ref" className="type-label text-ink-muted">
                      Product Reference (Optional)
                    </label>
                    <input
                      id="enq-ref"
                      type="text"
                      value={productRef}
                      onChange={(e) => setProductRef(e.target.value)}
                      placeholder="Optional garment SKU"
                      className="mt-1.5 h-9 w-full border-b border-line bg-transparent px-0 text-[14px] text-ink placeholder:text-ink-muted/60 focus:border-[#FF4D0D] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-5">
                  <label htmlFor="enq-subject" className="type-label text-ink-muted">
                    Subject (Optional)
                  </label>
                  <input
                    id="enq-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="How can we assist you?"
                    className="mt-1.5 h-9 w-full border-b border-line bg-transparent px-0 text-[14px] text-ink placeholder:text-ink-muted/60 focus:border-[#FF4D0D] focus:outline-none"
                  />
                </div>

                <div className="mt-5">
                  <label htmlFor="enq-message" className="type-label text-ink-muted">
                    Query / Message <span className="text-[#C23500]">*</span>
                  </label>
                  <textarea
                    id="enq-message"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your enquiry regarding Casual Shirts, Cotton Trousers, Denim, or visiting a JOG store."
                    className="mt-2 w-full resize-none border border-line bg-canvas p-3 text-[14px] leading-relaxed text-ink placeholder:text-ink-muted/60 focus:border-[#FF4D0D] focus:bg-paper focus:outline-none"
                  />
                </div>

                <div className="mt-5 flex items-start gap-2.5">
                  <input
                    id="enq-consent"
                    type="checkbox"
                    checked={consentAccepted}
                    onChange={(e) => setConsentAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#FF4D0D]"
                  />
                  <label
                    htmlFor="enq-consent"
                    className="text-[12.5px] leading-relaxed text-ink-muted"
                  >
                    I consent to JOG – John O&apos; Groats storing my submitted contact details solely to respond to this enquiry under the{' '}
                    <button
                      type="button"
                      onClick={() => navigate('/privacy')}
                      className="font-medium text-ink underline underline-offset-4 hover:text-[#C23500]"
                    >
                      Privacy Policy
                    </button>
                    .
                  </label>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
                  <span className="font-sans text-[10.5px] font-semibold tracking-[0.12em] uppercase text-ink-muted">
                    Fields marked * are required
                  </span>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="group jog-btn-primary inline-flex min-h-[42px] items-center gap-2.5 px-6 font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Submitting</span>
                      </>
                    ) : (
                      <>
                        <span>Submit Enquiry</span>
                        <ArrowRight className="jog-arrow-right h-3.5 w-3.5 text-[#FF4D0D] group-hover:text-[#FBF9F4]" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </FadeUp>
        </div>
      </div>
    </main>
  );
}
