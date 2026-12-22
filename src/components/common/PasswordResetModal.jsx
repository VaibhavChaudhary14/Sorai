import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import Modal from './Modal';

export default function PasswordResetModal() {
  const { updatePassword, closeModal } = useApp();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 8 || password !== confirm) return;
    setSubmitting(true);
    await updatePassword(password);
    setSubmitting(false);
  };

  return (
    <Modal title="Set New Password 🔐" onClose={closeModal}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-[11px] font-display font-bold uppercase mb-1">New Password (min 8 chars)</label>
          <div className="relative">
            <input
              type={showPass ? 'text' : 'password'}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 pr-16 rounded-full neo-input text-xs font-bold"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              aria-label={showPass ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-full text-[10px] font-display font-bold uppercase t-muted hover:t-ink"
            >
              {showPass ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>
        <div>
          <label className="block text-[11px] font-display font-bold uppercase mb-1">Confirm Password</label>
          <input
            type={showPass ? 'text' : 'password'}
            required
            minLength={8}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="••••••••"
            className="w-full px-3.5 py-2.5 rounded-full neo-input text-xs font-bold"
          />
        </div>
        {confirm && password !== confirm && (
          <p className="text-[11px] font-bold text-red-600">Passwords do not match.</p>
        )}
        <button
          type="submit"
          disabled={submitting || password.length < 8 || password !== confirm}
          className="w-full py-2.5 rounded-full t-a2 neo-btn font-display font-bold text-sm disabled:opacity-60"
        >
          {submitting ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </Modal>
  );
}
