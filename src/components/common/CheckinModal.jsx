import { useState } from 'react';
import { MOODS } from '../../data/constants';
import { useApp } from '../../context/AppContext';
import Modal from './Modal';

export default function CheckinModal() {
  const { state, updateState, selectedMood, setSelectedMood, closeModal, generatePetDailyNote } = useApp();
  const [energy, setEnergy] = useState(state.yesterdayCheckin.energy || 4);
  const [win, setWin] = useState(state.yesterdayCheckin.win || '');
  const [note, setNote] = useState(state.yesterdayCheckin.note || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    const map = Object.fromEntries(MOODS);
    const checkin = {
      mood: selectedMood,
      moodEmoji: map[selectedMood] || '🔥',
      energy: Number(energy),
      win: win.trim(),
      note: note.trim(),
    };
    const nextState = { ...state, yesterdayCheckin: checkin };
    updateState({ yesterdayCheckin: checkin });
    closeModal();
    generatePetDailyNote(nextState);
  };

  return (
    <Modal title="How was yesterday? 🌤️" onClose={closeModal}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-5 gap-1.5">
          {MOODS.map(([lbl, em]) => (
            <button
              key={lbl}
              type="button"
              onClick={() => setSelectedMood(lbl)}
              className={`py-2 rounded-xl border-2 t-border flex flex-col items-center ${
                selectedMood === lbl ? 't-a2 shadow-[2px_2px_0px_var(--shadow)]' : 't-surface'
              }`}
            >
              <span className="text-lg">{em}</span>
              <span className="text-[9px] font-display font-bold">{lbl}</span>
            </button>
          ))}
        </div>
        <div>
          <label className="block text-[11px] font-display font-bold uppercase mb-1">Energy (1-5)</label>
          <input type="range" min="1" max="5" value={energy} onChange={(e) => setEnergy(e.target.value)} className="w-full" />
        </div>
        <input
          type="text"
          value={win}
          onChange={(e) => setWin(e.target.value)}
          placeholder="Biggest win yesterday..."
          className="w-full px-3 py-2 rounded-xl neo-input text-xs font-bold"
        />
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Quick note (optional)..."
          className="w-full px-3 py-2 rounded-xl neo-input text-xs font-bold"
        />
        <button type="submit" className="w-full py-2.5 rounded-2xl t-a1 neo-btn font-display font-bold text-sm">
          Generate {state.pet.name}&apos;s AI Note ✨
        </button>
      </form>
    </Modal>
  );
}
