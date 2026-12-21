import { SquiggleMark } from '../../components/common/ScrapbookDoodles';
import { ALL_MODULES } from '../../data/constants';
import { NEWS_CATEGORIES } from '../../data/news';
import { useApp } from '../../context/AppContext';

export default function Modules() {
  const { obDraft, setObDraft, toggleObArray, setObStep } = useApp();
  const fields = NEWS_CATEGORIES.filter((c) => !['All', 'My Fields', 'Saved'].includes(c.id));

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

      <div>
        <label className="block text-[11px] font-display font-bold uppercase mb-1.5">Default News Brief Length</label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setObDraft((prev) => ({ ...prev, newsLength: '30' }))}
            className={`p-3 rounded-2xl border-2 t-border text-left ${
              obDraft.newsLength === '30' ? 't-a1 shadow-[2.5px_2.5px_0px_var(--shadow)]' : 't-surface'
            }`}
          >
            <div className="font-display font-bold text-xs">⚡ Ultra-Short (&lt;30w)</div>
            <div className="text-[10px] font-semibold opacity-80 mt-0.5">One crisp punchy sentence.</div>
          </button>
          <button
            type="button"
            onClick={() => setObDraft((prev) => ({ ...prev, newsLength: '60' }))}
            className={`p-3 rounded-2xl border-2 t-border text-left ${
              obDraft.newsLength === '60' ? 't-a4 shadow-[2.5px_2.5px_0px_var(--shadow)]' : 't-surface'
            }`}
          >
            <div className="font-display font-bold text-xs">📖 Quick Read (&lt;60w)</div>
            <div className="text-[10px] font-semibold opacity-80 mt-0.5">Full context in 10 seconds.</div>
          </button>
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-display font-bold uppercase mb-1.5">Favorite News Fields</label>
        <div className="flex flex-wrap gap-1.5">
          {fields.map((f) => {
            const on = obDraft.myFields.includes(f.id);
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => toggleObArray('myFields', f.id)}
                className={`pl-1.5 pr-3 py-1 rounded-full border-2 t-border text-xs font-display font-bold flex items-center gap-1.5 ${
                  on ? `${f.acc} shadow-[2px_2px_0px_var(--shadow)]` : 't-surface opacity-75'
                }`}
              >
                <span className={`w-5 h-5 rounded-full border t-border flex items-center justify-center text-[11px] ${on ? 't-surface' : f.acc}`}>
                  {f.icon}
                </span>
                <span>{f.label}</span>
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
