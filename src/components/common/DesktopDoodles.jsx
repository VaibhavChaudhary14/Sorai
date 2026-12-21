export default function DesktopDoodles() {
  return (
    <div className="hidden md:block fixed inset-0 pointer-events-none overflow-hidden z-0">
      <svg className="absolute top-10 left-12 w-16 h-16 animate-float" viewBox="-2 -2 68 68" fill="none">
        <path
          d="M32 4L39.5 23.5L60 26L44.5 39.5L49 60L32 49L15 60L19.5 39.5L4 26L24.5 23.5L32 4Z"
          fill="var(--accent-2)"
          stroke="var(--border)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
      <svg className="absolute top-1/2 left-10 w-24 h-16 animate-float" style={{ animationDelay: '1.1s' }} viewBox="0 -6 100 62" fill="none">
        <path d="M6 34C18 10 30 42 44 22C58 2 70 42 94 16" stroke="var(--accent-1)" strokeWidth="7" strokeLinecap="round" />
        <path d="M6 34C18 10 30 42 44 22C58 2 70 42 94 16" stroke="var(--border)" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <div
        className="absolute bottom-14 left-14 px-3 py-1.5 t-a3 border-[2.5px] t-border rounded-2xl shadow-[3px_3px_0px_var(--shadow)] -rotate-6 animate-float"
        style={{ animationDelay: '0.4s' }}
      >
        <span className="font-hand text-xl font-bold">dream big ✨</span>
      </div>
      <svg className="absolute top-16 right-16 w-14 h-14 animate-float" style={{ animationDelay: '0.7s' }} viewBox="-2 -2 64 64" fill="none">
        <path
          d="M30 4C31 20 40 29 56 30C40 31 31 40 30 56C29 40 20 31 4 30C20 29 29 20 30 4Z"
          fill="var(--accent-5)"
          stroke="var(--border)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
      <div
        className="absolute top-1/2 right-10 px-3 py-1.5 t-a2 border-[2.5px] t-border rounded-2xl shadow-[3px_3px_0px_var(--shadow)] rotate-6 animate-float"
        style={{ animationDelay: '1.4s' }}
      >
        <span className="font-hand text-xl font-bold">🐾 buddy mode!</span>
      </div>
      <svg className="absolute bottom-16 right-16 w-16 h-16 animate-float" style={{ animationDelay: '1.7s' }} viewBox="-2 -2 68 68" fill="none">
        <circle cx="32" cy="16" r="10" fill="var(--accent-3)" stroke="var(--border)" strokeWidth="2.5" />
        <circle cx="48" cy="32" r="10" fill="var(--accent-3)" stroke="var(--border)" strokeWidth="2.5" />
        <circle cx="32" cy="48" r="10" fill="var(--accent-3)" stroke="var(--border)" strokeWidth="2.5" />
        <circle cx="16" cy="32" r="10" fill="var(--accent-3)" stroke="var(--border)" strokeWidth="2.5" />
        <circle cx="32" cy="32" r="9" fill="var(--accent-2)" stroke="var(--border)" strokeWidth="2.5" />
      </svg>
    </div>
  );
}
