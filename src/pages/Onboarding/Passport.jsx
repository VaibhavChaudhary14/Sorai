import { PET_PERSONALITIES, PetAvatar } from '../../assets/pets';
import { useTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';

export default function Passport() {
  const { obDraft, finishOnboarding } = useApp();
  const { theme, themes } = useTheme();
  const curTheme = themes.find((t) => t.id === theme) || themes[0];
  const personality = PET_PERSONALITIES.find((p) => p.id === obDraft.petPersonality);

  return (
    <div className="space-y-4 animate-pop pb-4">
      <div className="neo-card rounded-3xl t-surface p-4 relative overflow-hidden">
        <div className="flex items-center justify-between pb-3 mb-3 border-b-2 border-dashed t-border">
          <div>
            <span className="px-2 py-0.5 rounded-md t-a2 border t-border text-[9px] font-display font-bold uppercase">
              DoodleDaily Passport
            </span>
            <h2 className="font-serif font-bold text-2xl mt-1">{obDraft.name || 'Friend'}</h2>
            <div className="text-[11px] font-bold t-muted">
              {obDraft.role} • {obDraft.rhythm}
            </div>
          </div>
          <div className="w-16 h-16 rounded-2xl t-a5 border-2 t-border shadow-[2px_2px_0px_var(--shadow)] flex items-center justify-center">
            <PetAvatar species={obDraft.petSpecies} accessory={obDraft.petAccessory} sizeClass="w-14 h-14" />
          </div>
        </div>

        <div className="space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="t-muted font-bold">Companion Pet</span>
            <span className="font-display font-bold">
              {obDraft.petName} ({personality?.label})
            </span>
          </div>
          <div className="flex justify-between">
            <span className="t-muted font-bold">Theme</span>
            <span className="font-display font-bold">
              {curTheme?.name} ({curTheme?.mode})
            </span>
          </div>
          <div className="flex justify-between">
            <span className="t-muted font-bold">News Style</span>
            <span className="font-display font-bold">
              &lt;{obDraft.newsLength}w • {obDraft.myFields.length} fields
            </span>
          </div>
          <div className="flex justify-between">
            <span className="t-muted font-bold">Starter Habits</span>
            <span className="font-display font-bold">
              {obDraft.starterHabits.length + (obDraft.customHabit.trim() ? 1 : 0)} ready
            </span>
          </div>
          {obDraft.bigDream && (
            <div className="p-2.5 rounded-xl t-a3 border-2 t-border font-hand text-lg font-bold text-center mt-2">
              ✨ &quot;{obDraft.bigDream}&quot;
            </div>
          )}
        </div>
      </div>

      <button type="button" onClick={finishOnboarding} className="w-full py-3.5 rounded-2xl t-a1 neo-btn font-display font-bold text-base">
        Enter My World ✨
      </button>
    </div>
  );
}
