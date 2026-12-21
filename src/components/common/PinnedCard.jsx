import { useCallback, useEffect, useRef, useState } from 'react';
import { SORAI_COLORS } from '../../assets/SoraiLogo';

// Ordered strictly from the Sorai flower emblem palette
export const LOGO_STICK_PALETTE = [
  SORAI_COLORS.coral,
  SORAI_COLORS.yellow,
  SORAI_COLORS.coralLight,
  SORAI_COLORS.cream,
];

export const LOGO_STICK_MAP = {
  coral: SORAI_COLORS.coral,
  yellow: SORAI_COLORS.yellow,
  coralLight: SORAI_COLORS.coralLight,
  cream: SORAI_COLORS.cream,
};

function resolveStickColor(color, index = 0) {
  if (!color) return LOGO_STICK_PALETTE[index % LOGO_STICK_PALETTE.length];
  return LOGO_STICK_MAP[color] || color;
}

/**
 * Small hand-drawn pin/staple stick anchored with a tiny ink hole ring
 */
export function StickPin({
  color = SORAI_COLORS.coral,
  orientation = 'vertical',
  angle = 0,
  swinging = false,
  className = '',
  delay = 0,
}) {
  const isHoriz = orientation === 'horizontal';
  return (
    <span aria-hidden="true" className={`pointer-events-none select-none absolute z-30 ${className}`}>
      <span
        className={`flex items-center justify-center ${
          isHoriz ? 'flex-row' : 'flex-col'
        } ${swinging ? 'stick-wiggle' : 'stick-idle'}`}
        style={{
          '--stick-rot': `${angle}deg`,
          animationDelay: swinging ? '0s' : `${delay}s`,
          transformOrigin: isHoriz ? 'left center' : 'center bottom',
        }}
      >
        {isHoriz ? (
          <>
            <span
              className="w-2.5 h-2.5 rounded-full border-[1.8px] t-border shrink-0"
              style={{ backgroundColor: color }}
            />
            <span
              className="-ml-1 w-5 h-[5.5px] rounded-full border-[1.8px] t-border shadow-[0.8px_1px_0px_var(--shadow)]"
              style={{ backgroundColor: color }}
            />
          </>
        ) : (
          <>
            <span
              className="w-[5.5px] h-5 rounded-full border-[1.8px] t-border shadow-[0.8px_1px_0px_var(--shadow)]"
              style={{ backgroundColor: color }}
            />
            <span
              className="-mt-1 w-2.5 h-2.5 rounded-full border-[1.8px] t-border shrink-0"
              style={{ backgroundColor: SORAI_COLORS.highlight }}
            />
          </>
        )}
      </span>
    </span>
  );
}

/**
 * Vertical staple connector stick joining two stacked cards (Screen 2 reference)
 */
export function LinkStick({
  leftColor = SORAI_COLORS.coral,
  rightColor = SORAI_COLORS.yellow,
  className = '',
}) {
  return (
    <div
      aria-hidden="true"
      className={`relative flex items-center justify-between px-7 -my-2.5 h-7 pointer-events-none z-20 ${className}`}
    >
      {[leftColor, rightColor].map((c, idx) => (
        <div key={idx} className="relative flex flex-col items-center h-full justify-between">
          <span className="w-2.5 h-2.5 rounded-full border-[1.8px] t-border t-surface" />
          <div
            className="relative w-[6px] flex-1 -my-1 rounded-full border-[1.8px] t-border stick-pulse overflow-hidden"
            style={{ backgroundColor: c, animationDelay: `${idx * 0.4}s` }}
          >
            <span
              className="stick-slide-dot absolute left-0 right-0 top-0 h-2 rounded-full"
              style={{ backgroundColor: SORAI_COLORS.highlight, animationDelay: `${idx * 0.7}s` }}
            />
          </div>
          <span className="w-2.5 h-2.5 rounded-full border-[1.8px] t-border t-surface" />
        </div>
      ))}
    </div>
  );
}

/**
 * Animated small Sorai logo-colored sticks radiating near section titles
 */
