import { useState, type FormEvent } from 'react';
import { Check, Mail, MapPin, Phone } from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import type { EnquiryType } from '../types/brand';
import { Reveal } from '../components/Reveal';
import { InstagramLink } from '../components/InstagramLink';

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
    <main className="mx-auto max-w-[1320px] px-5 pt-28 pb-20 sm:px-8 lg:px-12 lg:pt-32">
      <Reveal>
        <div className="max-w-2xl border-b border-line pb-8">
          <p className="type-label text-ink-muted">Contact &amp; Enquiries</p>
          <h1 className="type-page mt-2.5 text-ink">Get in Touch</h1>
          <p className="type-body mt-4 text-ink-muted">
            Reach out regarding Casual Shirts, Cotton Trousers, Denim, or visiting our physical stores across Tamil Nadu.
          </p>
        </div>
      </Reveal>

      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <Reveal className="space-y-8 lg:col-span-4">
          <div>
            <h2 className="type-product text-ink">Our Stores</h2>
            <ul className="mt-4 space-y-3.5 text-[14px] text-ink-muted">
              {stores.map((store) => (
                <li key={store.id} className="flex items-start gap-2.5">
                  <MapPin className="mt-1 h-4 w-4 shrink-0 text-ink-muted" />
                  <div>
                    <p className="font-medium text-ink">{store.name}</p>
                    <p className="text-[13px] leading-relaxed">{store.address}</p>
                  </div>
                </li>
              ))}
            </ul>
            {(content.contactPhone || content.contactEmail) && (
              <dl className="mt-5 space-y-2.5 border-t border-line pt-4 text-[14px]">
                {content.contactPhone && (
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 text-ink-muted" />
                    <dd className="tabular-nums text-ink">{content.contactPhone}</dd>
                  </div>
                )}
                {content.contactEmail && (
                  <div className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 text-ink-muted" />
                    <dd>
                      <a
                        href={`mailto:${content.contactEmail}`}
                        className="text-ink underline underline-offset-4"
                      >
                        {content.contactEmail}
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            )}
          </div>

          <div className="border-t border-line pt-6">
            <h3 className="type-product text-ink">Instagram</h3>
            <p className="mt-2 mb-4 text-[14px] text-ink-muted">
              Follow the official JOG – John O&apos; Groats page.
            </p>
            <InstagramLink showUsername />
          </div>

          <div className="border-t border-line pt-6">
            <h3 className="text-[14px] font-semibold text-ink">Data Transparency</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">
              Details submitted here are used solely to respond to your enquiry.
            </p>
            <button
              type="button"
              onClick={() => navigate('/privacy')}
              className="mt-2 text-[13px] font-medium text-ink underline underline-offset-4"
            >
              Privacy Policy
            </button>
          </div>
        </Reveal>

        <Reveal delayMs={60} className="lg:col-span-8">
          {submittedRef ? (
            <div className="border border-line bg-paper p-8 sm:p-10">
              <div className="inline-flex h-11 w-11 items-center justify-center bg-ink text-canvas">
                <Check className="h-5 w-5" />
              </div>
              <h2 className="type-section mt-5 text-ink">
                Thank you for contacting JOG.
              </h2>
              <p className="type-body mt-3 max-w-lg text-ink-muted">
                Your enquiry has been recorded under reference{' '}
                <span className="font-medium tabular-nums text-ink">{submittedRef}</span>{' '}
                {supabaseConnected
                  ? 'and submitted to our team.'
                  : 'in local preview storage (connect Supabase to enable live sync).'}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setSubmittedRef(null)}
                  className="jog-btn-primary px-6 py-3 text-[14px] font-medium"
                >
                  Send Another Enquiry
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/collections')}
                  className="jog-btn-secondary px-6 py-3 text-[14px] font-medium"
                >
                  Explore Collections
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="border border-line bg-paper p-6 sm:p-9"
              noValidate
            >
              {error && (
                <div
                  className="mb-6 border border-[#7a3531] bg-[#faf2f1] px-4 py-3 text-[13px] text-[#692723]"
                  role="alert"
                >
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="enq-mobile" className="block text-[13px] font-medium text-ink">
                    Mobile Number *
                  </label>
                  <input
                    id="enq-mobile"
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="mt-1.5 h-11 w-full border border-line bg-canvas/50 px-3.5 text-[15px] text-ink placeholder:text-ink-muted/60 focus:border-ink focus:bg-paper focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="enq-email" className="block text-[13px] font-medium text-ink">
                    Email Address <span className="font-normal text-ink-muted">(optional)</span>
                  </label>
                  <input
                    id="enq-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 h-11 w-full border border-line bg-canvas/50 px-3.5 text-[15px] text-ink placeholder:text-ink-muted/60 focus:border-ink focus:bg-paper focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="enq-name" className="block text-[13px] font-medium text-ink">
                    Full Name <span className="font-normal text-ink-muted">(optional)</span>
                  </label>
                  <input
                    id="enq-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="mt-1.5 h-11 w-full border border-line bg-canvas/50 px-3.5 text-[15px] text-ink placeholder:text-ink-muted/60 focus:border-ink focus:bg-paper focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="enq-city" className="block text-[13px] font-medium text-ink">
                    City
                  </label>
                  <input
                    id="enq-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Sankagiri, Komarapalayam"
                    className="mt-1.5 h-11 w-full border border-line bg-canvas/50 px-3.5 text-[15px] text-ink placeholder:text-ink-muted/60 focus:border-ink focus:bg-paper focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="enq-type" className="block text-[13px] font-medium text-ink">
                    Enquiry Type *
                  </label>
                  <select
                    id="enq-type"
                    value={enquiryType}
                    onChange={(e) => setEnquiryType(e.target.value as EnquiryType)}
                    className="mt-1.5 h-11 w-full border border-line bg-canvas/50 px-3.5 text-[15px] text-ink focus:border-ink focus:bg-paper focus:outline-none"
                  >
                    {ENQUIRY_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="enq-ref" className="block text-[13px] font-medium text-ink">
                    Product Reference (optional)
                  </label>
                  <input
                    id="enq-ref"
                    type="text"
                    value={productRef}
                    onChange={(e) => setProductRef(e.target.value)}
                    placeholder="Optional reference"
                    className="mt-1.5 h-11 w-full border border-line bg-canvas/50 px-3.5 text-[15px] text-ink placeholder:text-ink-muted/60 focus:border-ink focus:bg-paper focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="enq-subject" className="block text-[13px] font-medium text-ink">
                  Subject <span className="font-normal text-ink-muted">(optional)</span>
                </label>
                <input
                  id="enq-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="How can we assist you?"
                  className="mt-1.5 h-11 w-full border border-line bg-canvas/50 px-3.5 text-[15px] text-ink placeholder:text-ink-muted/60 focus:border-ink focus:bg-paper focus:outline-none"
                />
              </div>

              <div className="mt-5">
                <label htmlFor="enq-message" className="block text-[13px] font-medium text-ink">
                  Query / Message *
                </label>
                <textarea
                  id="enq-message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your enquiry regarding Casual Shirts, Cotton Trousers, Denim, or visiting a JOG store."
                  className="mt-1.5 w-full border border-line bg-canvas/50 p-3.5 text-[15px] leading-relaxed text-ink placeholder:text-ink-muted/60 focus:border-ink focus:bg-paper focus:outline-none"
                />
              </div>

              <div className="mt-5 flex items-start gap-3">
                <input
                  id="enq-consent"
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-ink"
                />
                <label htmlFor="enq-consent" className="text-[13px] leading-relaxed text-ink-muted">
                  I consent to JOG – John O&apos; Groats storing my submitted contact details solely to respond to this enquiry under the{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/privacy')}
                    className="text-ink underline underline-offset-2"
                  >
                    Privacy Policy
                  </button>
                  .
                </label>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
                <span className="text-[12px] text-ink-muted">
                  Fields marked * are required
                </span>
                <button
                  type="submit"
                  disabled={submitting}
                  className="jog-btn-primary min-h-[46px] px-8 text-[14px] font-medium disabled:opacity-60"
                >
                  {submitting ? 'Submitting...' : 'Submit Enquiry'}
                </button>
              </div>
            </form>
          )}
        </Reveal>
      </div>
    </main>
  );
}
