import { PET_ACCESSORIES, PET_PERSONALITIES, PET_SPECIES, PetAvatar } from '../../assets/pets';
import { useApp } from '../../context/AppContext';
import { spawnConfetti } from '../../services/helpers';
import Modal from '../common/Modal';

export default function PetHouseDrawer() {
  const { state, updateState, closeModal, showToast, replayOnboarding, signOut } = useApp();
  const personality = PET_PERSONALITIES.find((p) => p.id === state.pet.personality);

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
      <div className="neo-card rounded-3xl t-a5 p-4 flex flex-col items-center text-center mb-3">
        <div className="w-20 h-20 rounded-2xl t-surface border-2 t-border flex items-center justify-center mb-2">
          <PetAvatar species={state.pet.species} accessory={state.pet.accessory} sizeClass="w-16 h-16" />
        </div>
        <div className="font-serif font-bold text-xl">
          {state.pet.name} • ❤️ {state.pet.hearts || 5}
        </div>
        <div className="text-xs font-bold opacity-85 mb-2.5">
          {state.profile.name}&apos;s {personality?.label}
        </div>
        <button type="button" onClick={handleFeedTreat} className="px-4 py-1.5 rounded-xl t-a2 neo-btn-sm text-xs font-display font-bold">
          Pat / Feed Treat 🍓
        </button>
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
                className={`p-1 rounded-xl border-2 t-border flex items-center justify-center ${
                  state.pet.species === p.id ? 't-a2' : 't-surface'
                }`}
              >
                <PetAvatar species={p.id} accessory="none" sizeClass="w-8 h-8" extraClass="" />
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-[10px] font-display font-bold uppercase mb-1">Accessory</label>
          <div className="flex flex-wrap gap-1">
            {PET_ACCESSORIES.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => updateState((prev) => ({ ...prev, pet: { ...prev.pet, accessory: a.id } }))}
                className={`px-2 py-1 rounded-lg border-2 t-border text-[11px] font-display font-bold ${
                  state.pet.accessory === a.id ? 't-a3' : 't-surface'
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
            className="w-full px-3 py-2 rounded-xl neo-input text-xs font-bold"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 pt-2 border-t-2 border-dashed t-border">
        <button type="button" onClick={replayOnboarding} className="py-2 rounded-xl t-a4 neo-btn-sm text-xs font-display font-bold">
          ✨ Replay Onboarding
        </button>
        <button type="button" onClick={signOut} className="py-2 rounded-xl t-a1 neo-btn-sm text-xs font-display font-bold">
          🚪 Sign Out
        </button>
      </div>
    </Modal>
  );
}
