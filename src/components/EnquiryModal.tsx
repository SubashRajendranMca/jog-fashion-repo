import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, Loader2, X } from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import type { EnquiryType } from '../types/brand';
import { EDITORIAL_EASE } from './motion/MotionPrimitives';

const VALID_ENQUIRY_TYPES: EnquiryType[] = [
  'General Enquiry',
  'Casual Shirts',
  'Cotton Trousers',
  'Denim',
  'Store Visit',
  'Press & Editorial',
  'Business & Wholesale',
];

function normalizeEnquiryType(value?: string): EnquiryType {
  if (!value) return 'General Enquiry';
  const match = VALID_ENQUIRY_TYPES.find((t) => t.toLowerCase() === value.toLowerCase());
  return match ?? 'General Enquiry';
}

export function EnquiryModal() {
  const {
    enquiryModalOpen,
    enquiryModalDefaults,
    closeEnquiryModal,
    submitEnquiry,
    navigate,
  } = useBrand();

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (!enquiryModalOpen) return;
    setSubject(enquiryModalDefaults.subject ?? '');
    setMessage(enquiryModalDefaults.message ?? '');
    setError(null);
    setSubmittedRef(null);
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeEnquiryModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [enquiryModalOpen, enquiryModalDefaults, closeEnquiryModal]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedMobile = mobile.trim();
    const trimmedMessage = message.trim();

    if (!trimmedMobile || trimmedMobile.replace(/\D/g, '').length < 8) {
      setError('Please enter a valid mobile number so our store team can reach you.');
      return;
    }
    if (!trimmedMessage) {
      setError('Please include a brief enquiry message.');
      return;
    }
    if (!consent) {
      setError('Please confirm the privacy consent checkbox before submitting.');
      return;
    }

    const resolvedEnquiryType = normalizeEnquiryType(enquiryModalDefaults.enquiryType);

    setSubmitting(true);
    try {
      const record = await submitEnquiry({
        name: name.trim() || 'Customer',
        mobile: trimmedMobile,
        email: email.trim() || undefined,
        city: city.trim(),
        enquiryType: resolvedEnquiryType,
        subject: subject.trim() || resolvedEnquiryType,
        productRef: enquiryModalDefaults.productRef || undefined,
        message: trimmedMessage,
        consentAccepted: true,
      });
      setSubmittedRef(record.reference ?? record.id);
      setName('');
      setMobile('');
      setEmail('');
      setCity('');
      setMessage('');
      setConsent(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not submit your enquiry right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {enquiryModalOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="jog-enquiry-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="fixed inset-0 bg-[#141412]/72"
            onClick={closeEnquiryModal}
          />

          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.99 }}
            transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
            className="jog-scroll-thin relative z-10 max-h-[92vh] w-full max-w-[500px] overflow-y-auto border border-[#D6CFC2] bg-[#FBF9F4] text-[#141412] shadow-2xl"
          >
            <div className="h-[2px] w-full bg-[#FF4D0D]" />

            <div className="p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="type-label text-[#C23500]">JOG · John O&apos; Groats</p>
                  <h2
                    id="jog-enquiry-modal-title"
                    className="mt-1 font-display text-[clamp(1.55rem,2.6vw,2rem)] leading-[1.04] text-[#141412]"
                  >
                    Enquire Now
                  </h2>
                  <p className="mt-1.5 max-w-[44ch] text-[13px] leading-relaxed text-[#5C574F]">
                    Reach out to our Tamil Nadu store team regarding garments, sizing, or store availability.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeEnquiryModal}
                  aria-label="Close enquiry dialog"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[#D6CFC2] text-[#141412] transition-colors hover:border-[#141412] hover:bg-[#141412] hover:text-[#FBF9F4]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {enquiryModalDefaults.productRef && !submittedRef && (
                <div className="mt-5 flex items-center justify-between border-y border-[#D6CFC2] py-3 text-[13px]">
                  <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C574F]">
                    Product Reference
                  </span>
                  <span className="font-medium text-[#141412]">
                    {enquiryModalDefaults.productRef}
                  </span>
                </div>
              )}

              {submittedRef ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                  className="mt-7 border border-[#D6CFC2] bg-[#EFEBE3] p-7 text-center"
                >
                  <div className="mx-auto flex h-11 w-11 items-center justify-center bg-[#141412] text-[#FF4D0D]">
                    <Check className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-2xl text-[#141412]">
                    Enquiry Received
                  </h3>
                  <p className="mx-auto mt-2 max-w-[38ch] text-[14px] leading-relaxed text-[#5C574F]">
                    Thank you for reaching out to JOG – John O&apos; Groats. Our retail team will follow up on your mobile number shortly.
                  </p>
                  <div className="mt-4 inline-flex items-center gap-2.5 border-t border-[#D6CFC2] pt-3 text-[13px]">
                    <span className="text-[#5C574F]">Reference</span>
                    <span className="font-mono font-semibold text-[#141412]">{submittedRef}</span>
                  </div>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={closeEnquiryModal}
                      className="inline-flex min-h-[46px] items-center bg-[#141412] px-6 font-sans text-[11.5px] font-semibold tracking-[0.14em] uppercase text-[#FBF9F4] transition-colors hover:bg-[#FF4D0D]"
                    >
                      Continue Exploring
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        closeEnquiryModal();
                        navigate('/stores');
                      }}
                      className="inline-flex min-h-[46px] items-center border border-[#141412] px-6 font-sans text-[11.5px] font-semibold tracking-[0.14em] uppercase text-[#141412] transition-colors hover:bg-[#141412] hover:text-[#FBF9F4]"
                    >
                      View Stores
                    </button>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                  {error && (
                    <div
                      role="alert"
                      className="border border-[#C23500]/40 bg-[#FF4D0D]/8 px-4 py-3 text-[13px] text-[#9A2704]"
                    >
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-[12.5px] font-medium text-[#141412]">
                        Mobile Number <span className="text-[#C23500]">*</span>
                      </span>
                      <input
                        type="tel"
                        required
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className="mt-1.5 h-11 w-full border border-[#D6CFC2] bg-[#EFEBE3] px-3.5 text-[15px] text-[#141412] placeholder:text-[#5C574F]/55 focus:border-[#141412] focus:bg-[#FFFFFF] focus:outline-none"
                      />
                    </label>

                    <label className="block">
                      <span className="text-[12.5px] font-medium text-[#141412]">
                        Name <span className="font-normal text-[#5C574F]">(optional)</span>
                      </span>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        className="mt-1.5 h-11 w-full border border-[#D6CFC2] bg-[#EFEBE3] px-3.5 text-[15px] text-[#141412] placeholder:text-[#5C574F]/55 focus:border-[#141412] focus:bg-[#FFFFFF] focus:outline-none"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-[12.5px] font-medium text-[#141412]">
                        Email <span className="font-normal text-[#5C574F]">(optional)</span>
                      </span>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1.5 h-11 w-full border border-[#D6CFC2] bg-[#EFEBE3] px-3.5 text-[15px] text-[#141412] placeholder:text-[#5C574F]/55 focus:border-[#141412] focus:bg-[#FFFFFF] focus:outline-none"
                      />
                    </label>

                    <label className="block">
                      <span className="text-[12.5px] font-medium text-[#141412]">
                        City / Store
                      </span>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Komarapalayam, Sankagiri..."
                        className="mt-1.5 h-11 w-full border border-[#D6CFC2] bg-[#EFEBE3] px-3.5 text-[15px] text-[#141412] placeholder:text-[#5C574F]/55 focus:border-[#141412] focus:bg-[#FFFFFF] focus:outline-none"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="text-[12.5px] font-medium text-[#141412]">
                      Subject <span className="font-normal text-[#5C574F]">(optional)</span>
                    </span>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Garment enquiry, sizing, or store visit"
                      className="mt-1.5 h-11 w-full border border-[#D6CFC2] bg-[#EFEBE3] px-3.5 text-[15px] text-[#141412] placeholder:text-[#5C574F]/55 focus:border-[#141412] focus:bg-[#FFFFFF] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="text-[12.5px] font-medium text-[#141412]">
                      Message <span className="text-[#C23500]">*</span>
                    </span>
                    <textarea
                      required
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share the garments, sizes, or questions you would like help with..."
                      className="mt-1.5 w-full resize-none border border-[#D6CFC2] bg-[#EFEBE3] px-3.5 py-3 text-[15px] text-[#141412] placeholder:text-[#5C574F]/55 focus:border-[#141412] focus:bg-[#FFFFFF] focus:outline-none"
                    />
                  </label>

                  <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-[13px] leading-relaxed text-[#5C574F]">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-1 h-4 w-4 shrink-0 accent-[#FF4D0D]"
                    />
                    <span>
                      I agree that JOG – John O&apos; Groats may use these details to respond to my enquiry under the{' '}
                      <button
                        type="button"
                        onClick={() => {
                          closeEnquiryModal();
                          navigate('/privacy');
                        }}
                        className="font-medium text-[#141412] underline underline-offset-4 hover:text-[#C23500]"
                      >
                        Privacy Policy
                      </button>
                      .
                    </span>
                  </label>

                  <div className="flex flex-col-reverse gap-3 border-t border-[#D6CFC2] pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        closeEnquiryModal();
                        navigate('/contact');
                      }}
                      className="text-left text-[13px] font-medium text-[#5C574F] underline underline-offset-4 hover:text-[#141412]"
                    >
                      Open full Contact page
                    </button>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="group inline-flex min-h-[48px] items-center justify-center gap-2 bg-[#141412] px-7 font-sans text-[11.5px] font-semibold tracking-[0.14em] uppercase text-[#FBF9F4] transition-colors hover:bg-[#FF4D0D] disabled:opacity-60"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <span>Submit Enquiry</span>
                          <ArrowUpRight className="jog-arrow h-4 w-4 text-[#FF4D0D] group-hover:text-[#FBF9F4]" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
