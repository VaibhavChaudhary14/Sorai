import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import Modal from './Modal';

const MODES = [
  ['todo', '✅ To-Do', 't-a2'],
  ['habit', '🔥 Habit', 't-a3'],
  ['money', '💸 Money', 't-a3'],
  ['event', '🎁 Pot', 't-a1'],
  ['trip', '✈️ Trip', 't-a4'],
  ['vision', '✨ Vision', 't-a5'],
];

export default function QuickAddModal() {
  const {
    state,
    qaMode,
    setQaMode,
    closeModal,
    showToast,
    openVisionEditor,
    addTodo,
    addHabit,
    addTransaction,
    addEventGoal,
    addTrip,
  } = useApp();

  const [todoTitle, setTodoTitle] = useState('');
  const [todoPrio, setTodoPrio] = useState('medium');
  const [todoCat, setTodoCat] = useState('Work');

  const [habitName, setHabitName] = useState('');
  const [habitTarget, setHabitTarget] = useState('');

  const [moneyType, setMoneyType] = useState('expense');
  const [moneyAmt, setMoneyAmt] = useState('');
  const [moneyTitle, setMoneyTitle] = useState('');
  const [moneyCat, setMoneyCat] = useState('Food');

  const [evName, setEvName] = useState('');
  const [evType, setEvType] = useState('Buy an Item');
  const [evTarget, setEvTarget] = useState('');

  const [trName, setTrName] = useState('');
  const [trDest, setTrDest] = useState('');
  const [trDate, setTrDate] = useState('2027-02-14');
  const [trBudget, setTrBudget] = useState('');

  return (
    <Modal title="Quick Create ✨" onClose={closeModal}>
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-3">
        {MODES.map(([id, lbl, acc]) => (
          <button
            key={id}
            type="button"
            onClick={() => (id === 'vision' ? openVisionEditor() : setQaMode(id))}
            className={`shrink-0 px-3 py-1.5 rounded-full border-2 t-border font-display font-bold text-xs ${
              qaMode === id ? `${acc} shadow-[2px_2px_0px_var(--shadow)]` : 't-surface t-muted'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      {qaMode === 'todo' ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addTodo({ title: todoTitle.trim(), priority: todoPrio, category: todoCat });
            closeModal();
            showToast('To-Do added! ✅');
          }}
          className="space-y-2.5"
        >
          <input
            type="text"
            required
            value={todoTitle}
            onChange={(e) => setTodoTitle(e.target.value)}
            placeholder="Task title..."
            className="w-full px-3 py-2.5 rounded-xl neo-input text-xs font-bold"
          />
          <div className="grid grid-cols-2 gap-2">
            <select value={todoPrio} onChange={(e) => setTodoPrio(e.target.value)} className="px-2.5 py-2 rounded-xl neo-input text-xs font-bold">
              <option value="high">🔴 High</option>
              <option value="medium">🟡 Med</option>
              <option value="low">🟢 Low</option>
            </select>
            <select value={todoCat} onChange={(e) => setTodoCat(e.target.value)} className="px-2.5 py-2 rounded-xl neo-input text-xs font-bold">
              <option>Work</option>
              <option>Personal</option>
              <option>Money</option>
              <option>Travel</option>
            </select>
          </div>
          <button type="submit" className="w-full py-2.5 rounded-2xl t-a2 neo-btn font-display font-bold text-sm">
            Add To-Do
          </button>
        </form>
      ) : qaMode === 'habit' ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addHabit({ name: habitName.trim(), target: habitTarget.trim() });
            closeModal();
            showToast('Habit created! 🔥');
          }}
          className="space-y-2.5"
        >
          <input
            type="text"
            required
            value={habitName}
            onChange={(e) => setHabitName(e.target.value)}
            placeholder="Habit name..."
            className="w-full px-3 py-2.5 rounded-xl neo-input text-xs font-bold"
          />
          <input
            type="text"
            value={habitTarget}
            onChange={(e) => setHabitTarget(e.target.value)}
            placeholder="Target (e.g., 15m/day)"
            className="w-full px-3 py-2.5 rounded-xl neo-input text-xs font-bold"
          />
          <button type="submit" className="w-full py-2.5 rounded-2xl t-a3 neo-btn font-display font-bold text-sm">
            Create Habit
          </button>
        </form>
      ) : qaMode === 'money' ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addTransaction({ type: moneyType, amount: Number(moneyAmt), title: moneyTitle.trim(), category: moneyCat });
            closeModal();
            showToast('Transaction saved! 💸');
          }}
          className="space-y-2.5"
        >
          <div className="grid grid-cols-2 gap-2">
            <select value={moneyType} onChange={(e) => setMoneyType(e.target.value)} className="px-2.5 py-2 rounded-xl neo-input text-xs font-bold">
              <option value="expense">🛍️ Expense</option>
              <option value="income">💰 Income</option>
            </select>
            <input
              type="number"
              required
              min="1"
              value={moneyAmt}
              onChange={(e) => setMoneyAmt(e.target.value)}
              placeholder={`Amount (${state.currency})`}
              className="px-3 py-2 rounded-xl neo-input text-xs font-bold"
            />
          </div>
          <input
            type="text"
            required
            value={moneyTitle}
            onChange={(e) => setMoneyTitle(e.target.value)}
            placeholder="Description..."
            className="w-full px-3 py-2 rounded-xl neo-input text-xs font-bold"
          />
          <select value={moneyCat} onChange={(e) => setMoneyCat(e.target.value)} className="w-full px-2.5 py-2 rounded-xl neo-input text-xs font-bold">
            <option>Food</option>
            <option>Transport</option>
            <option>Shopping</option>
            <option>Travel</option>
            <option>Events</option>
            <option>Income</option>
          </select>
          <button type="submit" className="w-full py-2.5 rounded-2xl t-a3 neo-btn font-display font-bold text-sm">
            Save Transaction
          </button>
        </form>
      ) : qaMode === 'event' ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addEventGoal({ name: evName.trim(), type: evType, target: Number(evTarget) });
            closeModal();
            showToast('Pot created! 🎁');
          }}
          className="space-y-2.5"
        >
          <input
            type="text"
            required
            value={evName}
            onChange={(e) => setEvName(e.target.value)}
            placeholder="Item or Event name..."
            className="w-full px-3 py-2 rounded-xl neo-input text-xs font-bold"
          />
          <div className="grid grid-cols-2 gap-2">
            <select value={evType} onChange={(e) => setEvType(e.target.value)} className="px-2.5 py-2 rounded-xl neo-input text-xs font-bold">
              <option>Buy an Item</option>
              <option>Event</option>
              <option>Goal</option>
            </select>
            <input
              type="number"
              required
              min="1"
              value={evTarget}
              onChange={(e) => setEvTarget(e.target.value)}
              placeholder={`Target (${state.currency})`}
              className="px-3 py-2 rounded-xl neo-input text-xs font-bold"
            />
          </div>
          <button type="submit" className="w-full py-2.5 rounded-2xl t-a1 neo-btn font-display font-bold text-sm">
            Create Budget Pot
          </button>
        </form>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addTrip({ name: trName.trim(), destination: trDest.trim(), startDate: trDate, budget: Number(trBudget) });
            closeModal();
            showToast('Trip created! ✈️');
          }}
          className="space-y-2.5"
        >
          <input
            type="text"
            required
            value={trName}
            onChange={(e) => setTrName(e.target.value)}
            placeholder="Trip name..."
            className="w-full px-3 py-2 rounded-xl neo-input text-xs font-bold"
          />
          <input
            type="text"
            required
            value={trDest}
            onChange={(e) => setTrDest(e.target.value)}
            placeholder="Destination..."
            className="w-full px-3 py-2 rounded-xl neo-input text-xs font-bold"
          />
          <div className="grid grid-cols-2 gap-2">
            <input type="date" required value={trDate} onChange={(e) => setTrDate(e.target.value)} className="px-2.5 py-2 rounded-xl neo-input text-xs font-bold" />
            <input
              type="number"
              required
              min="1"
              value={trBudget}
              onChange={(e) => setTrBudget(e.target.value)}
              placeholder={`Budget (${state.currency})`}
              className="px-3 py-2 rounded-xl neo-input text-xs font-bold"
            />
          </div>
          <button type="submit" className="w-full py-2.5 rounded-2xl t-a4 neo-btn font-display font-bold text-sm">
            Create Trip ✈️
          </button>
        </form>
      )}
    </Modal>
  );
}
