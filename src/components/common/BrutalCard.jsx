import PinnedCard from './PinnedCard';

export default function BrutalCard({ children, className = '', small = false, pin = 'left', ...props }) {
  return (
    <PinnedCard small={small} pin={pin} className={className} {...props}>
      {children}
    </PinnedCard>
  );
}
