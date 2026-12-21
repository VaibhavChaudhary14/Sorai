import { ALL_MODULES } from '../../data/constants';
import { NEWS_CATEGORIES } from '../../data/news';
import { useApp } from '../../context/AppContext';

export default function Modules() {
  const { obDraft, setObDraft, toggleObArray, setObStep } = useApp();
  const fields = NEWS_CATEGORIES.filter((c) => !['All', 'My Fields', 'Saved'].includes(c.id));

  return (
    <div className="space-y-4 animate-pop pb-4">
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
                className={`px-3 py-1.5 rounded-xl border-2 t-border text-xs font-display font-bold ${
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
              obDraft.newsLength === '30' ? 't-a1 shadow-[2px_2px_0px_var(--shadow)]' : 't-surface'
            }`}
          >
            <div className="font-display font-bold text-xs">⚡ Ultra-Short (&lt;30w)</div>
            <div className="text-[10px] font-semibold opacity-80 mt-0.5">One crisp punchy sentence.</div>
          </button>
          <button
            type="button"
            onClick={() => setObDraft((prev) => ({ ...prev, newsLength: '60' }))}
            className={`p-3 rounded-2xl border-2 t-border text-left ${
              obDraft.newsLength === '60' ? 't-a4 shadow-[2px_2px_0px_var(--shadow)]' : 't-surface'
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
                className={`px-3 py-1.5 rounded-full border-2 t-border text-xs font-display font-bold ${
                  on ? `${f.acc} shadow-[2px_2px_0px_var(--shadow)]` : 't-surface opacity-70'
                }`}
              >
                {f.icon} {f.label}
              </button>
            );
          })}
        </div>
      </div>

      <button type="button" onClick={() => setObStep(5)} className="w-full py-3 rounded-2xl t-a3 neo-btn font-display font-bold text-sm">
        Next: Habits, Money &amp; Dreams →
      </button>
    </div>
  );
}
