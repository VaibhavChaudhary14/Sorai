import { useState } from 'react';
import { PET_ACCESSORIES, PET_PERSONALITIES, PET_SPECIES, PetAvatar } from '../../assets/pets';
import { useApp } from '../../context/AppContext';
import { spawnConfetti } from '../../services/helpers';
import { BlobBackdrop, SparkleStar } from '../common/ScrapbookDoodles';
import Modal from '../common/Modal';

export default function PetHouseDrawer() {
  const { state, updateState, closeModal, showToast, replayOnboarding, signOut, openModal, exportUserData, deleteUserAccount } = useApp();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const personality = PET_PERSONALITIES.find((p) => p.id === state.pet.personality);
  const bestStreak = state.habits.reduce((m, h) => Math.max(m, h.streak), 0);

  const handleFeedTreat = (event) => {
    updateState((prev) => ({
      ...prev,
      pet: { ...prev.pet, hearts: (prev.pet.hearts || 5) + 1 },
    }));
    spawnConfetti(event);
    showToast(`${state.pet.name} loves the pats! 💖`);
  };

  return (
    <Modal title="Pet House & Profile 🐾" onClose={closeModal}>
      {/* Organic Blob Backdrop Stage (Blobs + Loiseau Bleu stats inspired) */}
      <div className="neo-card rounded-3xl t-surface overflow-hidden mb-3 relative">
        <div className="relative h-24 overflow-hidden">
          <BlobBackdrop fill="var(--ink)" className="w-full h-24" />
          <SparkleStar color="var(--accent-2)" className="absolute top-3 left-4 w-5 h-5" />
          <SparkleStar color="var(--accent-1)" className="absolute top-4 right-5 w-4 h-4" />
        </div>

        <div className="px-4 pb-4 -mt-14 relative z-10 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full t-a2 border-[3px] t-border shadow-[3px_3px_0px_var(--shadow)] flex items-center justify-center mb-2">
            <PetAvatar species={state.pet.species} accessory={state.pet.accessory} sizeClass="w-20 h-20" />
          </div>
          <div className="font-serif font-bold text-2xl leading-tight">{state.pet.name}</div>
          <div className="text-[11px] font-bold t-muted mb-3">
            {state.profile.name}&apos;s <span className="editorial-italic t-ink">{personality?.label}</span>
          </div>

          {/* 3 Big Playful Stat Tiles */}
          <div className="grid grid-cols-3 gap-2 w-full mb-3">
            <div className="t-a1 border-2 t-border rounded-2xl py-2 px-1 shadow-[2px_2px_0px_var(--shadow)]">
              <div className="font-serif font-bold text-lg leading-none">{state.pet.hearts || 5}</div>
              <div className="text-[9px] font-display font-bold uppercase mt-0.5">Hearts ❤️</div>
            </div>
            <div className="t-a2 border-2 t-border rounded-2xl py-2 px-1 shadow-[2px_2px_0px_var(--shadow)]">
              <div className="font-serif font-bold text-lg leading-none">{bestStreak}d</div>
              <div className="text-[9px] font-display font-bold uppercase mt-0.5">Streak 🔥</div>
            </div>
            <div className="t-a3 border-2 t-border rounded-2xl py-2 px-1 shadow-[2px_2px_0px_var(--shadow)]">
              <div className="font-serif font-bold text-lg leading-none">{state.todos.filter((t) => t.done).length}</div>
              <div className="text-[9px] font-display font-bold uppercase mt-0.5">Tasks ✅</div>
            </div>
          </div>

          <button type="button" onClick={handleFeedTreat} className="px-5 py-2 rounded-full t-a5 neo-btn-sm text-xs font-display font-bold">
            Pat / Feed Treat 🍓
          </button>
        </div>
      </div>

      <div className="space-y-3 mb-4">
        <div>
          <label className="block text-[10px] font-display font-bold uppercase mb-1">Switch Companion</label>
          <div className="grid grid-cols-6 gap-1">
            {PET_SPECIES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => updateState((prev) => ({ ...prev, pet: { ...prev.pet, species: p.id } }))}
                className={`p-1 rounded-2xl border-2 t-border flex items-center justify-center ${
                  state.pet.species === p.id ? 't-a2 shadow-[2px_2px_0px_var(--shadow)]' : 't-surface'
                }`}
              >
                <PetAvatar species={p.id} accessory="none" sizeClass="w-8 h-8" extraClass="" />
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-[10px] font-display font-bold uppercase mb-1">Accessory</label>
          <div className="flex flex-wrap gap-1.5">
            {PET_ACCESSORIES.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => updateState((prev) => ({ ...prev, pet: { ...prev.pet, accessory: a.id } }))}
                className={`px-2.5 py-1 rounded-full border-2 t-border text-[11px] font-display font-bold ${
                  state.pet.accessory === a.id ? 't-a3 shadow-[1.5px_1.5px_0px_var(--shadow)]' : 't-surface'
                }`}
              >
                {a.emoji} {a.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-[10px] font-display font-bold uppercase mb-1">Pet Name</label>
          <input
            type="text"
            value={state.pet.name}
            onChange={(e) => updateState((prev) => ({ ...prev, pet: { ...prev.pet, name: e.target.value } }))}
            className="w-full px-3.5 py-2 rounded-full neo-input text-xs font-bold"
          />
        </div>
        <div>
          <label className="block text-[10px] font-display font-bold uppercase mb-1">
            Morning Reflection Time ⏰
          </label>
          <input
            type="time"
            value={state.profile?.morningTime || '08:00'}
            onChange={(e) =>
              updateState((prev) => ({
                ...prev,
                profile: { ...prev.profile, morningTime: e.target.value },
              }))
            }
            className="w-full px-3.5 py-2 rounded-full neo-input text-xs font-bold"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 pt-2.5 border-t-2 border-dashed t-border">
        <button type="button" onClick={replayOnboarding} className="py-2 rounded-full t-a4 neo-btn-sm text-xs font-display font-bold">
          ✨ Replay Setup
        </button>
        <button type="button" onClick={signOut} className="py-2 rounded-full t-a1 neo-btn-sm text-xs font-display font-bold">
          🚪 Sign Out
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 pt-2">
        <button type="button" onClick={exportUserData} className="py-2 rounded-full t-surface-2 neo-btn-sm text-[11px] font-display font-bold">
          📦 Export My Data
        </button>
        <button type="button" onClick={() => openModal('privacy')} className="py-2 rounded-full t-surface-2 neo-btn-sm text-[11px] font-display font-bold">
          🔒 Privacy &amp; Terms
        </button>
      </div>

      <div className="pt-2">
        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="w-full py-2 rounded-full t-surface-2 border-[1.5px] border-red-500 text-[11px] font-display font-bold text-red-500"
          >
            🗑️ Delete Account &amp; All Data
          </button>
        ) : (
          <div className="p-2.5 rounded-2xl t-surface-2 border-[1.5px] border-red-500 space-y-2">
            <div className="text-[11px] font-display font-bold t-ink">Permanently delete your account and cloud data?</div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setConfirmDelete(false)} className="py-1.5 rounded-full t-surface neo-btn-sm text-[11px] font-display font-bold">
                Cancel
              </button>
              <button type="button" onClick={deleteUserAccount} className="py-1.5 rounded-full bg-red-600 text-white border-[1.5px] t-border text-[11px] font-display font-bold">
                Yes, Delete
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
