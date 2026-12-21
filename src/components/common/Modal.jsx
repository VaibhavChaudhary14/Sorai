import { useEffect } from 'react';

export default function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Dialog'}
      className="absolute inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-3"
    >
      <div className="w-full max-h-[86vh] overflow-y-auto no-scrollbar t-bg border-[2.5px] t-border rounded-[28px] shadow-[5px_5px_0px_var(--accent-2),7px_7px_0px_var(--shadow)] p-4 animate-pop">
        {title && (
          <div className="flex items-center justify-between mb-3 pb-2.5 border-b-2 border-dashed t-border">
            <h2 className="font-serif font-bold text-xl">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="w-8 h-8 rounded-full t-surface neo-btn-sm font-bold flex items-center justify-center"
            >
              ✕
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
