import { useTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';
import Modal from './Modal';

export default function ThemesModal() {
  const { state, updateState, closeModal } = useApp();
  const { themes, applyTheme } = useTheme();
  const cur = state.theme || 'cream';

  return (
    <Modal title="Choose Your Theme 🎨" onClose={closeModal}>
      <div className="grid grid-cols-2 gap-2.5 mb-3">
        {themes.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              applyTheme(t.id);
              updateState({ theme: t.id });
            }}
            className={`p-3 rounded-2xl border-[1.5px] t-border text-left ${
              cur === t.id ? 'shadow-[2px_2px_0px_var(--shadow)] -translate-y-0.5' : 'opacity-85'
            }`}
            style={{ background: t.bg, color: t.mode === 'Dark' ? '#F5F2EB' : '#18181B' }}
          >
            <div className="flex justify-between items-center mb-1.5">
              <span className="px-1.5 py-0.5 rounded-full text-[9px] font-display font-bold uppercase border border-current">
                {t.mode}
              </span>
              {cur === t.id && <span className="text-xs font-bold">✓</span>}
            </div>
            <div className="font-display font-bold text-xs mb-2">{t.name}</div>
            <div className="flex gap-1.5">
              <span className="w-3.5 h-3.5 rounded-full border border-current" style={{ background: t.dot }} />
              <span className="w-3.5 h-3.5 rounded-full border border-current" style={{ background: t.dot2 }} />
              <span className="w-3.5 h-3.5 rounded-full border border-current" style={{ background: t.dot3 }} />
            </div>
          </button>
        ))}
      </div>
    </Modal>
  );
}
