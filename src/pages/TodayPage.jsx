import DailyAINote from '../components/pet/DailyAINote';
import { useApp } from '../context/AppContext';
import { NEWS_LIBRARY } from '../data/news';
import { countWords, fmtMoney } from '../services/helpers';

export default function TodayPage() {
  const { state, switchTab, toggleReadBrief, toggleHabit } = useApp();

  const hr = new Date().getHours();
  const greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  const doneH = state.habits.filter((h) => h.completedToday).length;
  const doneT = state.todos.filter((t) => t.done).length;
  const total = state.habits.length + state.todos.length;
  const pct = total === 0 ? 0 : Math.round(((doneH + doneT) / total) * 100);
  const bestStreak = state.habits.reduce((m, h) => Math.max(m, h.streak), 0);
  const totalSpent = state.transactions
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + Number(t.amount), 0);
  const featured =
    NEWS_LIBRARY.find((n) => state.myFields.includes(n.category) && !state.readBriefsToday.ids.includes(n.id)) ||
    NEWS_LIBRARY[0];
  const featBody = state.newsLength === '30' ? featured.short30 : featured.short60;

  return (
    <div className="space-y-4 animate-pop">
      {/* Personalized Greeting */}
      <div className="px-1 flex items-center justify-between">
        <div>
          <h2 className="font-serif font-bold text-2xl leading-tight">
            {greet}, {state.profile.name}!
          </h2>
          <p className="text-[11px] font-bold t-muted">{state.profile.mantra}</p>
        </div>
      </div>

      {/* Companion Pet's Personalized Daily AI Note */}
      <DailyAINote />

      {/* Daily Progress & Quick Stats */}
      <section className="neo-card rounded-3xl t-a2 p-4">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="font-serif font-bold text-xl leading-none">
              {pct === 100 ? 'All Crushed! 🎉' : 'Daily Momentum'}
            </h3>
            <p className="text-[11px] font-bold opacity-80 mt-0.5">
              {doneH + doneT} of {total} habits &amp; tasks done
            </p>
          </div>
          <div className="font-display font-bold text-2xl">{pct}%</div>
        </div>
        <div className="w-full h-4 t-surface border-2 t-border rounded-full overflow-hidden p-0.5 mb-3">
          <div
            className="h-full t-a1 rounded-full border-r-2 t-border transition-all"
            style={{ width: `${Math.max(pct, 6)}%` }}
          />
        </div>
        <div className="grid grid-cols-3 gap-1.5 text-center">
          <button
            type="button"
            onClick={() => switchTab('do')}
            className="t-surface t-ink border-2 t-border rounded-xl py-1.5 px-1 shadow-[2px_2px_0px_var(--shadow)]"
          >
            <div className="text-[9px] font-display font-bold uppercase t-muted">Streak</div>
            <div className="text-xs font-display font-bold">{bestStreak}d 🔥</div>
          </button>
          <button
            type="button"
            onClick={() => switchTab('do')}
            className="t-surface t-ink border-2 t-border rounded-xl py-1.5 px-1 shadow-[2px_2px_0px_var(--shadow)]"
          >
            <div className="text-[9px] font-display font-bold uppercase t-muted">Tasks Left</div>
            <div className="text-xs font-display font-bold">{state.todos.filter((t) => !t.done).length} ✅</div>
          </button>
          <button
            type="button"
            onClick={() => switchTab('money')}
            className="t-surface t-ink border-2 t-border rounded-xl py-1.5 px-1 shadow-[2px_2px_0px_var(--shadow)]"
          >
            <div className="text-[9px] font-display font-bold uppercase t-muted">Spent</div>
            <div className="text-xs font-display font-bold truncate">{fmtMoney(totalSpent, state.currency)}</div>
          </button>
        </div>
      </section>

      {/* Featured Short Brief */}
      <section>
        <div className="flex items-center justify-between mb-1.5 px-1">
          <h3 className="font-serif font-bold text-base">Top Brief For You</h3>
          <button type="button" onClick={() => switchTab('briefs')} className="text-[11px] font-display font-bold underline">
            All Briefs →
          </button>
        </div>
        <article className="neo-card-sm rounded-2xl t-surface p-3.5">
          <div className="flex items-center justify-between mb-1.5">
            <span className="px-2 py-0.5 rounded-full t-a4 border t-border text-[10px] font-display font-bold">
              {featured.category}
            </span>
            <span className="text-[10px] font-display font-bold t-muted">{countWords(featBody)} words</span>
          </div>
          <h4 className="font-display font-bold text-sm leading-snug mb-1">{featured.title}</h4>
          <p className="text-xs t-muted leading-relaxed mb-2.5">{featBody}</p>
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold t-muted">
              {featured.source} • {featured.time}
            </span>
            <button
              type="button"
              onClick={(e) => toggleReadBrief(featured.id, e)}
              className="px-2.5 py-1 rounded-xl t-a3 neo-btn-sm text-[10px] font-display font-bold"
            >
              {state.readBriefsToday.ids.includes(featured.id) ? '✓ Read' : 'Mark Read'}
            </button>
          </div>
        </article>
      </section>

      {/* Mini Check-Off */}
      <section className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-serif font-bold text-base">Quick Check-Off</h3>
          <button type="button" onClick={() => switchTab('do')} className="text-[11px] font-display font-bold underline">
            Open Do →
          </button>
        </div>
        {state.habits.slice(0, 2).map((h) => (
          <button
            key={h.id}
            type="button"
            onClick={(e) => toggleHabit(h.id, e)}
            className={`w-full text-left neo-card-sm rounded-2xl p-2.5 flex items-center justify-between gap-2 ${
              h.completedToday ? 't-surface-2' : 't-surface'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className={`w-8 h-8 rounded-xl ${h.acc || 't-a3'} border-2 t-border flex items-center justify-center text-sm shrink-0`}>
                {h.emoji}
              </span>
              <span className={`text-xs font-bold truncate ${h.completedToday ? 'line-through opacity-60' : ''}`}>
                {h.name}
              </span>
            </div>
            <span
              className={`w-6 h-6 rounded-lg border-2 t-border flex items-center justify-center text-xs font-bold ${
                h.completedToday ? 't-a3' : 't-surface-2'
              }`}
            >
              {h.completedToday ? '✓' : ''}
            </span>
          </button>
        ))}
      </section>
    </div>
  );
}
