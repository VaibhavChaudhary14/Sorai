import { useState } from 'react';
import { SoraiLogo } from '../../assets/SoraiLogo';
import { BurstMark } from '../../components/common/ScrapbookDoodles';
import { useApp } from '../../context/AppContext';

export default function Auth() {
  const { obAuthMode, setObAuthMode, obDraft, setObDraft, setObStep, signIn, signInWithGoogle, sendPasswordReset, openModal } = useApp();
  const [siEmail, setSiEmail] = useState('');
  const [siPin, setSiPin] = useState('');
  const [showSignupPass, setShowSignupPass] = useState(false);
  const [showSigninPass, setShowSigninPass] = useState(false);
  const [consentChecked, setConsentChecked] = useState(false);

  const handleSignup = (e) => {
    e.preventDefault();
    if (!consentChecked) return;
    setObDraft((prev) => ({
      ...prev,
      name: prev.name.trim(),
      email: prev.email.trim().toLowerCase(),
      pin: prev.pin.trim(),
      consentAcceptedAt: new Date().toISOString(),
      ageConfirmed: true,
    }));
    setObStep(2);
  };

  const handleSignin = (e) => {
    e.preventDefault();
    signIn(siEmail, siPin);
  };

  return (
    <div className="space-y-4 animate-pop pb-3">
      <div className="flex flex-col items-center text-center pt-1 pb-1">
        <SoraiLogo className="w-40 h-44" showSparkle={true} animated={true} />
        <h1 className="font-serif font-bold text-[26px] leading-[1.15] mt-1">
          Hi, I&apos;m <span className="editorial-italic inline-flex items-center gap-0.5" style={{ color: 'var(--accent-1)' }}>
            Sorai
            <BurstMark color="var(--accent-2)" className="w-4 h-4 -mt-3" />
          </span>
        </h1>
        <p className="text-xs font-bold t-muted mt-1 leading-snug max-w-[260px]">
          Habits, money, trips, and vision boards. Ready to start?
        </p>
      </div>

      <button
        type="button"
        onClick={signInWithGoogle}
        className="w-full py-3.5 px-4 rounded-xl t-a2 border-[3px] t-border shadow-[5px_5px_0px_var(--shadow)] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[6px_6px_0px_var(--shadow)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-[2px_2px_0px_var(--shadow)] transition-all font-display font-black text-sm uppercase tracking-wide flex items-center justify-center gap-2.5 cursor-pointer select-none"
      >
        <span className="w-6 h-6 rounded-md t-surface border-2 t-border shadow-[1.5px_1.5px_0px_var(--shadow)] flex items-center justify-center shrink-0">
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
        </span>
        <span>Continue with Google</span>
        <span aria-hidden="true">→</span>
      </button>

      <div className="flex items-center gap-2.5 px-1">
        <div className="flex-1 h-[2px] bg-[var(--border)] opacity-30" />
        <span className="text-[10px] font-display font-bold uppercase tracking-widest t-muted">or with email</span>
        <div className="flex-1 h-[2px] bg-[var(--border)] opacity-30" />
      </div>

      <div className="p-1 t-surface border-2 t-border rounded-full grid grid-cols-2 gap-1 shadow-[2px_2px_0px_var(--shadow)]">
        <button
          type="button"
          onClick={() => setObAuthMode('signup')}
          className={`py-2 rounded-full font-display font-bold text-xs transition-all ${
            obAuthMode === 'signup' ? 't-a1 border-2 t-border shadow-[1.5px_1.5px_0px_var(--shadow)]' : 't-muted'
          }`}
        >
          ✨ Sign Up
        </button>
        <button
          type="button"
          onClick={() => setObAuthMode('signin')}
          className={`py-2 rounded-full font-display font-bold text-xs transition-all ${
            obAuthMode === 'signin' ? 't-a2 border-2 t-border shadow-[1.5px_1.5px_0px_var(--shadow)]' : 't-muted'
          }`}
        >
          🔑 Sign In
        </button>
      </div>

      {obAuthMode === 'signup' ? (
        <form onSubmit={handleSignup} className="neo-sketch rounded-3xl t-surface p-4 space-y-3">
          <div>
            <label htmlFor="signup-name" className="block text-[11px] font-display font-bold uppercase mb-1">What&apos;s your name?</label>
            <input
              id="signup-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              value={obDraft.name}
              onChange={(e) => setObDraft((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="e.g., Aarav, Maya, Sam"
              className="w-full px-3.5 py-2.5 rounded-full neo-input text-xs font-bold"
            />
          </div>
          <div>
            <label htmlFor="signup-email" className="block text-[11px] font-display font-bold uppercase mb-1">Email</label>
            <input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={obDraft.email}
              onChange={(e) => setObDraft((prev) => ({ ...prev, email: e.target.value }))}
              placeholder="e.g., maya@hello.com"
              className="w-full px-3.5 py-2.5 rounded-full neo-input text-xs font-bold"
            />
          </div>
          <div>
            <label htmlFor="signup-password" className="block text-[11px] font-display font-bold uppercase mb-1">Password (min 8 chars)</label>
            <div className="relative">
              <input
                id="signup-password"
                name="password"
                type={showSignupPass ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={8}
                value={obDraft.pin}
                onChange={(e) => setObDraft((prev) => ({ ...prev, pin: e.target.value }))}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 pr-16 rounded-full neo-input text-xs font-bold"
              />
              <button
                type="button"
                onClick={() => setShowSignupPass((v) => !v)}
                aria-label={showSignupPass ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-full text-[10px] font-display font-bold uppercase t-muted hover:t-ink"
              >
                {showSignupPass ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
          <label htmlFor="signup-consent" className="flex items-start gap-2 text-[11px] font-medium t-muted cursor-pointer">
            <input
              id="signup-consent"
              name="consent"
              type="checkbox"
              required
              checked={consentChecked}
              onChange={(e) => setConsentChecked(e.target.checked)}
              className="mt-0.5"
            />
            <span>
              I agree to the{' '}
              <button
                type="button"
                onClick={() => openModal('privacy')}
                className="underline font-bold t-ink"
              >
                Privacy Notice &amp; Terms
              </button>
              .
            </span>
          </label>
          <button type="submit" className="w-full py-3 rounded-full t-a1 neo-btn font-display font-bold text-sm">
            Continue →
          </button>
        </form>
      ) : (
        <form onSubmit={handleSignin} className="neo-sketch rounded-3xl t-surface p-4 space-y-3">
          <div>
            <label htmlFor="signin-email" className="block text-[11px] font-display font-bold uppercase mb-1">Email</label>
            <input
              id="signin-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={siEmail}
              onChange={(e) => setSiEmail(e.target.value)}
              placeholder="your@email.com"
              className="w-full px-3.5 py-2.5 rounded-full neo-input text-xs font-bold"
            />
          </div>
          <div>
            <label htmlFor="signin-password" className="block text-[11px] font-display font-bold uppercase mb-1">Password</label>
            <div className="relative">
              <input
                id="signin-password"
                name="password"
                type={showSigninPass ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={siPin}
                onChange={(e) => setSiPin(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 pr-16 rounded-full neo-input text-xs font-bold"
              />
              <button
                type="button"
                onClick={() => setShowSigninPass((v) => !v)}
                aria-label={showSigninPass ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-full text-[10px] font-display font-bold uppercase t-muted hover:t-ink"
              >
                {showSigninPass ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
          <button type="submit" className="w-full py-3 rounded-full t-a2 neo-btn font-display font-bold text-sm">
            Sign In to My World →
          </button>
          <button
            type="button"
            onClick={() => sendPasswordReset(siEmail)}
            className="w-full text-center text-[11px] font-display font-bold underline t-muted"
          >
            Forgot password? Send reset email
          </button>
        </form>
      )}
    </div>
  );
}
