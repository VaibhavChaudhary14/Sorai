export default function BrutalCard({ children, className = '', small = false, ...props }) {
  const base = small ? 'neo-card-sm' : 'neo-card';
  return (
    <div className={`${base} ${className}`} {...props}>
      {children}
    </div>
  );
}
