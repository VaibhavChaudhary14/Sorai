import { NEWS_CATEGORIES } from '../../data/news';
import { useApp } from '../../context/AppContext';
import Modal from './Modal';

export default function FieldsModal() {
  const { state, toggleMyField, closeModal } = useApp();
  const selectable = NEWS_CATEGORIES.filter((c) => !['All', 'Saved', 'My Fields'].includes(c.id));

  return (
    <Modal title="Pin Your News Fields 📌" onClose={closeModal}>
      <div className="flex flex-wrap gap-2 mb-4">
        {selectable.map((c) => {
          const on = state.myFields.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => toggleMyField(c.id)}
              className={`px-3 py-1.5 rounded-full border-2 t-border font-display font-bold text-xs ${
                on ? `${c.acc} shadow-[2px_2px_0px_var(--shadow)]` : 't-surface t-muted'
              }`}
            >
              {c.icon} {c.label} {on ? '✓' : '+'}
            </button>
          );
        })}
      </div>
      <button type="button" onClick={closeModal} className="w-full py-2.5 rounded-2xl t-a2 neo-btn font-display font-bold text-sm">
        Done
      </button>
    </Modal>
  );
}
