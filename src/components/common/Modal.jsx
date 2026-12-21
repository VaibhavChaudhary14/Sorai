export default function Modal({ title, onClose, children }) {
  return (
    <div className="absolute inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-3">
      <div className="w-full max-h-[86vh] overflow-y-auto no-scrollbar t-bg border-[3px] t-border rounded-3xl shadow-[6px_6px_0px_var(--shadow)] p-4 animate-pop">
        {title && (
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-serif font-bold text-xl">{title}</h2>
            <button type="button" onClick={onClose} className="w-8 h-8 rounded-xl t-surface neo-btn-sm font-bold">
              ✕
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
