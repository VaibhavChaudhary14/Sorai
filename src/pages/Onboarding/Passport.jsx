import { PET_PERSONALITIES, PetAvatar } from '../../assets/pets';
import { PostageStamp, ScallopEdge } from '../../components/common/ScrapbookDoodles';
import { useTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';

export default function Passport() {
  const { obDraft, finishOnboarding } = useApp();
  const { theme, themes } = useTheme();
  const curTheme = themes.find((t) => t.id === theme) || themes[0];
  const personality = PET_PERSONALITIES.find((p) => p.id === obDraft.petPersonality);

  return (
    <div className="space-y-4 animate-pop pb-4">
      <div className="neo-sketch rounded-[28px] t-surface overflow-hidden relative">
        <div className="t-a2 px-4 pt-4 pb-3 flex items-center justify-between relative">
          <div>
            <span className="px-2 py-0.5 rounded-full t-surface t-ink border-[1.5px] t-border text-[9px] font-display font-bold uppercase">
              Sorai Passport
            </span>
            <h2 className="font-serif font-bold text-[26px] leading-tight mt-1">{obDraft.name || 'Friend'}</h2>
            <div className="text-[11px] font-bold opacity-85">
              {obDraft.role} • {obDraft.rhythm}
            </div>
          </div>
          <div className="w-16 h-16 rounded-full t-surface border-[2.5px] t-border shadow-[2.5px_2.5px_0px_var(--shadow)] flex items-center justify-center">
            <PetAvatar species={obDraft.petSpecies} accessory={obDraft.petAccessory} sizeClass="w-14 h-14" />
          </div>
        </div>
        <ScallopEdge fill="var(--surface)" className="w-full h-3" />

        <div className="p-4 space-y-2.5 text-xs relative">
          <PostageStamp top="READY" bottom="2026" className="t-ink opacity-40 absolute bottom-3 right-3" />
          <div className="flex justify-between pr-12">
            <span className="t-muted font-bold">Companion</span>
            <span className="font-display font-bold">
              {obDraft.petName} ({personality?.label})
            </span>
          </div>
          <div className="flex justify-between pr-12">
            <span className="t-muted font-bold">Theme</span>
            <span className="font-display font-bold">
              {curTheme?.name} ({curTheme?.mode})
            </span>
          </div>
          <div className="flex justify-between pr-12">
            <span className="t-muted font-bold">News Style</span>
            <span className="font-display font-bold">
              &lt;{obDraft.newsLength}w • {obDraft.myFields.length} fields
            </span>
          </div>
          <div className="flex justify-between pr-12">
            <span className="t-muted font-bold">Habits</span>
            <span className="font-display font-bold">
              {obDraft.starterHabits.length + (obDraft.customHabit.trim() ? 1 : 0)} ready
            </span>
          </div>
          {obDraft.bigDream && (
            <div className="p-3 rounded-2xl t-a3 border-2 t-border font-hand text-[20px] font-bold text-center mt-2">
              ✨ &quot;{obDraft.bigDream}&quot;
            </div>
          )}
        </div>
      </div>

      <button type="button" onClick={finishOnboarding} className="w-full py-3.5 rounded-full t-a1 neo-btn font-display font-bold text-base">
        Enter My World ✨
      </button>
    </div>
  );
}
