import { useState, type FormEvent } from 'react';
import { ArrowLeft, LogOut, ShieldCheck, UserRound } from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import { BrandLogo } from '../components/BrandLogo';

export function CustomerAuthPage() {
  const {
    navigate,
    supabaseConnected,
    authUser,
    isAdminAuthorized,
    signInWithEmail,
    registerWithEmail,
    signInWithGoogle,
    signOutCustomer,
  } = useBrand();

  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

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
        if (!res.ok) setError(res.error ?? 'Sign-in failed.');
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

  if (authUser) {
    return (
      <main className="mx-auto max-w-xl px-5 pt-32 pb-24 sm:px-8">
        <div className="border border-line bg-paper p-8 sm:p-10">
          <div className="inline-flex h-11 w-11 items-center justify-center bg-surface text-ink">
            <UserRound className="h-5 w-5" />
          </div>
          <p className="type-label mt-5 text-ink-muted">Customer Account</p>
          <h1 className="type-section mt-2 text-ink">Signed In</h1>
          <p className="mt-3 text-sm text-ink-muted">
            Account: <span className="font-medium text-ink">{authUser.email}</span>
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Role: {isAdminAuthorized ? 'Administrator' : 'Registered Customer'}
          </p>

          <div className="mt-8 flex flex-wrap gap-3 border-t border-line pt-6">
            {isAdminAuthorized && (
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="jog-btn-primary inline-flex min-h-[44px] items-center gap-2 px-6 text-xs font-medium"
              >
                <ShieldCheck className="h-4 w-4" />
                Open Admin Dashboard
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/collections')}
              className="jog-btn-secondary inline-flex min-h-[44px] items-center px-6 text-xs font-medium"
            >
              Explore Collections
            </button>
            <button
              type="button"
              onClick={() => void signOutCustomer()}
              className="inline-flex min-h-[44px] items-center gap-2 border border-line px-5 text-xs font-medium text-ink-muted hover:border-ink hover:text-ink"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-5 pt-32 pb-24 sm:px-8">
      <div className="border border-line bg-paper p-8 sm:p-10">
        <BrandLogo variant="dark" size="md" />
        <p className="type-label mt-4 text-ink-muted">JOG – John O&apos; Groats</p>
        <h1 className="type-section mt-2 text-ink">
          {mode === 'signin' ? 'Customer Sign In' : 'Create Account'}
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Sign in or register to stay connected with JOG. Customer accounts do not have access to the Admin Dashboard.
        </p>

        {!supabaseConnected && (
          <div className="mt-5 border border-line bg-surface p-4 text-xs leading-relaxed text-ink-muted">
            Customer authentication connects automatically once{' '}
            <span className="font-mono text-ink">VITE_SUPABASE_URL</span> and{' '}
            <span className="font-mono text-ink">VITE_SUPABASE_ANON_KEY</span> are added in Settings → Secrets.
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 border border-line bg-canvas p-1">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError(null);
              setInfo(null);
            }}
            className={`h-9 text-xs font-medium transition-colors ${
              mode === 'signin' ? 'bg-ink text-canvas' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
              setInfo(null);
            }}
            className={`h-9 text-xs font-medium transition-colors ${
              mode === 'register' ? 'bg-ink text-canvas' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'register' && (
            <div>
              <label htmlFor="cust-name" className="block text-xs font-medium text-ink">
                Full Name
              </label>
              <input
                id="cust-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="mt-1.5 h-11 w-full border border-line bg-canvas/50 px-3.5 text-sm text-ink focus:border-ink focus:bg-paper focus:outline-none"
              />
            </div>
          )}

          <div>
            <label htmlFor="cust-email" className="block text-xs font-medium text-ink">
              Email Address
            </label>
            <input
              id="cust-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 h-11 w-full border border-line bg-canvas/50 px-3.5 text-sm text-ink focus:border-ink focus:bg-paper focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="cust-password" className="block text-xs font-medium text-ink">
              Password
            </label>
            <input
              id="cust-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="mt-1.5 h-11 w-full border border-line bg-canvas/50 px-3.5 text-sm text-ink focus:border-ink focus:bg-paper focus:outline-none"
            />
          </div>

          {error && (
            <div className="border border-[#7a3531] bg-[#faf2f1] px-3.5 py-2.5 text-xs text-[#692723]" role="alert">
              {error}
            </div>
          )}
          {info && (
            <div className="border border-line bg-surface px-3.5 py-2.5 text-xs text-ink">
              {info}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !supabaseConnected}
            className="jog-btn-primary h-11 w-full text-xs font-medium tracking-[0.08em] disabled:opacity-50"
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
            onClick={() => void signInWithGoogle().then((r) => !r.ok && setError(r.error ?? 'OAuth failed.'))}
            className="jog-btn-secondary h-11 w-full text-xs font-medium disabled:opacity-50"
          >
            Continue with Google
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-6 inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Website
        </button>
      </div>
    </main>
  );
}
