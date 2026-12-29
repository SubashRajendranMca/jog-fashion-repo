import { useState, type FormEvent } from 'react';
import { useBrand } from '../context/BrandContext';

interface CustomerAuthFormProps {
  defaultMode?: 'signin' | 'register';
  idPrefix?: string;
  compact?: boolean;
  onModeChange?: (mode: 'signin' | 'register') => void;
  onSignInSuccess?: () => void;
}

export function CustomerAuthForm({
  defaultMode = 'signin',
  idPrefix = 'cust',
  compact = false,
  onModeChange,
  onSignInSuccess,
}: CustomerAuthFormProps) {
  const {
    supabaseConnected,
    signInWithEmail,
    registerWithEmail,
    signInWithGoogle,
  } = useBrand();

  const [mode, setMode] = useState<'signin' | 'register'>(defaultMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const switchMode = (nextMode: 'signin' | 'register') => {
    setMode(nextMode);
    setError(null);
    setInfo(null);
    onModeChange?.(nextMode);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (!email.trim() || !password) {
      setError('Please enter your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        const res = await signInWithEmail(email, password);
        if (!res.ok) {
          setError(res.error ?? 'Sign-in failed.');
        } else {
          onSignInSuccess?.();
        }
      } else {
        if (password.length < 6) {
          setError('Password must be at least 6 characters.');
          setSubmitting(false);
          return;
        }
        const res = await registerWithEmail(email, password, fullName);
        if (!res.ok) {
          setError(res.error ?? 'Registration failed.');
        } else {
          setInfo(res.message ?? 'Check your email to confirm your account.');
          setPassword('');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const nameId = `${idPrefix}-name`;
  const emailId = `${idPrefix}-email`;
  const passwordId = `${idPrefix}-password`;

  return (
    <div>
      {!supabaseConnected && (
        <div
          className={`${
            compact ? 'mt-4 p-3.5' : 'mt-5 p-4'
          } border border-line bg-canvas text-xs leading-relaxed text-ink-muted`}
        >
          Customer authentication connects automatically once{' '}
          <span className="font-mono text-ink">VITE_SUPABASE_URL</span> and{' '}
          <span className="font-mono text-ink">VITE_SUPABASE_ANON_KEY</span> are configured.
        </div>
      )}

      <div
        className={`${
          compact ? 'mt-5' : 'mt-7'
        } grid grid-cols-2 border border-line bg-canvas p-1`}
      >
        <button
          type="button"
          onClick={() => switchMode('signin')}
          className={`h-10 font-sans text-[11.5px] font-semibold tracking-[0.12em] uppercase transition-colors ${
            mode === 'signin'
              ? 'bg-[#141412] text-[#FBF9F4]'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => switchMode('register')}
          className={`h-10 font-sans text-[11.5px] font-semibold tracking-[0.12em] uppercase transition-colors ${
            mode === 'register'
              ? 'bg-[#141412] text-[#FBF9F4]'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          Register
        </button>
      </div>

      <form onSubmit={handleSubmit} className={`${compact ? 'mt-5 space-y-4' : 'mt-7 space-y-5'}`}>
        {mode === 'register' && (
          <div>
            <label htmlFor={nameId} className="type-label text-ink-muted">
              Full Name
            </label>
            <input
              id={nameId}
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className="mt-1.5 h-11 w-full border-b border-line bg-transparent px-0 text-[14.5px] text-ink focus:border-[#FF4D0D] focus:outline-none"
            />
          </div>
        )}

        <div>
          <label htmlFor={emailId} className="type-label text-ink-muted">
            Email Address
          </label>
          <input
            id={emailId}
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 h-11 w-full border-b border-line bg-transparent px-0 text-[14.5px] text-ink focus:border-[#FF4D0D] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor={passwordId} className="type-label text-ink-muted">
            Password
          </label>
          <input
            id={passwordId}
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            className="mt-1.5 h-11 w-full border-b border-line bg-transparent px-0 text-[14.5px] text-ink focus:border-[#FF4D0D] focus:outline-none"
          />
        </div>

        {error && (
          <div
            className="border border-[#C23500]/40 bg-[#FF4D0D]/8 px-3.5 py-2.5 text-xs font-medium text-[#9A2804]"
            role="alert"
          >
            {error}
          </div>
        )}
        {info && (
          <div className="border border-line bg-canvas px-3.5 py-2.5 text-xs text-ink">
            {info}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || !supabaseConnected}
          className="jog-btn-primary h-12 w-full font-sans text-[11.5px] font-semibold tracking-[0.14em] uppercase disabled:opacity-50"
        >
          {submitting
            ? 'Please wait...'
            : mode === 'signin'
              ? 'Sign In'
              : 'Create Account'}
        </button>
      </form>

      <div className="mt-4">
        <button
          type="button"
          disabled={!supabaseConnected}
          onClick={() =>
            void signInWithGoogle().then(
              (r) => !r.ok && setError(r.error ?? 'OAuth failed.')
            )
          }
          className="jog-btn-secondary h-11 w-full font-sans text-[11.5px] font-semibold tracking-[0.14em] uppercase disabled:opacity-50"
        >
          Continue with Google
        </button>
      </div>
    </div>
  );
}
