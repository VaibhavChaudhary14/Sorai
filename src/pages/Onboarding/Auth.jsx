import { useState } from 'react';
import { SoraiLogo } from '../../assets/SoraiLogo';
import { BurstMark } from '../../components/common/ScrapbookDoodles';
import { useApp } from '../../context/AppContext';

export default function Auth() {
  const { obAuthMode, setObAuthMode, obDraft, setObDraft, setObStep, signIn, quickDemoLogin } = useApp();
  const [siEmail, setSiEmail] = useState('');
  const [siPin, setSiPin] = useState('');

  const handleSignup = (e) => {
    e.preventDefault();
    setObDraft((prev) => ({
      ...prev,
      name: prev.name.trim(),
      email: prev.email.trim().toLowerCase(),
      pin: prev.pin.trim(),
    }));
    setObStep(2);
  };

  const handleSignin = (e) => {
    e.preventDefault();
    signIn(siEmail, siPin);
  };

  return (
    <div className="space-y-4 animate-pop pb-3">
      {/* Frame 3 of the Aptivo moodboard: giant animated Sorai flower centered on warm cream */}
      <div className="flex flex-col items-center text-center pt-1 pb-1">
        <SoraiLogo className="w-40 h-44" showSparkle={true} animated={true} />
        <h1 className="font-serif font-bold text-[26px] leading-[1.15] mt-1">
          Hi, I&apos;m <span className="editorial-italic inline-flex items-center gap-0.5" style={{ color: 'var(--accent-1)' }}>
            Sorai
            <BurstMark color="var(--accent-2)" className="w-4 h-4 -mt-3" />
          </span>
        </h1>
        <p className="text-xs font-bold t-muted mt-1 leading-snug max-w-[260px]">
          Short news, habits, money, trips &amp; vision boards — ready to bloom?
        </p>
      </div>

      {/* Sign Up / Sign In Toggle */}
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
            <label className="block text-[11px] font-display font-bold uppercase mb-1">What&apos;s your name?</label>
            <input
              type="text"
              required
              value={obDraft.name}
              onChange={(e) => setObDraft((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="e.g., Aarav, Maya, Sam"
              className="w-full px-3.5 py-2.5 rounded-full neo-input text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-display font-bold uppercase mb-1">Email or Handle</label>
            <input
              type="text"
              required
              value={obDraft.email}
              onChange={(e) => setObDraft((prev) => ({ ...prev, email: e.target.value }))}
              placeholder="e.g., maya@hello.com"
              className="w-full px-3.5 py-2.5 rounded-full neo-input text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-display font-bold uppercase mb-1">Quick 4-Digit PIN or Password</label>
            <input
              type="password"
              required
              minLength={4}
              value={obDraft.pin}
              onChange={(e) => setObDraft((prev) => ({ ...prev, pin: e.target.value }))}
              placeholder="••••"
              className="w-full px-3.5 py-2.5 rounded-full neo-input text-xs font-bold"
            />
          </div>
          <button type="submit" className="w-full py-3 rounded-full t-a1 neo-btn font-display font-bold text-sm">
            Continue →
          </button>
        </form>
      ) : (
        <form onSubmit={handleSignin} className="neo-sketch rounded-3xl t-surface p-4 space-y-3">
          <div>
            <label className="block text-[11px] font-display font-bold uppercase mb-1">Saved Email or Handle</label>
            <input
              type="text"
              required
              value={siEmail}
              onChange={(e) => setSiEmail(e.target.value)}
              placeholder="your@email.com"
              className="w-full px-3.5 py-2.5 rounded-full neo-input text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-display font-bold uppercase mb-1">PIN / Password</label>
            <input
              type="password"
              required
              value={siPin}
              onChange={(e) => setSiPin(e.target.value)}
              placeholder="••••"
              className="w-full px-3.5 py-2.5 rounded-full neo-input text-xs font-bold"
            />
          </div>
          <button type="submit" className="w-full py-3 rounded-full t-a2 neo-btn font-display font-bold text-sm">
            Sign In to My World →
          </button>
        </form>
      )}

      <button
        type="button"
        onClick={quickDemoLogin}
        className="w-full py-2.5 rounded-full t-surface-2 neo-btn-sm font-display font-bold text-xs"
      >
        ⚡ Quick Demo Login (Explore Instantly)
      </button>
    </div>
  );
}
