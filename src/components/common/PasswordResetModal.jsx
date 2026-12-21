import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import Modal from './Modal';

export default function PasswordResetModal() {
  const { updatePassword, closeModal } = useApp();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6 || password !== confirm) return;
    setSubmitting(true);
    await updatePassword(password);
    setSubmitting(false);
  };

  return (
    <Modal title="Set New Password 🔐" onClose={closeModal}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-[11px] font-display font-bold uppercase mb-1">New Password (min 6 chars)</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••"
            className="w-full px-3.5 py-2.5 rounded-full neo-input text-xs font-bold"
          />
        </div>
        <div>
          <label className="block text-[11px] font-display font-bold uppercase mb-1">Confirm Password</label>
          <input
            type="password"
            required
            minLength={6}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="••••••"
            className="w-full px-3.5 py-2.5 rounded-full neo-input text-xs font-bold"
          />
        </div>
        {confirm && password !== confirm && (
          <p className="text-[11px] font-bold text-red-600">Passwords do not match.</p>
        )}
        <button
          type="submit"
          disabled={submitting || password.length < 6 || password !== confirm}
          className="w-full py-2.5 rounded-full t-a2 neo-btn font-display font-bold text-sm disabled:opacity-60"
        >
          {submitting ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </Modal>
  );
}
