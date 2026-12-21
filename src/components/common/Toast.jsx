export default function Toast({ message }) {
  if (!message) return null;
  return (
    <div
      id="toast"
      className="fixed sm:absolute top-16 left-1/2 -translate-x-1/2 z-[80] px-4 py-2 rounded-2xl t-a2 border-2 t-border shadow-[3px_3px_0px_var(--shadow)] text-xs font-display font-bold whitespace-nowrap animate-pop"
    >
      {message}
    </div>
  );
}
