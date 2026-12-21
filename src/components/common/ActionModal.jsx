import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import Modal from './Modal';

export default function ActionModal() {
  const { state, actionModal, closeModal, addEventEntry, addItineraryStop, addTripExpense } = useApp();

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [sync, setSync] = useState(true);
  const [category, setCategory] = useState('Flights');
  const [day, setDay] = useState('Day 2');
  const [time, setTime] = useState('04:00 PM');
  const [activity, setActivity] = useState('');

  if (!actionModal) return null;

  return (
    <Modal title={actionModal.title} onClose={closeModal}>
      {actionModal.kind === 'eventEntry' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addEventEntry(actionModal.id, { title: title.trim(), amount: Number(amount), sync });
            closeModal();
          }}
          className="space-y-2.5"
        >
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Description..."
            className="w-full px-3 py-2 rounded-xl neo-input text-xs font-bold"
          />
          <input
            type="number"
            required
            min="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder={`Amount (${state.currency})`}
            className="w-full px-3 py-2 rounded-xl neo-input text-xs font-bold"
          />
          <label className="flex items-center gap-2 text-xs font-bold">
            <input type="checkbox" checked={sync} onChange={(e) => setSync(e.target.checked)} />
            Auto-sync with Main Wallet &amp; Vision
          </label>
          <button type="submit" className="w-full py-2.5 rounded-2xl t-a2 neo-btn font-display font-bold text-sm">
            Save Entry
          </button>
        </form>
      )}

      {actionModal.kind === 'itinerary' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addItineraryStop(actionModal.id, { day, time, activity });
            closeModal();
          }}
          className="space-y-2.5"
        >
          <div className="grid grid-cols-2 gap-2">
            <input type="text" required value={day} onChange={(e) => setDay(e.target.value)} className="px-3 py-2 rounded-xl neo-input text-xs font-bold" />
            <input type="text" required value={time} onChange={(e) => setTime(e.target.value)} className="px-3 py-2 rounded-xl neo-input text-xs font-bold" />
          </div>
          <input
            type="text"
            required
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
            placeholder="Activity..."
            className="w-full px-3 py-2 rounded-xl neo-input text-xs font-bold"
          />
          <button type="submit" className="w-full py-2.5 rounded-2xl t-a3 neo-btn font-display font-bold text-sm">
            Add Stop
          </button>
        </form>
      )}

      {actionModal.kind === 'tripExpense' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addTripExpense(actionModal.id, { title: title.trim(), amount: Number(amount), category, sync });
            closeModal();
          }}
          className="space-y-2.5"
        >
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Description..."
            className="w-full px-3 py-2 rounded-xl neo-input text-xs font-bold"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              required
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={`Amount (${state.currency})`}
              className="px-3 py-2 rounded-xl neo-input text-xs font-bold"
            />
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-2.5 py-2 rounded-xl neo-input text-xs font-bold">
              <option>Flights</option>
              <option>Stay</option>
              <option>Food</option>
              <option>Transport</option>
              <option>Activities</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-xs font-bold">
            <input type="checkbox" checked={sync} onChange={(e) => setSync(e.target.checked)} />
            Auto-sync with Main Wallet &amp; Vision
          </label>
          <button type="submit" className="w-full py-2.5 rounded-2xl t-a1 neo-btn font-display font-bold text-sm">
            Save Expense
          </button>
        </form>
      )}
    </Modal>
  );
}
