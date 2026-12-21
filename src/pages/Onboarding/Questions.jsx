import { SquiggleMark } from '../../components/common/ScrapbookDoodles';
import { FOCUSES, MANTRAS, RHYTHMS, ROLES } from '../../data/constants';
import { useApp } from '../../context/AppContext';

export default function Questions() {
  const { obDraft, setObDraft, setObStep } = useApp();

  return (
    <div className="space-y-4 animate-pop pb-4">
      <div className="flex items-center gap-2">
        <h2 className="font-serif font-bold text-2xl leading-none">
          Make it <span className="editorial-italic">yours</span>
        </h2>
        <SquiggleMark color="var(--accent-2)" className="w-10 h-3.5" />
      </div>

      <div>
        <label className="block text-[11px] font-display font-bold uppercase mb-1.5">Your Role / Vibe</label>
        <div className="flex flex-wrap gap-1.5">
          {ROLES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setObDraft((prev) => ({ ...prev, role: r }))}
              className={`px-3 py-1.5 rounded-full border-2 t-border text-xs font-display font-bold ${
                obDraft.role === r ? 't-a2 shadow-[2px_2px_0px_var(--shadow)]' : 't-surface'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-display font-bold uppercase mb-1.5">Daily Energy Rhythm</label>
        <div className="grid grid-cols-3 gap-1.5">
          {RHYTHMS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setObDraft((prev) => ({ ...prev, rhythm: r }))}
              className={`py-2.5 px-1 rounded-2xl border-2 t-border text-[11px] font-display font-bold text-center ${
                obDraft.rhythm === r ? 't-a4 shadow-[2.5px_2.5px_0px_var(--shadow)]' : 't-surface'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-display font-bold uppercase mb-1.5">
          Morning Pet Reflection Time
        </label>
        <div className="flex items-center gap-2">
          <input
            type="time"
            value={obDraft.morningTime || '08:00'}
            onChange={(e) => setObDraft((prev) => ({ ...prev, morningTime: e.target.value }))}
            className="px-3.5 py-2 rounded-full neo-input text-xs font-bold"
          />
          <span className="text-[11px] font-bold t-muted">
            Your pet will recap yesterday &amp; suggest what to keep, improve, or drop.
          </span>
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-display font-bold uppercase mb-1.5">Current Life Season / Top Focus</label>
        <div className="flex flex-wrap gap-1.5">
          {FOCUSES.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setObDraft((prev) => ({ ...prev, focus: f }))}
              className={`px-3 py-1.5 rounded-full border-2 t-border text-xs font-display font-bold ${
                obDraft.focus === f ? 't-a3 shadow-[2px_2px_0px_var(--shadow)]' : 't-surface'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-[11px] font-display font-bold uppercase">Personal Mantra</label>
          <button
            type="button"
            onClick={() =>
              setObDraft((prev) => ({ ...prev, mantra: MANTRAS[Math.floor(Math.random() * MANTRAS.length)] }))
            }
            className="text-[11px] font-display font-bold underline"
          >
            🎲 Randomize
          </button>
        </div>
        <input
          type="text"
          value={obDraft.mantra}
          onChange={(e) => setObDraft((prev) => ({ ...prev, mantra: e.target.value }))}
          className="w-full px-3.5 py-2.5 rounded-full neo-input text-xs font-bold"
        />
      </div>

      <button type="button" onClick={() => setObStep(4)} className="w-full py-3 rounded-full t-a1 neo-btn font-display font-bold text-sm">
        Next: Design Your App →
      </button>
    </div>
  );
}
