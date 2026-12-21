import { useApp } from '../context/AppContext';
import { fmtMoney } from '../services/helpers';

export default function MoneyPage() {
  const {
    state,
    updateState,
    openQuickAdd,
    deleteTransaction,
    deleteEventGoal,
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
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => updateState({ moneySubTab: 'wallet' })}
          className={`py-2 rounded-t-2xl rounded-b-lg border-2 t-border font-display font-bold text-[11px] ${
            state.moneySubTab === 'wallet' ? 't-a3 shadow-[2.5px_2.5px_0px_var(--shadow)] -translate-y-0.5' : 't-surface t-muted'
          }`}
        >
          💳 Wallet
        </button>
        <button
          type="button"
          onClick={() => updateState({ moneySubTab: 'events' })}
          className={`py-2 rounded-t-2xl rounded-b-lg border-2 t-border font-display font-bold text-[11px] ${
            state.moneySubTab === 'events' ? 't-a2 shadow-[2.5px_2.5px_0px_var(--shadow)] -translate-y-0.5' : 't-surface t-muted'
          }`}
        >
          🎁 Events/Items
        </button>
        <button
          type="button"
          onClick={() => updateState({ moneySubTab: 'trips' })}
          className={`py-2 rounded-t-2xl rounded-b-lg border-2 t-border font-display font-bold text-[11px] ${
            state.moneySubTab === 'trips' ? 't-a4 shadow-[2.5px_2.5px_0px_var(--shadow)] -translate-y-0.5' : 't-surface t-muted'
          }`}
        >
          ✈️ Trip Money
        </button>
      </div>

      {state.moneySubTab === 'wallet' ? (
        <div className="space-y-3.5">
          <section className="neo-card rounded-3xl t-a3 p-4">
            <div className="flex items-start justify-between mb-2">
              <div>
                <span className="px-2 py-0.5 t-surface t-ink border t-border rounded-full text-[10px] font-display font-bold uppercase">
                  Net Balance
                </span>
                <div className="font-serif font-bold text-3xl mt-1 leading-none">{fmtMoney(bal, state.currency)}</div>
              </div>
              <button
                type="button"
                onClick={() => openQuickAdd('money')}
                className="px-3 py-1.5 rounded-xl t-a2 neo-btn-sm text-xs font-display font-bold"
              >
                + Log
              </button>
            </div>
            <div className="mb-2.5">
              <div className="flex justify-between text-[10px] font-display font-bold mb-1">
                <span>
                  Monthly Budget: {fmtMoney(exp, state.currency)} / {fmtMoney(state.monthlyBudget, state.currency)}
                </span>
                <span>{budgetPct}%</span>
              </div>
              <div className="w-full h-3 t-surface border-2 t-border rounded-full overflow-hidden">
                <div
                  className={`h-full ${budgetPct > 90 ? 't-a1' : 't-a2'} border-r-2 t-border`}
                  style={{ width: `${Math.max(budgetPct, 4)}%` }}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="t-surface t-ink border-2 t-border rounded-xl p-2 shadow-[2px_2px_0px_var(--shadow)]">
                <div className="text-[10px] font-display font-bold uppercase t-muted">Income</div>
                <div className="font-display font-bold text-sm">+{fmtMoney(inc, state.currency)}</div>
              </div>
              <div className="t-surface t-ink border-2 t-border rounded-xl p-2 shadow-[2px_2px_0px_var(--shadow)]">
                <div className="text-[10px] font-display font-bold uppercase t-muted">Spent</div>
                <div className="font-display font-bold text-sm">-{fmtMoney(exp, state.currency)}</div>
              </div>
            </div>
          </section>

          {catEntries.length > 0 && (
            <section className="neo-card-sm rounded-2xl t-surface p-3">
              <div className="text-[11px] font-display font-bold uppercase t-muted mb-2">Category Breakdown</div>
              <div className="w-full h-3.5 rounded-full border-2 t-border overflow-hidden flex mb-2 t-surface-2">
                {catEntries.map(([c, a], i) => (
                  <div
                    key={c}
                    className={`${accs[i % accs.length]} h-full border-r t-border`}
                    style={{ width: `${Math.max((a / exp) * 100, 6)}%` }}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {catEntries.map(([c, a]) => (
                  <span key={c} className="px-2 py-0.5 rounded-lg t-surface-2 border t-border text-[10px] font-display font-bold">
                    {c}: {fmtMoney(a, state.currency)}
                  </span>
                ))}
              </div>
            </section>
          )}

          <div className="space-y-2">
            {state.transactions.map((tx) => (
              <div key={tx.id} className="neo-card-sm rounded-2xl t-surface p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-9 h-9 rounded-xl border-2 t-border flex items-center justify-center text-sm shrink-0 ${
                      tx.type === 'income' ? 't-a3' : 't-a1'
                    }`}
                  >
                    {tx.type === 'income' ? '💰' : '🛍️'}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{tx.title}</div>
                    <div className="text-[10px] font-semibold t-muted">
                      {tx.category} • {tx.date}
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
              </div>
            ))}
          </div>
        </div>
      ) : state.moneySubTab === 'events' ? (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif font-bold text-xl leading-none">Events &amp; Item Pots</h2>
              <p className="text-[11px] font-bold t-muted mt-0.5">Save for items or track event budgets</p>
            </div>
            <button
              type="button"
              onClick={() => openQuickAdd('event')}
              className="px-3 py-1.5 rounded-xl t-a1 neo-btn-sm text-xs font-display font-bold"
            >
              + Pot
            </button>
          </div>
          {state.eventGoals.map((ev) => {
            const total = ev.entries.reduce((s, e) => s + Number(e.amount), 0);
            const pct = ev.target > 0 ? Math.min(100, Math.round((total / ev.target) * 100)) : 0;
            return (
              <article key={ev.id} className="neo-card rounded-3xl t-surface p-3.5">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`w-10 h-10 rounded-xl ${ev.acc || 't-a4'} border-2 t-border flex items-center justify-center text-lg shrink-0`}>
                      {ev.emoji}
                    </span>
                    <div className="min-w-0">
                      <span className="px-1.5 py-0.5 rounded-md t-surface-2 border t-border text-[9px] font-display font-bold uppercase">
                        {ev.type}
                      </span>
                      <h3 className="font-display font-bold text-sm truncate mt-0.5">{ev.name}</h3>
                    </div>
                  </div>
                  <button type="button" onClick={() => deleteEventGoal(ev.id)} className="text-xs opacity-45 hover:opacity-100">
                    🗑️
                  </button>
                </div>
                <div className="p-2.5 rounded-2xl t-surface-2 border-2 t-border mb-2.5">
                  <div className="flex justify-between text-xs font-display font-bold mb-1">
                    <span>
                      {fmtMoney(total, state.currency)} / {fmtMoney(ev.target, state.currency)}
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div className="w-full h-3 t-surface border-2 t-border rounded-full overflow-hidden">
                    <div className={`h-full ${ev.acc || 't-a4'} border-r-2 t-border`} style={{ width: `${Math.max(pct, 4)}%` }} />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openEventEntryModal(ev.id)}
                  className="w-full py-2 rounded-xl t-a2 neo-btn-sm font-display font-bold text-xs"
                >
                  + Log Entry
                </button>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3.5">
          <div className="neo-card rounded-3xl t-a4 p-4 flex justify-between items-center">
            <div>
              <span className="px-2 py-0.5 t-surface t-ink border t-border rounded-full text-[10px] font-display font-bold uppercase">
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
              className="px-3 py-1.5 rounded-xl t-surface t-ink neo-btn-sm text-xs font-display font-bold"
            >
              + Trip
            </button>
          </div>
          {state.trips.map((tr) => {
            const sp = tr.expenses.reduce((s, e) => s + Number(e.amount), 0);
            const pct = tr.budget > 0 ? Math.min(100, Math.round((sp / tr.budget) * 100)) : 0;
            return (
              <article key={tr.id} className="neo-card rounded-3xl t-surface p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`w-9 h-9 rounded-xl ${tr.acc || 't-a3'} border-2 t-border flex items-center justify-center text-lg`}>
                      {tr.emoji}
                    </span>
                    <div>
                      <h3 className="font-display font-bold text-sm">{tr.name}</h3>
                      <span className="text-[10px] font-bold t-muted">
                        {fmtMoney(sp, state.currency)} / {fmtMoney(tr.budget, state.currency)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openTripDetail(tr.id, 'money')}
                    className="px-2.5 py-1 rounded-xl t-surface-2 neo-btn-sm text-[10px] font-display font-bold"
                  >
                    Open →
                  </button>
                </div>
                <div className="w-full h-3 t-surface-2 border-2 t-border rounded-full overflow-hidden">
                  <div
                    className={`h-full ${pct > 90 ? 't-a1' : 't-a3'} border-r-2 t-border`}
                    style={{ width: `${Math.max(pct, 4)}%` }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => openTripExpenseModal(tr.id)}
                  className="w-full py-2 rounded-xl t-a2 neo-btn-sm font-display font-bold text-xs"
                >
                  + Log Trip Expense
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
