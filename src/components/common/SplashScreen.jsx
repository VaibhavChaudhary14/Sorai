import { useEffect, useState } from 'react';
import { SORAI_COLORS, SoraiEyes, SoraiLogo, SoraiSparkle } from '../../assets/SoraiLogo';

/**
 * Always-on 2-phase splash screen inspired by the Aptivo moodboard:
 *   Phase 1 (0–1150ms):  Full coral screen with animated rubberhose eyes + "Sorai" wordmark
 *   Phase 2 (1150–2550ms): Warm cream reveal with bold coral "Sorai" + giant flower peeking up from bottom
 *   Exit    (2550–2900ms): Smooth fade into Onboarding (if logged out) or Today hub (if logged in)
 */
export default function SplashScreen({ onDone }) {
  const [phase, setPhase] = useState(1); // 1 | 2 | 3 (exiting)

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(2), 1150);
    const t2 = setTimeout(() => setPhase(3), 2550);
    const t3 = setTimeout(() => onDone?.(), 2920);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onDone]);

  const skip = () => {
    if (phase < 3) {
      setPhase(3);
      setTimeout(() => onDone?.(), 240);
    }
  };

  return (
    <div
      onClick={skip}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') skip(); }}
      aria-label="Sorai loading splash screen"
      className={`absolute inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden cursor-pointer select-none transition-all duration-500 ${
        phase === 3 ? 'opacity-0 scale-[1.03] pointer-events-none' : 'opacity-100'
      }`}
      style={{
        backgroundColor: phase === 1 ? SORAI_COLORS.coral : SORAI_COLORS.creamBg,
        transition: 'background-color 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.38s ease, transform 0.38s ease',
      }}
    >
      {/* PHASE 1: Full coral screen with big expressive eyes + creamy wordmark */}
      {phase === 1 && (
        <div className="flex flex-col items-center justify-center animate-pop px-6">
          <div className="relative">
            <SoraiSparkle className="w-10 h-10 absolute -top-9 right-1" />
            <SoraiEyes className="w-44 h-24" />
          </div>
          <h1
            className="font-serif font-bold text-[54px] tracking-tight leading-none mt-4 drop-shadow-[0_4px_0_rgba(20,20,20,0.2)]"
            style={{ color: SORAI_COLORS.highlight }}
          >
            Sorai
          </h1>
          <span
            className="mt-3 px-3 py-1 rounded-full text-[11px] font-display font-bold uppercase tracking-wider border-2"
            style={{
              backgroundColor: SORAI_COLORS.yellow,
              color: SORAI_COLORS.ink,
              borderColor: SORAI_COLORS.ink,
              boxShadow: `2.5px 2.5px 0px ${SORAI_COLORS.ink}`,
            }}
          >
            bloom daily
          </span>
        </div>
      )}

      {/* PHASE 2: Warm cream screen, coral "Sorai" top-center, giant flower peeking up from bottom */}
      {phase >= 2 && (
        <>
          <div className="absolute top-[22%] inset-x-0 flex flex-col items-center text-center px-6 sorai-wordmark-drop">
            <div className="relative inline-flex items-center">
              <h1
                className="font-serif font-bold text-[62px] tracking-tight leading-none"
                style={{
                  color: SORAI_COLORS.coral,
                  WebkitTextStroke: `2px ${SORAI_COLORS.ink}`,
                  textShadow: `3.5px 3.5px 0px ${SORAI_COLORS.ink}`,
                }}
              >
                Sorai
              </h1>
              <SoraiSparkle className="w-9 h-9 -mt-10 -ml-2" />
            </div>
            <p className="mt-3 text-xs font-display font-bold tracking-wide" style={{ color: '#5C5954' }}>
              Your cozy pocket companion
            </p>
          </div>

          {/* Giant peeking Sorai flower rising from bottom edge */}
          <div className="absolute -bottom-16 inset-x-0 flex justify-center sorai-peek-up pointer-events-none">
            <SoraiLogo className="w-[330px] h-[340px]" showSparkle={true} animated={true} />
          </div>
        </>
      )}

      <span
        className="absolute bottom-4 right-4 px-2.5 py-1 rounded-full text-[9.5px] font-display font-bold opacity-55"
        style={{ color: phase === 1 ? SORAI_COLORS.highlight : SORAI_COLORS.ink }}
      >
        tap to skip
      </span>
    </div>
  );
}