export function LogoSticksCluster({ className = '' }) {
  const sticks = [
    { color: SORAI_COLORS.coral, rot: -28, h: 12, delay: 0 },
    { color: SORAI_COLORS.yellow, rot: 4, h: 15, delay: 0.25 },
    { color: SORAI_COLORS.coralLight, rot: 34, h: 10, delay: 0.5 },
  ];
  return (
    <span aria-hidden="true" className={`inline-flex items-end gap-[3px] pointer-events-none select-none ${className}`}>
      {sticks.map((s, i) => (
        <span
          key={i}
          className="inline-block w-[4.5px] rounded-full border-[1.5px] t-border stick-float"
          style={{
            height: `${s.h}px`,
            backgroundColor: s.color,
            '--stick-rot': `${s.rot}deg`,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}
    </span>
  );
}

/**
 * Curved multi-band Sorai logo arc rail down the left side of stacked card lists (Screen 3 reference)
 */
export function LogoArcRail({ children, className = '' }) {
  return (
    <div className={`relative pl-5 ${className}`}>
      <svg
        aria-hidden="true"
        viewBox="0 0 36 400"
        preserveAspectRatio="none"
        className="pointer-events-none select-none absolute left-0 top-2 bottom-2 w-8 h-[calc(100%-16px)] z-0 overflow-visible"
      >
        <path
          d="M 2 6 Q 28 200 2 394"
          fill="none"
          stroke={SORAI_COLORS.ink}
          strokeWidth="13"
          strokeLinecap="round"
          className="arc-draw"
          opacity="0.12"
        />
        <path
          d="M 2 6 Q 28 200 2 394"
          fill="none"
          stroke={SORAI_COLORS.coral}
          strokeWidth="5.5"
          strokeLinecap="round"
          className="arc-draw"
        />
        <path
          d="M 8 18 Q 31 200 8 382"
          fill="none"
          stroke={SORAI_COLORS.yellow}
          strokeWidth="4.5"
          strokeLinecap="round"
          className="arc-draw"
          style={{ animationDelay: '0.12s' }}
        />
        <path
          d="M 14 34 Q 34 200 14 366"
          fill="none"
          stroke={SORAI_COLORS.coralLight}
          strokeWidth="3.5"
          strokeLinecap="round"
          className="arc-draw"
          style={{ animationDelay: '0.24s' }}
        />
        <path
          d="M 19 52 Q 36 200 19 348"
          fill="none"
          stroke={SORAI_COLORS.cream}
          strokeWidth="2.5"
          strokeLinecap="round"
          className="arc-draw"
          style={{ animationDelay: '0.32s' }}
        />
      </svg>
      <div className="relative z-10 space-y-2.5">{children}</div>
    </div>
  );
}

/**
 * Hand-drawn pinned card matching the reference screens:
 * - Layered logo-colored rim border
 * - Optional pin sticks ('top' | 'left' | 'corners' | 'none')
 * - Optional curved side-ear brackets (Screen 2)
 * - Clock-hand 3 -> 4 downward click swing + logo-colored stick flick burst
 */
export default function PinnedCard({
  as = 'div',
  children,
  className = '',
  small = false,
  pin = 'left',
  stickColor,
  rimColor,
  colorIndex = 0,
  tilt = 0,
  sideAccent = false,
  sideLeftColor,
  sideRightColor,
  clockDrop = true,
  onClick,
  style,
  ...props
}) {
  const [swinging, setSwinging] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const timerRef = useRef(null);
  const rafRef = useRef(null);

  const primaryColor = resolveStickColor(stickColor, colorIndex);
  const secondaryColor = resolveStickColor(undefined, colorIndex + 1);
  const resolvedRim = resolveStickColor(rimColor, colorIndex + 1);
  const earLeft = resolveStickColor(sideLeftColor, colorIndex);
  const earRight = resolveStickColor(sideRightColor, colorIndex + 1);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const triggerSwing = useCallback(() => {
    if (!clockDrop) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    setSwinging(false);
    rafRef.current = requestAnimationFrame(() => {
      setSwinging(true);
      setBurstKey((k) => k + 1);
      timerRef.current = setTimeout(() => setSwinging(false), 720);
    });
  }, [clockDrop]);

  const handleClick = (e) => {
    const tag = e.target?.tagName;
    const isFormControl = tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA';
    if (!isFormControl && !e.target?.closest?.('[data-no-swing]')) {
      triggerSwing();
    }
    if (onClick) onClick(e);
  };

  const Tag = as;

  return (
    <div className={`pin-card-wrap relative ${swinging ? 'z-20' : ''}`}>
      {sideAccent && (
        <>
          <span className="pin-side-ear pin-side-ear-left" style={{ backgroundColor: earLeft }} />
          <span className="pin-side-ear pin-side-ear-right" style={{ backgroundColor: earRight }} />
        </>
      )}

      <Tag
        {...props}
        onClick={handleClick}
        className={`pin-card ${small ? 'pin-card-sm' : ''} ${clockDrop ? 'pin-card-interactive' : ''} ${
          swinging ? 'clock-hand-drop' : ''
        } ${className}`}
        style={{
          '--card-tilt': `${tilt}deg`,
          '--rim-color': resolvedRim,
          ...style,
        }}
      >
        {/* Pin / Staple Sticks */}
        {pin === 'top' && (
          <StickPin
            color={primaryColor}
            orientation="vertical"
            angle={-2}
            swinging={swinging}
            className="-top-3 left-1/2 -translate-x-1/2"
            delay={colorIndex * 0.25}
          />
        )}

        {pin === 'left' && (
          <StickPin
            color={primaryColor}
            orientation="horizontal"
            angle={-4}
            swinging={swinging}
            className="-left-5 top-1/2 -translate-y-1/2"
            delay={colorIndex * 0.2}
          />
        )}

        {pin === 'corners' && (
          <>
            <StickPin
              color={primaryColor}
              orientation="horizontal"
              angle={32}
              swinging={swinging}
              className="-left-3.5 -top-2.5"
              delay={colorIndex * 0.15}
            />
            <StickPin
              color={secondaryColor}
              orientation="horizontal"
              angle={-148}
              swinging={swinging}
              className="-right-3.5 -bottom-2.5"
              delay={colorIndex * 0.15 + 0.3}
            />
          </>
        )}

        {/* Logo-colored flick sticks firing outward from the clock-hand hinge on click */}
        {burstKey > 0 && (
          <span key={burstKey} aria-hidden="true" className="pointer-events-none">
            {[-28, 6, 36].map((ang, i) => (
              <span
                key={i}
                className="stick-flick-ray"
                style={{
                  '--flick-ang': `${ang}deg`,
                  backgroundColor: LOGO_STICK_PALETTE[(colorIndex + i) % LOGO_STICK_PALETTE.length],
                  animationDelay: `${i * 0.04}s`,
                }}
              />
            ))}
          </span>
        )}

        {children}
      </Tag>
    </div>
  );
}
