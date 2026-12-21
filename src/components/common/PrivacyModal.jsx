import { useApp } from '../../context/AppContext';
import Modal from './Modal';

export default function PrivacyModal() {
  const { closeModal } = useApp();

  return (
    <Modal title="Privacy, Terms & Security 🔒" onClose={closeModal}>
      <div className="space-y-3 text-xs leading-relaxed">
        <div className="p-3 rounded-2xl t-surface-2 border-2 t-border space-y-1">
          <div className="font-display font-bold uppercase text-[10px]">1. What We Collect &amp; Why</div>
          <p className="t-muted font-medium">
            Sorai stores your email, display name, pet customization, morning reflection time, habits, tasks, budget entries, trips, and vision board items solely to run your personal workspace.
          </p>
        </div>

        <div className="p-3 rounded-2xl t-surface-2 border-2 t-border space-y-1">
          <div className="font-display font-bold uppercase text-[10px]">2. Storage &amp; Sub-Processors</div>
          <p className="t-muted font-medium">
            Data is encrypted in transit (HTTPS/TLS) and at rest. Sub-processors: <strong>Supabase</strong> (auth &amp; Postgres database), <strong>Vercel</strong> (web hosting), <strong>NVIDIA NIM</strong> (pet reflections), and <strong>Resend</strong> (account &amp; reflection emails).
          </p>
        </div>

        <div className="p-3 rounded-2xl t-surface-2 border-2 t-border space-y-1">
          <div className="font-display font-bold uppercase text-[10px]">3. Your Rights (DPDP Act 2025 / GDPR)</div>
          <p className="t-muted font-medium">
            Users under the age of digital consent in their region must have parent or guardian permission to create an account. You can access, edit, export (JSON), or permanently delete your account and all cloud records anytime inside <strong>Pet House</strong>.
          </p>
        </div>

        <div className="p-3 rounded-2xl t-surface-2 border-2 t-border space-y-1">
          <div className="font-display font-bold uppercase text-[10px]">4. Privacy &amp; Security Contact</div>
          <p className="t-muted font-medium">
            Privacy grievances &amp; security reports: <strong>vaibhav14ry@gmail.com</strong> (reply-to) or <strong>security@sorai.app</strong>.
          </p>
        </div>
      </div>
    </Modal>
  );
}
