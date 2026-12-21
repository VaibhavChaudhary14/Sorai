import { useState } from 'react';
import { PetAvatar } from '../../assets/pets';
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
    <div className="space-y-4 animate-pop">
      <div className="neo-card rounded-3xl t-a2 p-5 text-center relative overflow-hidden">
        <div className="flex justify-center mb-2">
          <PetAvatar species="pip" accessory="crown" sizeClass="w-20 h-20" />
        </div>
        <h1 className="font-serif font-bold text-3xl leading-tight">Welcome to DoodleDaily!</h1>
        <p className="text-xs font-bold opacity-85 mt-1">
          Short news, habits, money, trips, vision boards &amp; your own AI pocket pet.
        </p>
      </div>

      {/* Sign Up / Sign In Toggle */}
      <div className="p-1 t-surface border-2 t-border rounded-2xl grid grid-cols-2 gap-1">
        <button
          type="button"
          onClick={() => setObAuthMode('signup')}
          className={`py-2 rounded-xl font-display font-bold text-xs ${
            obAuthMode === 'signup' ? 't-a1 border-2 t-border shadow-[2px_2px_0px_var(--shadow)]' : 't-muted'
          }`}
        >
          ✨ Sign Up
        </button>
        <button
          type="button"
          onClick={() => setObAuthMode('signin')}
          className={`py-2 rounded-xl font-display font-bold text-xs ${
            obAuthMode === 'signin' ? 't-a4 border-2 t-border shadow-[2px_2px_0px_var(--shadow)]' : 't-muted'
          }`}
        >
          🔑 Sign In
        </button>
      </div>

      {obAuthMode === 'signup' ? (
        <form onSubmit={handleSignup} className="neo-card rounded-3xl t-surface p-4 space-y-3">
          <div>
            <label className="block text-[11px] font-display font-bold uppercase mb-1">Your Name / Nickname</label>
            <input
              type="text"
              required
              value={obDraft.name}
              onChange={(e) => setObDraft((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="e.g., Aarav, Maya, Sam"
              className="w-full px-3 py-2.5 rounded-xl neo-input text-xs font-bold"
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
              className="w-full px-3 py-2.5 rounded-xl neo-input text-xs font-bold"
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
              className="w-full px-3 py-2.5 rounded-xl neo-input text-xs font-bold"
            />
          </div>
          <button type="submit" className="w-full py-3 rounded-2xl t-a1 neo-btn font-display font-bold text-sm">
            Let&apos;s Adopt Your Pet →
          </button>
        </form>
      ) : (
        <form onSubmit={handleSignin} className="neo-card rounded-3xl t-surface p-4 space-y-3">
          <div>
            <label className="block text-[11px] font-display font-bold uppercase mb-1">Saved Email or Handle</label>
            <input
              type="text"
              required
              value={siEmail}
              onChange={(e) => setSiEmail(e.target.value)}
              placeholder="your@email.com"
              className="w-full px-3 py-2.5 rounded-xl neo-input text-xs font-bold"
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
              className="w-full px-3 py-2.5 rounded-xl neo-input text-xs font-bold"
            />
          </div>
          <button type="submit" className="w-full py-3 rounded-2xl t-a4 neo-btn font-display font-bold text-sm">
            Sign In to My World →
          </button>
        </form>
      )}

      <button
        type="button"
        onClick={quickDemoLogin}
        className="w-full py-2.5 rounded-2xl t-surface-2 neo-btn-sm font-display font-bold text-xs"
      >
        ⚡ Quick Demo Login (Explore Instantly)
      </button>
    </div>
  );
}
