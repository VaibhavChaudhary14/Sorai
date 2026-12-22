import { PetAvatar } from '../../assets/pets';
import { SoraiSparkle } from '../../assets/SoraiLogo';
import { useApp } from '../../context/AppContext';
import { playPetVoice } from '../../services/petVoice';

export default function TopBar() {
  const { state, openModal, cycleCurrency, petQuip, petCheerKey, syncPulseKey } = useApp();
  const dateLabel = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  return (
    <header className="px-4 pt-3 pb-2.5 t-bg border-b-[1.5px] t-border flex items-center justify-between gap-2 shrink-0">
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          key={petCheerKey}
          id="header-pet-btn"
          type="button"
          onClick={() => {
            playPetVoice(state.pet.species);
            openModal('pethouse');
          }}
          title="Open Pet House & Profile"
          className={`relative shrink-0 w-11 h-11 rounded-full t-a2 border-[1.5px] t-border shadow-[1.5px_2px_0px_var(--shadow)] flex items-center justify-center active:translate-x-[1px] active:translate-y-[1px] ${petCheerKey > 0 ? 'pet-cheer' : ''}`}
        >
          <PetAvatar species={state.pet.species} accessory={state.pet.accessory} sizeClass="w-9 h-9" />
          <span
            key={`sync-${syncPulseKey}`}
            title="All modules auto-synced"
            className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full t-a3 border-[1.8px] t-border ${syncPulseKey > 0 ? 'pet-cheer' : ''}`}
          />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h1 className="font-serif font-bold text-[19px] leading-none tracking-tight truncate inline-flex items-center gap-0.5">
              Sorai
              <SoraiSparkle className="w-4 h-4 -mt-1.5" />
            </h1>
            <span className="px-2 py-0.5 text-[9px] font-display font-bold uppercase t-a5 border-[1.5px] t-border rounded-full">
              {state.pet.name}
            </span>
          </div>
          <p id="header-pet-quip" className="text-[11px] font-bold t-muted truncate mt-0.5">
            {petQuip}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => openModal('themes')}
          title="Switch Light / Dark Theme"
          className="w-8 h-8 rounded-full t-a5 border-[1.5px] t-border shadow-[1.5px_1.5px_0px_var(--shadow)] text-sm flex items-center justify-center active:translate-y-[1px]"
        >
          🎨
        </button>
        <button
          type="button"
          onClick={cycleCurrency}
          title="Switch Currency"
          className="w-8 h-8 rounded-full t-a3 border-[1.5px] t-border shadow-[1.5px_1.5px_0px_var(--shadow)] font-display font-bold text-xs flex items-center justify-center active:translate-y-[1px]"
        >
          {state.currency}
        </button>
        <div className="px-2.5 py-1.5 t-surface border-[1.5px] t-border rounded-full shadow-[1.5px_1.5px_0px_var(--shadow)] text-[10px] font-display font-bold">
          {dateLabel}
        </div>
      </div>
    </header>
  );
}
