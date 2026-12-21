import { SquiggleMark } from '../../components/common/ScrapbookDoodles';
import { ALL_MODULES } from '../../data/constants';
import { useApp } from '../../context/AppContext';

export default function Modules() {
  const { obDraft, toggleObArray, setObStep } = useApp();

  return (
    <div className="space-y-4 animate-pop pb-4">
      <div className="flex items-center gap-2">
        <h2 className="font-serif font-bold text-2xl leading-none">
          Pick what you <span className="editorial-italic">love</span>
        </h2>
        <SquiggleMark color="var(--accent-3)" className="w-10 h-3.5" />
      </div>

      <div>
        <label className="block text-[11px] font-display font-bold uppercase mb-1.5">Your Priority Modules</label>
        <div className="flex flex-wrap gap-1.5">
          {ALL_MODULES.map((m) => {
            const on = obDraft.modules.includes(m);
            return (
              <button
                key={m}
                type="button"
                onClick={() => toggleObArray('modules', m)}
                className={`px-3 py-1.5 rounded-full border-2 t-border text-xs font-display font-bold ${
                  on ? 't-a2 shadow-[2px_2px_0px_var(--shadow)]' : 't-surface opacity-70'
                }`}
              >
                {on ? '✓ ' : '+ '}
                {m}
              </button>
            );
          })}
        </div>
      </div>

      <button type="button" onClick={() => setObStep(5)} className="w-full py-3 rounded-full t-a3 neo-btn font-display font-bold text-sm">
        Next: Habits, Money &amp; Dreams →
      </button>
    </div>
  );
}
