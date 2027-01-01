import { useState } from 'react';
import { ArrowLeft, LogOut, ShieldCheck, UserRound } from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import { BrandLogo } from '../components/BrandLogo';
import { CustomerAuthForm, type CustomerAuthMode } from '../components/CustomerAuthForm';

export function CustomerAuthPage() {
  const {
    navigate,
    authUser,
    isAdminAuthorized,
    signOutCustomer,
  } = useBrand();

  const [mode, setMode] = useState<CustomerAuthMode>('signin');

  if (authUser) {
    return (
      <main className="mx-auto max-w-lg px-4 pt-24 pb-16 sm:px-6 lg:pt-28">
        <div className="overflow-hidden border border-line bg-paper">
          <div className="h-[2px] w-full bg-[#FF4D0D]" />
          <div className="p-6 sm:p-8">
            <div className="inline-flex h-10 w-10 items-center justify-center bg-[#141412] text-[#FF4D0D]">
              <UserRound className="h-4 w-4" />
            </div>
            <p className="type-label mt-5 text-[#C23500]">Customer Account</p>
            <h1 className="type-page mt-1.5 text-ink">Welcome Back</h1>
            <p className="mt-3 text-[13.5px] text-ink-muted">
              Signed in as <span className="font-semibold text-ink">{authUser.email}</span>
            </p>
            <p className="mt-1 font-sans text-[10.5px] font-semibold tracking-[0.12em] uppercase text-ink-muted">
              Role · {isAdminAuthorized ? 'Administrator' : 'Registered Customer'}
            </p>

            <div className="mt-6 flex flex-wrap gap-2.5 border-t border-line pt-5">
              {isAdminAuthorized && (
                <button
                  type="button"
                  onClick={() => navigate('/admin')}
                  className="jog-btn-primary inline-flex min-h-[40px] items-center gap-2 px-5 font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#FF4D0D]" />
                  Admin Dashboard
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/collections')}
                className="jog-btn-secondary inline-flex min-h-[40px] items-center px-5 font-sans text-[10.5px] font-semibold tracking-[0.14em] uppercase"
              >
                Collections
              </button>
              <button
                type="button"
                onClick={() => void signOutCustomer()}
                className="inline-flex min-h-[40px] items-center gap-1.5 border border-line px-4 font-sans text-[10.5px] font-semibold tracking-[0.12em] uppercase text-ink-muted transition-colors hover:border-ink hover:text-ink"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-4 pt-24 pb-16 sm:px-6 lg:pt-28">
      <div className="overflow-hidden border border-line bg-paper">
        <div className="h-[2px] w-full bg-[#FF4D0D]" />
        <div className="p-6 sm:p-8">
          <BrandLogo variant="dark" size="md" />
          <p className="type-label mt-4 text-[#C23500]">JOG – John O&apos; Groats</p>
          <h1 className="type-section mt-1.5 text-ink">
            {mode === 'signin'
              ? 'Customer Sign In'
              : mode === 'register'
                ? 'Create Account'
                : 'Reset Password'}
          </h1>
          <p className="mt-2 text-[13.5px] leading-relaxed text-ink-muted">
            Sign in or register to stay connected with JOG. Customer accounts do not grant access to the Admin Dashboard.
          </p>

          <CustomerAuthForm
            defaultMode="signin"
            idPrefix="page-cust"
            onModeChange={setMode}
          />

          <button
            type="button"
            onClick={() => navigate('/')}
            className="mt-5 inline-flex min-h-[36px] items-center gap-1.5 font-sans text-[11px] font-semibold tracking-[0.12em] uppercase text-ink-muted transition-colors hover:text-[#C23500]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Website
          </button>
        </div>
      </div>
    </main>
  );
}
