import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import { EDITORIAL_EASE } from './motion/MotionPrimitives';

export type CustomerAuthMode = 'signin' | 'register' | 'forgot';

interface CustomerAuthFormProps {
  defaultMode?: 'signin' | 'register';
  idPrefix?: string;
  compact?: boolean;
  variant?: 'default' | 'luxury';
  onModeChange?: (mode: CustomerAuthMode) => void;
  onSignInSuccess?: () => void;
  onRegisterSuccess?: () => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function GoogleMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4 shrink-0"
    >
      <path
        fill="#4285F4"
        d="M23.5 12.27c0-.85-.07-1.68-.22-2.48H12v4.69h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.27-2.09 3.57-5.17 3.57-8.83Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3a7.17 7.17 0 0 1-10.67-3.77H1.39v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.39 14.33a7.2 7.2 0 0 1 0-4.66V6.58H1.39a12 12 0 0 0 0 10.84l4-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.39 6.58l4 3.09A7.17 7.17 0 0 1 12 4.77Z"
      />
    </svg>
  );
}

export function CustomerAuthForm({
  defaultMode = 'signin',
  idPrefix = 'cust',
  compact = false,
  variant = 'default',
  onModeChange,
  onSignInSuccess,
  onRegisterSuccess,
}: CustomerAuthFormProps) {
  const {
    supabaseConnected,
    signInWithEmail,
    registerWithEmail,
    signInWithGoogle,
    requestPasswordReset,
  } = useBrand();

  const prefersReducedMotion = useReducedMotion();
  const isLuxury = variant === 'luxury';

  const [mode, setMode] = useState<CustomerAuthMode>(defaultMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googlePending, setGooglePending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const switchMode = (nextMode: CustomerAuthMode) => {
    setMode(nextMode);
    setError(null);
    setInfo(null);
    setShowPassword(false);
    setShowConfirmPassword(false);
    onModeChange?.(nextMode);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'forgot') {
      setSubmitting(true);
      try {
        const res = await requestPasswordReset(trimmedEmail);
        if (!res.ok) {
          setError(res.error ?? 'Could not send reset link right now.');
        } else {
          setInfo(
            res.message ??
              'If an account exists for this email, a password reset link has been sent.'
          );
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    if (mode === 'register') {
      if (!fullName.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        const res = await signInWithEmail(trimmedEmail, password);
        if (!res.ok) {
          setError(res.error ?? 'Sign-in failed.');
        } else {
          onSignInSuccess?.();
        }
      } else {
        const res = await registerWithEmail(trimmedEmail, password, fullName.trim());
        if (!res.ok) {
          setError(res.error ?? 'Registration failed.');
        } else {
          setInfo(
            res.message ??
              'Account created. Please check your email inbox to confirm your account.'
          );
          setPassword('');
          setConfirmPassword('');
          onRegisterSuccess?.();
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setInfo(null);
    setGooglePending(true);
    try {
      const res = await signInWithGoogle();
      if (!res.ok) {
        setError(res.error ?? 'Google sign-in could not be started.');
      }
    } finally {
      setGooglePending(false);
    }
  };

  const nameId = `${idPrefix}-name`;
  const emailId = `${idPrefix}-email`;
  const passwordId = `${idPrefix}-password`;
  const confirmId = `${idPrefix}-confirm-password`;

  const inputClass = isLuxury
    ? 'mt-1.5 h-11 w-full rounded-lg border border-[#D8D1C4] bg-[#FFFFFF]/80 px-3.5 text-[14px] text-[#1A3025] placeholder:text-[#7E857F] transition-all duration-200 focus:border-[#1A4331] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#C4A15D]/35'
    : 'mt-1.5 h-11 w-full border-b border-line bg-transparent px-0 text-[14.5px] text-ink transition-colors focus:border-[#FF4D0D] focus:outline-none';

  const labelClass = isLuxury
    ? 'block font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase text-[#4B5851]'
    : 'type-label text-ink-muted';

  const primaryBtnClass = isLuxury
    ? 'group relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-lg bg-[#1A4331] font-sans text-[11.5px] font-semibold tracking-[0.15em] uppercase text-[#FBF9F4] shadow-[0_10px_24px_-12px_rgba(26,67,49,0.55)] transition-all duration-300 hover:bg-[#133325] hover:shadow-[0_14px_28px_-12px_rgba(19,51,37,0.68)] active:scale-[0.99] disabled:opacity-55 disabled:hover:bg-[#1A4331]'
    : 'jog-btn-primary flex h-12 w-full items-center justify-center gap-2 font-sans text-[11.5px] font-semibold tracking-[0.14em] uppercase disabled:opacity-50';

  const googleBtnClass = isLuxury
    ? 'flex h-11 w-full items-center justify-center gap-2.5 rounded-lg border border-[#D8D1C4] bg-[#FFFFFF]/70 font-sans text-[11.5px] font-semibold tracking-[0.08em] text-[#1A3025] transition-all duration-200 hover:border-[#1A4331]/45 hover:bg-[#FFFFFF] active:scale-[0.99] disabled:opacity-55'
    : 'jog-btn-secondary flex h-11 w-full items-center justify-center gap-2.5 font-sans text-[11.5px] font-semibold tracking-[0.12em] uppercase disabled:opacity-50';

  const transition = prefersReducedMotion
    ? { duration: 0.01 }
    : { duration: 0.24, ease: EDITORIAL_EASE };

  return (
    <div>
      {!supabaseConnected && (
        <div
          className={`${compact ? 'mt-4 p-3' : 'mt-5 p-4'} ${
            isLuxury
              ? 'rounded-lg border border-[#C4A15D]/40 bg-[#F3EFE6] text-[#4B5851]'
              : 'border border-line bg-canvas text-ink-muted'
          } text-[12px] leading-relaxed`}
        >
          Customer authentication connects automatically once{' '}
          <span className={`font-mono ${isLuxury ? 'text-[#1A4331]' : 'text-ink'}`}>
            VITE_SUPABASE_URL
          </span>{' '}
          and{' '}
          <span className={`font-mono ${isLuxury ? 'text-[#1A4331]' : 'text-ink'}`}>
            VITE_SUPABASE_ANON_KEY
          </span>{' '}
          are configured.
        </div>
      )}

      {/* Animated Sign In / Create Account Tab Switcher */}
      {mode !== 'forgot' && (
        <div
          role="tablist"
          aria-label="Account authentication mode"
          className={`${compact ? 'mt-5' : 'mt-7'} relative grid grid-cols-2 p-1 ${
            isLuxury
              ? 'rounded-lg border border-[#DFD8CB] bg-[#EFEBE2]'
              : 'border border-line bg-canvas'
          }`}
        >
          {(['signin', 'register'] as const).map((tab) => {
            const active = mode === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => switchMode(tab)}
                className={`relative z-10 h-10 font-sans text-[11px] font-semibold tracking-[0.13em] uppercase transition-colors duration-200 ${
                  active
                    ? isLuxury
                      ? 'text-[#FBF9F4]'
                      : 'text-[#FBF9F4]'
                    : isLuxury
                      ? 'text-[#4B5851] hover:text-[#1A4331]'
                      : 'text-ink-muted hover:text-ink'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`${idPrefix}-auth-tab-pill`}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { duration: 0.3, ease: EDITORIAL_EASE }
                    }
                    className={`absolute inset-0 -z-10 ${
                      isLuxury ? 'rounded-md bg-[#1A4331] shadow-sm' : 'bg-[#141412]'
                    }`}
                  />
                )}
                {tab === 'signin' ? 'Sign In' : 'Create Account'}
              </button>
            );
          })}
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.form
          key={mode}
          onSubmit={handleSubmit}
          noValidate
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
          transition={transition}
          className={compact ? 'mt-4 space-y-3.5' : 'mt-6 space-y-4'}
        >
          {mode === 'forgot' && (
            <div className="mb-1">
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className={`inline-flex items-center gap-1.5 font-sans text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors ${
                  isLuxury
                    ? 'text-[#5C645E] hover:text-[#1A4331]'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Sign In
              </button>
              <p
                className={`mt-2.5 text-[13px] leading-relaxed ${
                  isLuxury ? 'text-[#5C645E]' : 'text-ink-muted'
                }`}
              >
                Enter the email address associated with your account and we&apos;ll send a secure reset link.
              </p>
            </div>
          )}

          {mode === 'register' && (
            <div>
              <label htmlFor={nameId} className={labelClass}>
                Full Name
              </label>
              <input
                id={nameId}
                type="text"
                autoComplete="name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className={inputClass}
              />
            </div>
          )}

          <div>
            <label htmlFor={emailId} className={labelClass}>
              Email Address
            </label>
            <input
              id={emailId}
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={passwordId} className={labelClass}>
                  Password
                </label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className={`font-sans text-[11.5px] font-medium transition-colors ${
                      isLuxury
                        ? 'text-[#8F6F31] hover:text-[#1A4331] hover:underline hover:underline-offset-4'
                        : 'text-ink-muted hover:text-[#C23500] hover:underline hover:underline-offset-4'
                    }`}
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  id={passwordId}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'Minimum 6 characters' : 'Enter password'}
                  className={`${inputClass} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className={`absolute top-[calc(50%+3px)] right-2.5 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md transition-colors ${
                    isLuxury
                      ? 'text-[#5C645E] hover:bg-[#EFEBE2] hover:text-[#1A4331]'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}

          {mode === 'register' && (
            <div>
              <label htmlFor={confirmId} className={labelClass}>
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id={confirmId}
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className={`${inputClass} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                  }
                  className={`absolute top-[calc(50%+3px)] right-2.5 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md transition-colors ${
                    isLuxury
                      ? 'text-[#5C645E] hover:bg-[#EFEBE2] hover:text-[#1A4331]'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className={`${
                isLuxury
                  ? 'rounded-lg border border-[#B43C2A]/35 bg-[#FDF1EF] text-[#8E2A1B]'
                  : 'border border-[#C23500]/40 bg-[#FF4D0D]/8 text-[#9A2804]'
              } px-3.5 py-2.5 text-[12.5px] font-medium leading-snug`}
            >
              {error}
            </div>
          )}

          {info && (
            <div
              role="status"
              className={`flex items-start gap-2.5 px-3.5 py-2.5 text-[12.5px] leading-snug ${
                isLuxury
                  ? 'rounded-lg border border-[#1A4331]/25 bg-[#EDF2EF] text-[#1A3025]'
                  : 'border border-line bg-canvas text-ink'
              }`}
            >
              <CheckCircle2
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  isLuxury ? 'text-[#1A4331]' : 'text-ink'
                }`}
              />
              <span>{info}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !supabaseConnected}
            className={primaryBtnClass}
          >
            {isLuxury && !prefersReducedMotion && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#C4A15D]/22 to-transparent transition-transform duration-700 group-hover:translate-x-full"
              />
            )}
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Please wait...</span>
              </>
            ) : (
              <>
                <span>
                  {mode === 'signin'
                    ? 'Sign In'
                    : mode === 'register'
                      ? 'Create Account'
                      : 'Send Reset Link'}
                </span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </>
            )}
          </button>
        </motion.form>
      </AnimatePresence>

      {mode !== 'forgot' && (
        <>
          <div className={`${compact ? 'my-4' : 'my-5'} flex items-center gap-3`}>
            <span
              className={`h-px flex-1 ${isLuxury ? 'bg-[#E2DBD0]' : 'bg-line'}`}
            />
            <span
              className={`font-sans text-[10px] font-semibold tracking-[0.16em] uppercase ${
                isLuxury ? 'text-[#7E857F]' : 'text-ink-muted'
              }`}
            >
              or
            </span>
            <span
              className={`h-px flex-1 ${isLuxury ? 'bg-[#E2DBD0]' : 'bg-line'}`}
            />
          </div>

          <button
            type="button"
            disabled={!supabaseConnected || googlePending}
            onClick={() => void handleGoogleSignIn()}
            className={googleBtnClass}
          >
            {googlePending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <GoogleMark />
            )}
            <span>Continue with Google</span>
          </button>
        </>
      )}
    </div>
  );
}
