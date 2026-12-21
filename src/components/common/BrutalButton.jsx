export default function BrutalButton({ children, className = '', small = false, type = 'button', ...props }) {
  const base = small ? 'neo-btn-sm' : 'neo-btn';
  return (
    <button type={type} className={`${base} ${className}`} {...props}>
      {children}
    </button>
  );
}
