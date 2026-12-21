import { PetAvatar } from '../assets/pets';
import PinnedCard, { LinkStick, LogoArcRail, LogoSticksCluster } from '../components/common/PinnedCard';
import { ProgressRing, SquiggleMark } from '../components/common/ScrapbookDoodles';
import DailyAINote from '../components/pet/DailyAINote';
import { useApp } from '../context/AppContext';
import { NEWS_CATEGORIES } from '../data/news';
import { countWords, fmtMoney } from '../services/helpers';

export default function TodayPage() {
  const { state, newsBriefs, switchTab, toggleReadBrief, toggleHabit } = useApp();

  const hr = new Date().getHours();
  const greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  const doneH = state.habits.filter((h) => h.completedToday).length;
  const doneT = state.todos.filter((t) => t.done).length;
  const total = state.habits.length + state.todos.length;
  const pct = total === 0 ? 0 : Math.round(((doneH + doneT) / total) * 100);
  const habitsPct = state.habits.length === 0 ? 0 : Math.round((doneH / state.habits.length) * 100);
  const todosPct = state.todos.length === 0 ? 0 : Math.round((doneT / state.todos.length) * 100);
  const briefsPct = Math.min(100, Math.round((state.readBriefsToday.ids.length / 3) * 100));
  const bestStreak = state.habits.reduce((m, h) => Math.max(m, h.streak), 0);
  const totalSpent = state.transactions
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + Number(t.amount), 0);

  const featured =
    newsBriefs.find((n) => state.myFields.includes(n.category) && !state.readBriefsToday.ids.includes(n.id)) ||
    newsBriefs[0] ||
    null;
  const featCat = featured
    ? NEWS_CATEGORIES.find((c) => c.id === featured.category) || { acc: 't-a4', icon: '✨' }
    : { acc: 't-a4', icon: '✨' };
  const featBody = featured ? (state.newsLength === '30' ? featured.short30 : featured.short60) : '';

  return (
    <div className="space-y-4 animate-pop">
      {/* Editorial Greeting + Animated Logo Sticks */}
      <div className="px-1 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h2 className="font-serif font-bold text-[26px] leading-tight truncate">
              {greet}, <span className="editorial-italic">{state.profile.name}</span>
            </h2>
            <LogoSticksCluster className="shrink-0 -mt-2" />
          </div>
          <p className="text-[11px] font-bold t-muted truncate">{state.profile.mantra}</p>
        </div>
        <span className="shrink-0 px-2.5 py-1 rounded-full t-a1 border-2 t-border shadow-[2px_2px_0px_var(--shadow)] text-[11px] font-display font-bold">
          🔥 {bestStreak}d
        </span>
      </div>

      {/* Companion Pet's Pinned Daily AI Note connected via LinkSticks (Screen 2 ref) */}
      <div>
        <DailyAINote />
        <LinkStick leftColor="var(--logo-coral)" rightColor="var(--logo-yellow)" />
        {/* Daily Momentum Card with curved side brackets & clock-hand click */}
        <PinnedCard
          as="section"
          pin="none"
          stickColor="yellow"
          rimColor="coralLight"
          sideAccent
          sideLeftColor="coralLight"
          sideRightColor="yellow"
          tilt={0.7}
          className="t-surface p-4 space-y-3"
        >
        <div className="flex items-center gap-3.5">
          <ProgressRing percent={pct} size={66} stroke={7} color="var(--accent-1)" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="font-serif font-bold text-xl leading-none">
                {pct === 100 ? 'All Crushed! 🎉' : 'Daily Momentum'}
              </h3>
              <SquiggleMark color="var(--accent-2)" className="w-8 h-3 shrink-0" />
            </div>
            <p className="text-[11px] font-bold t-muted mt-1">
              {doneH + doneT} of {total} habits &amp; tasks done today
            </p>
            <div className="flex items-center gap-2 mt-1.5 text-[10px] font-display font-bold">
              <button type="button" onClick={() => switchTab('money')} className="px-2 py-0.5 rounded-full t-a2 border t-border">
                Spent {fmtMoney(totalSpent, state.currency)}
              </button>
              <button type="button" onClick={() => switchTab('do')} className="px-2 py-0.5 rounded-full t-a3 border t-border">
                {state.todos.filter((t) => !t.done).length} left
              </button>
            </div>
          </div>
        </div>

        {/* Mini Progress Bars */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t-2 border-dashed t-border">
          {[
            ['Habits', habitsPct, 't-a3', 'do'],
            ['Tasks', todosPct, 't-a2', 'do'],
            ['Briefs', briefsPct, 't-a4', 'briefs'],
          ].map(([lbl, p, acc, tab]) => (
            <button key={lbl} type="button" onClick={() => switchTab(tab)} className="text-left">
              <div className="flex items-center justify-between text-[10px] font-display font-bold mb-1">
                <span>{lbl}</span>
                <span className="t-muted">{p}%</span>
              </div>
              <div className="w-full h-2.5 t-surface-2 border-[1.8px] t-border rounded-full overflow-hidden">
                <div className={`h-full ${acc} rounded-full transition-all`} style={{ width: `${p > 0 ? Math.max(p, 10) : 0}%` }} />
              </div>
            </button>
          ))}
        </div>
        </PinnedCard>
      </div>

      {/* Peeking Pet Featured Brief Card (Aptivo ref!) */}
      <section className="pt-4 relative">
        <div className="flex items-center justify-between mb-1.5 px-1">
          <h3 className="font-serif font-bold text-base">
            Top <span className="editorial-italic">brief</span> for you
          </h3>
          <button type="button" onClick={() => switchTab('briefs')} className="text-[11px] font-display font-bold underline">
            All Briefs →
          </button>
        </div>

        {featured && (
        <div className="relative mt-9">
          {/* Peeking Companion Mascot */}
          <div className="absolute -top-9 right-5 z-0 pointer-events-none">
            <PetAvatar species={state.pet.species} accessory={state.pet.accessory} sizeClass="w-12 h-12" />
          </div>

          <PinnedCard
            as="article"
            pin="corners"
            stickColor="coral"
            rimColor="coralLight"
            tilt={-0.8}
            className="relative z-10 t-surface p-3.5 pb-5"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className={`pl-1 pr-2.5 py-0.5 rounded-full ${featCat.acc} border-[1.5px] t-border text-[10px] font-display font-bold inline-flex items-center gap-1`}>
                <span className="w-4 h-4 rounded-full t-surface flex items-center justify-center text-[10px]">{featCat.icon}</span>
                {featured.category}
              </span>
              <span className="text-[10px] font-display font-bold t-muted">{countWords(featBody)} words</span>
            </div>
            <h4 className="font-display font-bold text-sm leading-snug mb-1">{featured.title}</h4>
            <p className="text-xs t-muted leading-relaxed mb-2.5">{featBody}</p>
            <div className="flex justify-between items-center pt-2 border-t-2 border-dashed t-border">
              <span className="text-[10px] font-bold t-muted">
                {featured.source} • {featured.time}
              </span>
              <button
                type="button"
                onClick={(e) => toggleReadBrief(featured.id, e)}
                className="px-3 py-1 mr-2 rounded-full t-a3 neo-btn-sm text-[10px] font-display font-bold"
              >
                {state.readBriefsToday.ids.includes(featured.id) ? '✓ Read' : 'Mark Read'}
              </button>
            </div>
          </PinnedCard>
        </div>
        )}
      </section>

      {/* Mini Check-Off on curved logo arc rail (Screen 3 ref) */}
      <section className="space-y-2 pt-1">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-serif font-bold text-base">Quick Check-Off</h3>
          <button type="button" onClick={() => switchTab('do')} className="text-[11px] font-display font-bold underline">
            Open Do →
          </button>
        </div>
        {state.habits.length === 0 ? (
          <PinnedCard small pin="top" stickColor="yellow" className="t-surface p-4 text-center text-xs font-bold t-muted">
            No habits yet. Open Do to add your first habit.
          </PinnedCard>
        ) : (
        <LogoArcRail>
          {state.habits.slice(0, 2).map((h, i) => (
            <PinnedCard
              key={h.id}
              as="button"
              type="button"
              small
              pin="left"
              colorIndex={i}
              tilt={i === 0 ? -1.4 : 1.1}
              onClick={(e) => toggleHabit(h.id, e)}
              className={`w-full text-left p-2.5 flex items-center justify-between gap-2 ${
                h.completedToday ? 't-surface-2' : 't-surface'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className={`w-9 h-9 rounded-full ${h.acc || 't-a3'} border-2 t-border flex items-center justify-center text-sm shrink-0`}>
                  {h.emoji}
                </span>
                <span className={`text-xs font-bold truncate ${h.completedToday ? 'line-through opacity-60' : ''}`}>
                  {h.name}
                </span>
              </div>
              <span
                className={`w-7 h-7 rounded-full border-2 t-border flex items-center justify-center text-xs font-bold ${
                  h.completedToday ? 't-a3' : 't-surface-2'
                }`}
              >
                {h.completedToday ? '✓' : ''}
              </span>
            </PinnedCard>
          ))}
        </LogoArcRail>
        )}
      </section>
    </div>
  );
}
