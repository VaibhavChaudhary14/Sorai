import PinnedCard, { LinkStick, LogoArcRail, LogoSticksCluster } from '../components/common/PinnedCard';
import { ProgressRing, ScallopEdge } from '../components/common/ScrapbookDoodles';
import { useApp } from '../context/AppContext';
import { fmtMoney } from '../services/helpers';

export default function MoneyPage() {
  const {
    state,
    updateState,
    openQuickAdd,
    deleteTransaction,
    deleteEventGoal,
    deleteEventEntry,
    openEventEntryModal,
    openTripDetail,
    openTripExpenseModal,
  } = useApp();

  const inc = state.transactions.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
  const exp = state.transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
  const bal = inc - exp;
  const budgetPct = state.monthlyBudget > 0 ? Math.min(100, Math.round((exp / state.monthlyBudget) * 100)) : 0;

  const catTotals = {};
  state.transactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      catTotals[t.category] = (catTotals[t.category] || 0) + Number(t.amount);
    });
  const catEntries = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
  const accs = ['t-a1', 't-a4', 't-a2', 't-a5', 't-a3'];

  const totalTripBudget = state.trips.reduce((s, t) => s + Number(t.budget), 0);
  const totalTripSpent = state.trips.reduce((s, t) => s + t.expenses.reduce((es, e) => es + Number(e.amount), 0), 0);

  return (
    <div className="space-y-4 animate-pop">
      {/* Folder-tab switcher */}
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => updateState({ moneySubTab: 'wallet' })}
          className={`py-2 rounded-t-2xl rounded-b-lg border-2 t-border font-display font-bold text-[11px] transition-all ${
            state.moneySubTab === 'wallet' ? 't-a3 folder-tab-active' : 't-surface t-muted'
          }`}
        >
          💳 Wallet
        </button>
        <button
          type="button"
          onClick={() => updateState({ moneySubTab: 'events' })}
          className={`py-2 rounded-t-2xl rounded-b-lg border-2 t-border font-display font-bold text-[11px] transition-all ${
            state.moneySubTab === 'events' ? 't-a2 folder-tab-active' : 't-surface t-muted'
          }`}
        >
          🎁 Events/Items
        </button>
        <button
          type="button"
          onClick={() => updateState({ moneySubTab: 'trips' })}
          className={`py-2 rounded-t-2xl rounded-b-lg border-2 t-border font-display font-bold text-[11px] transition-all ${
            state.moneySubTab === 'trips' ? 't-a4 folder-tab-active' : 't-surface t-muted'
          }`}
        >
          ✈️ Trip Money
        </button>
      </div>

      {state.moneySubTab === 'wallet' ? (
        <div className="space-y-3.5">
          {/* Scalloped Balance Hero Card linked to Breakdown (Screen 2 ref) */}
          <div>
            <PinnedCard
              as="section"
              pin="top"
              stickColor="coral"
              rimColor="yellow"
              sideAccent
              sideLeftColor="coral"
              sideRightColor="yellow"
              tilt={-0.6}
              className="overflow-hidden t-surface"
            >
            <div className="t-a3 px-4 pt-4 pb-3 flex items-start justify-between">
              <div>
                <span className="px-2.5 py-0.5 t-surface t-ink border-[1.5px] t-border rounded-full text-[9.5px] font-display font-bold uppercase">
                  Net Balance
                </span>
                <div className="font-serif font-bold text-[34px] mt-1 leading-none">{fmtMoney(bal, state.currency)}</div>
              </div>
              <button
                type="button"
                onClick={() => openQuickAdd('money')}
                className="px-3.5 py-1.5 rounded-full t-a2 neo-btn-sm text-xs font-display font-bold"
              >
                + Log
              </button>
            </div>
            <ScallopEdge fill="var(--surface)" className="w-full h-3" />

            <div className="p-4 pt-3 space-y-3">
              <div>
                <div className="flex justify-between text-[10px] font-display font-bold mb-1">
                  <span>
                    Monthly Budget: {fmtMoney(exp, state.currency)} / {fmtMoney(state.monthlyBudget, state.currency)}
                  </span>
                  <span>{budgetPct}%</span>
                </div>
                <div className="w-full h-3 t-surface-2 border-2 t-border rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${budgetPct > 90 ? 't-a1' : 't-a2'} ${budgetPct > 0 && budgetPct < 98 ? 'border-r-2 t-border' : ''} transition-all`}
                    style={{ width: `${budgetPct > 0 ? Math.max(budgetPct, 6) : 0}%` }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="t-surface-2 t-ink border-2 t-border rounded-2xl p-2.5">
                  <div className="text-[10px] font-display font-bold uppercase t-muted">Income</div>
                  <div className="font-display font-bold text-sm">+{fmtMoney(inc, state.currency)}</div>
                </div>
                <div className="t-surface-2 t-ink border-2 t-border rounded-2xl p-2.5">
                  <div className="text-[10px] font-display font-bold uppercase t-muted">Spent</div>
                  <div className="font-display font-bold text-sm">-{fmtMoney(exp, state.currency)}</div>
                </div>
              </div>
            </div>
            </PinnedCard>

          {catEntries.length > 0 && (
            <>
              <LinkStick leftColor="var(--logo-coralLight)" rightColor="var(--logo-yellow)" />
              <PinnedCard
                as="section"
                small
                pin="none"
                rimColor="coralLight"
                tilt={0.5}
                className="t-surface p-3.5"
              >
                <div className="text-[10px] font-display font-bold uppercase t-muted mb-2">Category Breakdown</div>
                <div className="w-full h-3.5 rounded-full border-2 t-border overflow-hidden flex mb-2.5 t-surface-2">
                  {catEntries.map(([c, a], i) => (
                    <div
                      key={c}
                      className={`${accs[i % accs.length]} h-full border-r t-border`}
                      style={{ width: `${Math.max((a / exp) * 100, 6)}%` }}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {catEntries.map(([c, a], i) => (
                    <span
                      key={c}
                      className="pl-1.5 pr-2.5 py-0.5 rounded-full t-surface-2 border-[1.5px] t-border text-[10px] font-display font-bold inline-flex items-center gap-1"
                    >
                      <span className={`w-2.5 h-2.5 rounded-full border t-border ${accs[i % accs.length]}`} />
                      {c}: {fmtMoney(a, state.currency)}
                    </span>
                  ))}
                </div>
              </PinnedCard>
            </>
          )}
          </div>

          {state.transactions.length === 0 ? (
            <PinnedCard small pin="top" stickColor="yellow" className="t-surface p-5 text-center text-xs font-bold t-muted">
              No transactions yet. Tap + Log to track income or spending.
            </PinnedCard>
          ) : (
          <LogoArcRail>
            {state.transactions.map((tx, idx) => {
              const tilts = [-1.2, -0.3, 0.7, 1.3];
              return (
                <PinnedCard
                  key={tx.id}
                  small
                  pin="left"
                  colorIndex={idx}
                  tilt={tilts[idx % tilts.length]}
                  className="t-surface p-3 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-full border-2 t-border flex items-center justify-center text-sm shrink-0 ${
                        tx.type === 'income' ? 't-a3' : 't-a1'
                      }`}
                    >
                      {tx.type === 'income' ? '💰' : '🛍️'}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">{tx.title}</div>
                      <div className="text-[10px] font-semibold t-muted flex items-center gap-1 flex-wrap">
                        <span>
                          {tx.category} • {tx.date}
                        </span>
                        {tx.linkedSource && (
                          <span className="px-1.5 py-0.2 rounded-full t-a3 border t-border t-ink text-[8.5px] font-display font-bold">
                            Synced
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-display font-bold text-xs">
                      {tx.type === 'income' ? '+' : '-'}
                      {fmtMoney(tx.amount, state.currency)}
                    </span>
                    <button type="button" onClick={() => deleteTransaction(tx.id)} className="text-xs opacity-45 hover:opacity-100">
                      🗑️
                    </button>
                  </div>
                </PinnedCard>
              );
            })}
          </LogoArcRail>
          )}
        </div>
      ) : state.moneySubTab === 'events' ? (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif font-bold text-2xl leading-none flex items-center gap-1.5">
                Events &amp; <span className="editorial-italic">pots</span>
                <LogoSticksCluster className="-mt-1" />
              </h2>
              <p className="text-[11px] font-bold t-muted mt-0.5">Save for items or track event budgets</p>
            </div>
            <button
              type="button"
              onClick={() => openQuickAdd('event')}
              className="px-3.5 py-1.5 rounded-full t-a1 neo-btn-sm text-xs font-display font-bold"
            >
              + Pot
            </button>
          </div>
          {state.eventGoals.length === 0 ? (
            <PinnedCard small pin="top" stickColor="yellow" className="t-surface p-5 text-center text-xs font-bold t-muted">
              No event or savings pots yet. Tap + Pot to start one.
            </PinnedCard>
          ) : (
          <LogoArcRail>
            {state.eventGoals.map((ev, idx) => {
              const total = ev.entries.reduce((s, e) => s + Number(e.amount), 0);
              const pct = ev.target > 0 ? Math.min(100, Math.round((total / ev.target) * 100)) : 0;
              return (
                <PinnedCard
                  key={ev.id}
                  as="article"
                  pin="left"
                  colorIndex={idx}
                  tilt={idx % 2 === 0 ? -1.1 : 1.1}
                  className="t-surface p-3.5"
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ProgressRing percent={pct} size={54} stroke={5.5} color="var(--accent-1)" />
                      <div className="min-w-0">
                        <span className="px-2 py-0.5 rounded-full t-surface-2 border t-border text-[9px] font-display font-bold uppercase">
                          {ev.emoji} {ev.type}
                        </span>
                        <h3 className="font-display font-bold text-sm truncate mt-1">{ev.name}</h3>
                        <div className="text-[11px] font-bold t-muted">
                          {fmtMoney(total, state.currency)} / {fmtMoney(ev.target, state.currency)}
                        </div>
                      </div>
                    </div>
                    <button type="button" onClick={() => deleteEventGoal(ev.id)} className="text-xs opacity-45 hover:opacity-100 shrink-0">
                      🗑️
                    </button>
                  </div>
                  {ev.entries.length > 0 && (
                    <div className="mb-2.5 pt-2 border-t border-dashed t-border space-y-1">
                      {ev.entries.slice(0, 3).map((en) => (
                        <div key={en.id} className="flex items-center justify-between text-[10.5px] gap-2">
                          <span className="font-semibold t-muted truncate">{en.title}</span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="font-display font-bold">{fmtMoney(en.amount, state.currency)}</span>
                            <button
                              type="button"
                              onClick={() => deleteEventEntry(ev.id, en.id)}
                              className="opacity-50 hover:opacity-100"
                              title="Delete entry & sync Wallet"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => openEventEntryModal(ev.id)}
                    className="w-full py-2 rounded-full t-a2 neo-btn-sm font-display font-bold text-xs"
                  >
                    + Log Entry
                  </button>
                </PinnedCard>
              );
            })}
          </LogoArcRail>
          )}
        </div>
      ) : (
        <div className="space-y-3.5">
          <PinnedCard
            pin="corners"
            stickColor="yellow"
            rimColor="coralLight"
            sideAccent
            sideLeftColor="yellow"
            sideRightColor="coral"
            tilt={-0.6}
            className="overflow-hidden t-surface"
          >
            <div className="t-a4 p-4 flex justify-between items-center">
              <div>
                <span className="px-2 py-0.5 t-surface t-ink border t-border rounded-full text-[9.5px] font-display font-bold uppercase">
                  All Trips Money
                </span>
                <div className="font-serif font-bold text-2xl mt-1">
                  {fmtMoney(totalTripSpent, state.currency)}{' '}
                  <span className="text-sm opacity-75">/ {fmtMoney(totalTripBudget, state.currency)}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openQuickAdd('trip')}
                className="px-3.5 py-1.5 rounded-full t-surface t-ink neo-btn-sm text-xs font-display font-bold"
              >
                + Trip
              </button>
            </div>
          </PinnedCard>

          {state.trips.length === 0 ? (
            <PinnedCard small pin="top" stickColor="yellow" className="t-surface p-5 text-center text-xs font-bold t-muted">
              No trips yet. Tap + Trip to budget your first adventure.
            </PinnedCard>
          ) : (
          <LogoArcRail>
            {state.trips.map((tr, idx) => {
              const sp = tr.expenses.reduce((s, e) => s + Number(e.amount), 0);
              const pct = tr.budget > 0 ? Math.min(100, Math.round((sp / tr.budget) * 100)) : 0;
              return (
                <PinnedCard
                  key={tr.id}
                  as="article"
                  pin="left"
                  colorIndex={idx}
                  tilt={idx % 2 === 0 ? -1 : 1}
                  className="t-surface p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className={`w-10 h-10 rounded-full ${tr.acc || 't-a3'} border-2 t-border flex items-center justify-center text-lg`}>
                        {tr.emoji}
                      </span>
                      <div>
                        <h3 className="font-display font-bold text-sm">{tr.name}</h3>
                        <span className="text-[10px] font-bold t-muted">
                          {fmtMoney(sp, state.currency)} / {fmtMoney(tr.budget, state.currency)} ({pct}%)
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openTripDetail(tr.id, 'money')}
                      className="px-3 py-1 rounded-full t-surface-2 neo-btn-sm text-[10px] font-display font-bold"
                    >
                      Open →
                    </button>
                  </div>
                  <div className="w-full h-3 t-surface-2 border-2 t-border rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${pct > 90 ? 't-a1' : 't-a3'} ${pct > 0 && pct < 98 ? 'border-r-2 t-border' : ''} transition-all`}
                      style={{ width: `${pct > 0 ? Math.max(pct, 6) : 0}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => openTripExpenseModal(tr.id)}
                    className="w-full py-2 rounded-full t-a2 neo-btn-sm font-display font-bold text-xs"
                  >
                    + Log Trip Expense
                  </button>
                </PinnedCard>
              );
            })}
          </LogoArcRail>
          )}
        </div>
      )}
    </div>
  );
}
