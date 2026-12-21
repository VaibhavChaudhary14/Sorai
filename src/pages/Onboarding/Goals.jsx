import { SquiggleMark } from '../../components/common/ScrapbookDoodles';
import { CURRENCIES, DREAM_PRESETS, HABIT_PRESETS } from '../../data/constants';
import { useApp } from '../../context/AppContext';

export default function Goals() {
  const { obDraft, setObDraft, toggleObArray, setObStep } = useApp();

  return (
    <div className="space-y-4 animate-pop pb-4">
      <div className="flex items-center gap-2">
        <h2 className="font-serif font-bold text-2xl leading-none">
          Set your <span className="editorial-italic">goals</span>
        </h2>
        <SquiggleMark color="var(--accent-1)" className="w-10 h-3.5" />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[11px] font-display font-bold uppercase mb-1">Currency</label>
          <div className="grid grid-cols-4 gap-1">
            {CURRENCIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setObDraft((prev) => ({ ...prev, currency: c }))}
                className={`py-2 rounded-full border-2 t-border font-display font-bold text-xs ${
                  obDraft.currency === c ? 't-a2 shadow-[2px_2px_0px_var(--shadow)]' : 't-surface'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-[11px] font-display font-bold uppercase mb-1">Monthly Budget</label>
          <input
            type="number"
            value={obDraft.monthlyBudget}
            onChange={(e) => setObDraft((prev) => ({ ...prev, monthlyBudget: e.target.value }))}
            className="w-full px-3.5 py-2 rounded-full neo-input text-xs font-bold"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-display font-bold uppercase mb-1.5">Pick Starter Habits</label>
        <div className="flex flex-wrap gap-1.5 mb-2">
          {HABIT_PRESETS.map((h) => {
            const on = obDraft.starterHabits.includes(h);
            return (
              <button
                key={h}
                type="button"
                onClick={() => toggleObArray('starterHabits', h)}
                className={`px-3 py-1.5 rounded-full border-2 t-border text-xs font-display font-bold ${
                  on ? 't-a3 shadow-[2px_2px_0px_var(--shadow)]' : 't-surface opacity-70'
                }`}
              >
                {on ? '✓ ' : '+ '}
                {h}
              </button>
            );
          })}
        </div>
        <input
          type="text"
          value={obDraft.customHabit}
          onChange={(e) => setObDraft((prev) => ({ ...prev, customHabit: e.target.value }))}
          placeholder="+ Add a custom habit (optional)"
          className="w-full px-3.5 py-2 rounded-full neo-input text-xs font-bold"
        />
      </div>

      <div>
        <label className="block text-[11px] font-display font-bold uppercase mb-1">1 Big Dream for This Year ✨</label>
        <input
          type="text"
          value={obDraft.bigDream}
          onChange={(e) => setObDraft((prev) => ({ ...prev, bigDream: e.target.value }))}
          placeholder="e.g., Visit Japan or Ship my indie app"
          className="w-full px-3.5 py-2 rounded-full neo-input text-xs font-bold mb-1.5"
        />
        <div className="flex flex-wrap gap-1">
          {DREAM_PRESETS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setObDraft((prev) => ({ ...prev, bigDream: d }))}
              className="px-2.5 py-1 rounded-full t-surface-2 border t-border text-[10px] font-display font-bold"
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="neo-card-sm rounded-3xl t-surface p-3.5 space-y-2">
        <label className="block text-[11px] font-display font-bold uppercase">Optional: First Trip or Wishlist Item</label>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setObDraft((prev) => ({ ...prev, firstGoalType: 'trip' }))}
            className={`py-1.5 rounded-full border-2 t-border text-xs font-display font-bold ${
              obDraft.firstGoalType === 'trip' ? 't-a4 shadow-[1.5px_1.5px_0px_var(--shadow)]' : 't-surface-2'
            }`}
          >
            ✈️ Trip
          </button>
          <button
            type="button"
            onClick={() => setObDraft((prev) => ({ ...prev, firstGoalType: 'item' }))}
            className={`py-1.5 rounded-full border-2 t-border text-xs font-display font-bold ${
              obDraft.firstGoalType === 'item' ? 't-a1 shadow-[1.5px_1.5px_0px_var(--shadow)]' : 't-surface-2'
            }`}
          >
            🎁 Item/Event
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            value={obDraft.firstGoalTitle}
            onChange={(e) => setObDraft((prev) => ({ ...prev, firstGoalTitle: e.target.value }))}
            placeholder={obDraft.firstGoalType === 'trip' ? 'e.g., Bali Trip' : 'e.g., New iPad'}
            className="px-3 py-2 rounded-full neo-input text-xs font-bold"
          />
          <input
            type="number"
            value={obDraft.firstGoalBudget}
            onChange={(e) => setObDraft((prev) => ({ ...prev, firstGoalBudget: e.target.value }))}
            placeholder={`Budget (${obDraft.currency})`}
            className="px-3 py-2 rounded-full neo-input text-xs font-bold"
          />
        </div>
      </div>

      <button type="button" onClick={() => setObStep(6)} className="w-full py-3 rounded-full t-a5 neo-btn font-display font-bold text-sm">
        Next: Pick Light / Dark Theme →
      </button>
    </div>
  );
}
