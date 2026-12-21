export default function PetAccessories({ accessory = 'none' }) {
  if (accessory === 'glasses') {
    return (
      <>
        <rect x="19" y="27" width="11" height="8" rx="3" fill="rgba(124,198,254,0.35)" stroke="#18181B" strokeWidth="2" />
        <rect x="34" y="27" width="11" height="8" rx="3" fill="rgba(124,198,254,0.35)" stroke="#18181B" strokeWidth="2" />
        <path d="M30 31H34" stroke="#18181B" strokeWidth="2" />
      </>
    );
  }
  if (accessory === 'crown') {
    return <path d="M22 15L24 5L32 11L40 5L42 15Z" fill="#FFD84D" stroke="#18181B" strokeWidth="2" strokeLinejoin="round" />;
  }
  if (accessory === 'sprout') {
    return (
      <>
        <path d="M32 15V7" stroke="#18181B" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="27" cy="8" rx="4.5" ry="2.5" transform="rotate(-25 27 8)" fill="#7ED957" stroke="#18181B" strokeWidth="1.8" />
        <ellipse cx="37" cy="8" rx="4.5" ry="2.5" transform="rotate(25 37 8)" fill="#7ED957" stroke="#18181B" strokeWidth="1.8" />
      </>
    );
  }
  if (accessory === 'scarf') {
    return (
      <>
        <rect x="17" y="47" width="30" height="7" rx="3.5" fill="#FF6B5B" stroke="#18181B" strokeWidth="2" />
        <rect x="37" y="51" width="7" height="10" rx="2.5" fill="#FFD84D" stroke="#18181B" strokeWidth="2" />
      </>
    );
  }
  if (accessory === 'headphones') {
    return (
      <>
        <path d="M12 31C12 16 21 8 32 8C43 8 52 16 52 31" stroke="#18181B" strokeWidth="3" fill="none" />
        <rect x="7" y="27" width="7" height="13" rx="3.5" fill="#7CC6FE" stroke="#18181B" strokeWidth="2" />
        <rect x="50" y="27" width="7" height="13" rx="3.5" fill="#7CC6FE" stroke="#18181B" strokeWidth="2" />
      </>
    );
  }
  if (accessory === 'bowtie') {
    return (
      <>
        <path d="M23 47L32 51L23 55Z" fill="#FF7EB6" stroke="#18181B" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M41 47L32 51L41 55Z" fill="#FF7EB6" stroke="#18181B" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="32" cy="51" r="2.5" fill="#FFD84D" stroke="#18181B" strokeWidth="1.8" />
      </>
    );
  }
  return null;
}
