/* Shared hand-drawn stationery, doodle, scallop, blob & progress motifs */

export function SquiggleMark({ color = 'var(--accent-2)', className = 'w-11 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 60 24" fill="none" aria-hidden="true">
      <path
        d="M4 15C10 6 16 19 23 9C30 3 36 19 43 10C48 5 52 16 56 11"
        stroke={color}
        strokeWidth="4.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BurstMark({ color = 'var(--accent-2)', className = 'w-5 h-5' }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M6 15L14 7" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M12 20L24 12" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M18 25L26 21" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

export function ScallopEdge({ fill = 'var(--surface)', className = 'w-full h-4' }) {
  return (
    <svg className={`block ${className}`} viewBox="0 0 240 20" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M0,20 L0,6 Q10,16 20,6 Q30,16 40,6 Q50,16 60,6 Q70,16 80,6 Q90,16 100,6 Q110,16 120,6 Q130,16 140,6 Q150,16 160,6 Q170,16 180,6 Q190,16 200,6 Q210,16 220,6 Q230,16 240,6 L240,20 Z"
        fill={fill}
      />
      <path
        d="M0,6 Q10,16 20,6 Q30,16 40,6 Q50,16 60,6 Q70,16 80,6 Q90,16 100,6 Q110,16 120,6 Q130,16 140,6 Q150,16 160,6 Q170,16 180,6 Q190,16 200,6 Q210,16 220,6 Q230,16 240,6"
        fill="none"
        stroke="var(--border)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BlobBackdrop({ fill = 'var(--ink)', className = 'w-full h-24' }) {
  return (
    <svg className={`block pointer-events-none ${className}`} viewBox="0 0 360 110" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M0,0 L360,0 L360,64 C320,96 280,44 238,76 C198,108 164,52 122,82 C82,110 42,60 0,88 Z"
        fill={fill}
      />
    </svg>
  );
}

export function ProgressRing({ percent = 0, size = 64, stroke = 7, color = 'var(--accent-1)' }) {
  const borderW = 2.4;
  const pad = 2; // Keeps the outer ink circle cleanly inside the viewBox with zero flat edges
  const outerR = size / 2 - borderW / 2 - pad;
  const trackR = outerR - borderW / 2 - stroke / 2;
  const innerFillR = trackR - stroke / 2;
  const circumference = 2 * Math.PI * trackR;
  const clamped = Math.max(0, Math.min(100, percent));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="block -rotate-90"
        aria-label={`${clamped}% complete`}
      >
        {/* Crisp outer ink ring + cream background */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={outerR}
          fill="var(--surface-2)"
          stroke="var(--border)"
          strokeWidth={borderW}
        />
        {/* Clean inner center disc */}
        <circle cx={size / 2} cy={size / 2} r={Math.max(innerFillR, 0)} fill="var(--surface)" />
        {/* Rounded progress arc */}
        {clamped > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={trackR}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.35s ease' }}
          />
        )}
      </svg>
      <span className="absolute font-display font-bold text-[12px] tabular-nums leading-none t-ink">{clamped}%</span>
    </div>
  );
}

export function PostageStamp({ top = 'SORAI', bottom = '★', className = '' }) {
  return (
    <div
      className={`stamp-badge w-12 h-12 flex flex-col items-center justify-center text-[8px] font-display font-bold leading-tight uppercase select-none ${className}`}
    >
      <span>{top}</span>
      <span className="text-[11px]">{bottom}</span>
    </div>
  );
}

export function SparkleStar({ color = 'var(--accent-2)', className = 'w-6 h-6' }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path
        d="M20 4C21 14 26 19 36 20C26 21 21 26 20 36C19 26 14 21 4 20C14 19 19 14 20 4Z"
        fill={color}
        stroke="var(--border)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
