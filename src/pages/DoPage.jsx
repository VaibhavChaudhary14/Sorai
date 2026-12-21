import { useState } from 'react';
import PinnedCard, { LinkStick, LogoArcRail, LogoSticksCluster } from '../components/common/PinnedCard';
import { SparkleStar } from '../components/common/ScrapbookDoodles';
import { useApp } from '../context/AppContext';
import { TODAY_WEEK_IDX, WEEK_DAYS } from '../data/constants';

export default function DoPage() {
  const {
    state,
    updateState,
    openQuickAdd,
    toggleHabit,
    deleteHabit,
    toggleTodo,
    deleteTodo,
    clearCompletedTodos,
    addTodo,
  } = useApp();

  const [todoInput, setTodoInput] = useState('');
  const [todoPriority, setTodoPriority] = useState('medium');
  const [todoCategory, setTodoCategory] = useState('Work');

  const doneHabits = state.habits.filter((h) => h.completedToday).length;
  const bestStreak = state.habits.reduce((m, h) => Math.max(m, h.streak), 0);
  const filteredTodos = state.todos.filter((t) =>
    state.todoFilter === 'active' ? !t.done : state.todoFilter === 'done' ? t.done : true
  );

  const handleInlineTodoAdd = (e) => {
    e.preventDefault();
    const title = todoInput.trim();
    if (!title) return;
    addTodo({ title, priority: todoPriority, category: todoCategory });
    setTodoInput('');
  };

  return (
    <div className="space-y-4 animate-pop">
      {/* Folder-tab switcher */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => updateState({ doSubTab: 'habits' })}
          className={`py-2.5 rounded-t-2xl rounded-b-lg border-2 t-border font-display font-bold text-xs transition-all ${
            state.doSubTab === 'habits' ? 't-a3 folder-tab-active' : 't-surface t-muted'
          }`}
        >
          🔥 Habits ({state.habits.length})
        </button>
        <button
          type="button"
          onClick={() => updateState({ doSubTab: 'todo' })}
          className={`py-2.5 rounded-t-2xl rounded-b-lg border-2 t-border font-display font-bold text-xs transition-all ${
            state.doSubTab === 'todo' ? 't-a2 folder-tab-active' : 't-surface t-muted'
          }`}
        >
          ✅ To-Do ({state.todos.filter((t) => !t.done).length})
        </button>
      </div>

      {state.doSubTab === 'habits' ? (
        <div className="space-y-3.5">
          {/* Streak Banner linked to Weekly Strip (Screen 2 ref) */}
          <div>
            <PinnedCard
              pin="top"
              stickColor="yellow"
              rimColor="coral"
              sideAccent
              sideLeftColor="yellow"
              sideRightColor="coralLight"
              tilt={-0.6}
              className="t-a1 p-4 flex items-center justify-between overflow-hidden"
            >
              <SparkleStar color="var(--accent-2)" className="absolute -bottom-1 right-24 w-6 h-6 opacity-80" />
              <div className="flex items-center gap-3 relative z-10">
                <div className="w-12 h-12 rounded-2xl t-surface border-2 t-border shadow-[2px_2px_0px_var(--shadow)] flex items-center justify-center text-2xl">
                  🔥
                </div>
                <div>
                  <h2 className="font-serif font-bold text-2xl leading-none flex items-center gap-1.5">
                    {bestStreak} day streak!
                    <LogoSticksCluster className="-mt-1" />
                  </h2>
                  <p className="text-xs font-bold opacity-85 mt-0.5">
                    {doneHabits} of {state.habits.length} done today
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openQuickAdd('habit')}
                className="relative z-10 px-3.5 py-2 rounded-full t-surface t-ink neo-btn-sm text-xs font-display font-bold"
              >
                + Habit
              </button>
            </PinnedCard>

            <LinkStick leftColor="var(--logo-coral)" rightColor="var(--logo-yellow)" />

            {/* Blobs-inspired 7-day circular streak strip */}
            <PinnedCard
              small
              pin="none"
              rimColor="cream"
              tilt={0.5}
              className="t-surface p-3.5"
            >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-display font-bold uppercase t-muted">This Week</span>
              <span className="text-[10px] font-display font-bold t-ink">
                {state.habits.filter((h) => h.completedToday).length}/{state.habits.length} today
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
              {WEEK_DAYS.map((day, idx) => {
                const isToday = idx === TODAY_WEEK_IDX;
                const c = state.habits.filter((h) => (idx === TODAY_WEEK_IDX ? h.completedToday : h.weekHistory[idx])).length;
                const allDone = state.habits.length > 0 && c === state.habits.length;
                return (
                  <div key={day} className="flex flex-col items-center gap-1.5">
                    <span className={`text-[10px] font-display font-bold ${isToday ? 't-ink' : 't-muted'}`}>{day}</span>
                    <span
                      className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${
                        isToday
                          ? 't-border t-a1 shadow-[2px_2px_0px_var(--shadow)]'
                          : allDone
                          ? 't-border t-a3'
                          : c > 0
                          ? 't-border t-a5'
                          : 'border-dashed t-border t-surface-2'
                      }`}
                    >
                      {allDone ? '✓' : c > 0 ? c : ''}
                    </span>
                  </div>
                );
              })}
            </div>
            </PinnedCard>
          </div>

          {state.habits.length === 0 ? (
            <PinnedCard small pin="top" stickColor="yellow" className="t-surface p-5 text-center text-xs font-bold t-muted">
              No habits yet. Tap + Habit to add your first one.
            </PinnedCard>
          ) : (
          <LogoArcRail>
            {state.habits.map((h, idx) => {
              const tilts = [-1.4, -0.4, 0.7, 1.4];
              return (
                <PinnedCard
                  key={h.id}
                  small
                  pin="left"
                  colorIndex={idx}
                  tilt={tilts[idx % tilts.length]}
                  className={`p-3 ${h.completedToday ? 't-surface-2' : 't-surface'}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={(e) => toggleHabit(h.id, e)}
                      className="flex items-center gap-2.5 flex-1 text-left min-w-0"
                    >
                      <span className={`w-10 h-10 rounded-full ${h.acc || 't-a3'} border-2 t-border flex items-center justify-center text-lg shrink-0`}>
                        {h.emoji}
                      </span>
                      <div className="min-w-0">
                        <div className={`font-display font-bold text-sm truncate ${h.completedToday ? 'line-through opacity-60' : ''}`}>
                          {h.name}
                        </div>
                        <div className="text-[11px] font-bold t-muted flex items-center gap-1.5 flex-wrap">
                          <span>
                            🔥 {h.streak}d • {h.target}
                          </span>
                          {h.autoSyncedFrom === 'briefs' && (
                            <span className="px-1.5 py-0.2 rounded-full t-a4 border t-border t-ink text-[8.5px] font-display font-bold">
                              Briefs Sync
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => toggleHabit(h.id, e)}
                        className={`w-9 h-9 rounded-full border-2 t-border shadow-[2px_2px_0px_var(--shadow)] flex items-center justify-center font-bold ${
                          h.completedToday ? 't-a3' : 't-surface-2'
                        }`}
                      >
                        {h.completedToday ? '✓' : ''}
                      </button>
                      <button type="button" onClick={() => deleteHabit(h.id)} className="w-7 h-9 text-xs opacity-50 hover:opacity-100">
                        🗑️
                      </button>
                    </div>
                  </div>
                </PinnedCard>
              );
            })}
          </LogoArcRail>
          )}
        </div>
      ) : (
        <div className="space-y-3.5">
          <form onSubmit={handleInlineTodoAdd} className="neo-card-sm rounded-3xl t-surface-2 p-3.5 space-y-2.5">
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={todoInput}
                onChange={(e) => setTodoInput(e.target.value)}
                placeholder="Add a new task..."
                className="flex-1 px-3.5 py-2 pill-search text-xs font-bold"
              />
              <button type="submit" className="px-4 py-2 rounded-full t-a2 neo-btn-sm font-display font-bold text-xs">
                Add +
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={todoPriority}
                onChange={(e) => setTodoPriority(e.target.value)}
                className="px-3 py-1.5 rounded-full neo-input text-[11px] font-display font-bold"
              >
                <option value="high">🔴 High</option>
                <option value="medium">🟡 Med</option>
                <option value="low">🟢 Low</option>
              </select>
              <select
                value={todoCategory}
                onChange={(e) => setTodoCategory(e.target.value)}
                className="px-3 py-1.5 rounded-full neo-input text-[11px] font-display font-bold"
              >
                <option>Work</option>
                <option>Personal</option>
                <option>Money</option>
                <option>Travel</option>
                <option>Errands</option>
              </select>
            </div>
          </form>

          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-1.5">
              {['all', 'active', 'done'].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => updateState({ todoFilter: f })}
                  className={`px-3.5 py-1 rounded-full border-2 t-border font-display font-bold text-[11px] capitalize ${
                    state.todoFilter === f ? 't-a4 shadow-[2px_2px_0px_var(--shadow)]' : 't-surface t-muted'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            {state.todos.some((t) => t.done) && (
              <button type="button" onClick={clearCompletedTodos} className="text-[11px] font-display font-bold underline">
                Clear Done
              </button>
            )}
          </div>

          <div className="pt-0.5">
            {filteredTodos.length === 0 ? (
              <PinnedCard small pin="top" stickColor="yellow" className="t-surface p-5 text-center text-xs font-bold t-muted">
                Nothing here! ✨
              </PinnedCard>
            ) : (
              <LogoArcRail>
                {filteredTodos.map((t, idx) => {
                  const tilts = [-1.3, -0.3, 0.8, 1.3];
                  return (
                    <PinnedCard
                      key={t.id}
                      small
                      pin="left"
                      colorIndex={idx}
                      tilt={tilts[idx % tilts.length]}
                      className={`p-3 flex items-center gap-2.5 ${
                        t.done ? 't-surface-2 opacity-80' : 't-surface'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={(e) => toggleTodo(t.id, e)}
                        className={`w-7 h-7 rounded-full border-2 t-border shadow-[2px_2px_0px_var(--shadow)] flex items-center justify-center shrink-0 font-bold text-sm ${
                          t.done ? 't-a3' : 't-surface-2'
                        }`}
                      >
                        {t.done ? '✓' : ''}
                      </button>
                      <div onClick={(e) => toggleTodo(t.id, e)} className="flex-1 min-w-0 cursor-pointer">
                        <div className={`text-xs font-bold leading-snug ${t.done ? 'line-through opacity-60' : ''}`}>
                          {t.title}
                        </div>
                        <div className="flex gap-1.5 mt-1">
                          <span
                            className={`px-2 py-0.5 rounded-full border t-border text-[9px] font-display font-bold uppercase ${
                              t.priority === 'high' ? 't-a1' : t.priority === 'medium' ? 't-a2' : 't-a3'
                            }`}
                          >
                            {t.priority}
                          </span>
                          <span className="px-2 py-0.5 rounded-full t-surface-2 border t-border text-[9px] font-display font-bold">
                            {t.category}
                          </span>
                          {t.linkedSource?.kind === 'tripPacking' && (
                            <span className="px-2 py-0.5 rounded-full t-a3 border t-border text-[9px] font-display font-bold">
                              Synced Packing
                            </span>
                          )}
                        </div>
                      </div>
                      <button type="button" onClick={() => deleteTodo(t.id)} className="w-7 h-7 text-xs opacity-50 hover:opacity-100">
                        🗑️
                      </button>
                    </PinnedCard>
                  );
                })}
              </LogoArcRail>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
