import { PetAvatar } from '../../assets/pets';
import { useApp } from '../../context/AppContext';
import Auth from './Auth';
import PetAdopt from './PetAdopt';
import Questions from './Questions';
import Modules from './Modules';
import Goals from './Goals';
import Theme from './Theme';
import Passport from './Passport';

const STEP_COMPONENTS = {
  1: Auth,
  2: PetAdopt,
  3: Questions,
  4: Modules,
  5: Goals,
  6: Theme,
  7: Passport,
};

export default function Onboarding() {
  const { obStep, setObStep, obDraft } = useApp();
  const StepComponent = STEP_COMPONENTS[obStep] || Auth;

  const petGreeting = {
    2: `Hi ${obDraft.name || 'friend'}! Pick who's joining your pocket—and dress me up! 🐾`,
    3: `Ooh I love being ${obDraft.petName}! Tell me all about your daily vibe, ${obDraft.name || 'friend'}! ✨`,
    4: 'Awesome! What should we put on your dashboard & news feed? 📰',
    5: "Let's set your budget, starter habits, and plant your very first big dream! 🌱",
    6: 'Tap any theme below—watch our whole world transform live! 🎨',
    7: 'Ta-da! Your personalized Sorai Passport is ready! 🎉',
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden t-bg">
      {/* Top Onboarding Header with dot-stepper */}
      <div className="px-4 pt-4 pb-2.5 border-b-2 t-border t-surface shrink-0">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            {obStep > 1 ? (
              <button
                type="button"
                onClick={() => setObStep((s) => s - 1)}
                className="w-8 h-8 rounded-full t-bg neo-btn-sm font-bold text-xs flex items-center justify-center"
              >
                ←
              </button>
            ) : (
              <span className="text-lg">🌼</span>
            )}
            <span className="font-serif font-bold text-base">
              Sorai<span className="editorial-italic opacity-80">.</span>
            </span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full t-a2 border-2 t-border text-[10px] font-display font-bold">
            {obStep} / 7
          </span>
        </div>
        {/* Playful pill dot progress indicator */}
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div
              key={i}
              className={`h-2 rounded-full border-[1.5px] t-border transition-all duration-300 ${
                i === obStep ? 'flex-[2.2] t-a1' : i < obStep ? 'flex-1 t-a3' : 'flex-1 t-surface-2'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Pet Speech Bubble Guide (Steps 2-7) */}
      {obStep >= 2 && (
        <div className="px-4 pt-3 pb-1 flex items-center gap-2.5 shrink-0 animate-pop">
          <div className="w-12 h-12 rounded-full t-a2 border-2 t-border shadow-[2px_2px_0px_var(--shadow)] flex items-center justify-center shrink-0">
            <PetAvatar species={obDraft.petSpecies} accessory={obDraft.petAccessory} sizeClass="w-10 h-10" />
          </div>
          <div className="flex-1 p-2.5 rounded-2xl rounded-tl-sm t-surface border-2 t-border shadow-[2px_2px_0px_var(--shadow)] text-xs font-bold leading-snug">
            {petGreeting[obStep] || ''}
          </div>
        </div>
      )}

      {/* Scrollable Step Content */}
      <div className="flex-1 overflow-y-auto px-4 py-3 no-scrollbar">
        <StepComponent />
      </div>
    </div>
  );
}
