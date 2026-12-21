import { PET_ACCESSORIES, PET_PERSONALITIES, PET_SPECIES, PetAvatar } from '../../assets/pets';
import { useApp } from '../../context/AppContext';

export default function PetAdopt() {
  const { obDraft, setObDraft, setObStep } = useApp();
  const currentSpecies = PET_SPECIES.find((p) => p.id === obDraft.petSpecies);

  return (
    <div className="space-y-4 animate-pop pb-4">
      {/* Live Pet Preview Stage */}
      <div className="neo-card rounded-3xl t-a5 p-4 flex flex-col items-center text-center">
        <div className="w-24 h-24 rounded-3xl t-surface border-2 t-border shadow-[3px_3px_0px_var(--shadow)] flex items-center justify-center mb-2">
          <PetAvatar species={obDraft.petSpecies} accessory={obDraft.petAccessory} sizeClass="w-20 h-20" />
        </div>
        <div className="font-serif font-bold text-xl">{obDraft.petName || 'Pip'}</div>
        <div className="text-[11px] font-bold opacity-85">{currentSpecies?.tagline}</div>
      </div>

      {/* 6 Pet Species */}
      <div>
        <label className="block text-[11px] font-display font-bold uppercase mb-1.5">1. Choose Your Companion</label>
        <div className="grid grid-cols-3 gap-2">
          {PET_SPECIES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setObDraft((prev) => ({ ...prev, petSpecies: p.id, petName: p.defaultName }))}
              className={`p-2 rounded-2xl border-2 t-border flex flex-col items-center gap-1 ${
                obDraft.petSpecies === p.id ? 't-a2 shadow-[2.5px_2.5px_0px_var(--shadow)]' : 't-surface'
              }`}
            >
              <PetAvatar species={p.id} accessory="none" sizeClass="w-11 h-11" extraClass="" />
              <span className="text-[11px] font-display font-bold">{p.defaultName}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Pet Name */}
      <div>
        <label className="block text-[11px] font-display font-bold uppercase mb-1">2. Name Your Pet</label>
        <input
          type="text"
          value={obDraft.petName}
          onChange={(e) => setObDraft((prev) => ({ ...prev, petName: e.target.value }))}
          placeholder="Give your pet a cute name..."
          className="w-full px-3 py-2 rounded-xl neo-input text-xs font-bold"
        />
      </div>

      {/* Pet Accessories */}
      <div>
        <label className="block text-[11px] font-display font-bold uppercase mb-1.5">3. Pick an Accessory</label>
        <div className="flex flex-wrap gap-1.5">
          {PET_ACCESSORIES.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setObDraft((prev) => ({ ...prev, petAccessory: a.id }))}
              className={`px-2.5 py-1.5 rounded-xl border-2 t-border text-xs font-display font-bold ${
                obDraft.petAccessory === a.id ? 't-a3 shadow-[2px_2px_0px_var(--shadow)]' : 't-surface'
              }`}
            >
              {a.emoji} {a.label}
            </button>
          ))}
        </div>
      </div>

      {/* Pet Personality */}
      <div>
        <label className="block text-[11px] font-display font-bold uppercase mb-1.5">4. Personality Vibe</label>
        <div className="grid grid-cols-2 gap-2">
          {PET_PERSONALITIES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setObDraft((prev) => ({ ...prev, petPersonality: p.id }))}
              className={`p-2.5 rounded-2xl border-2 t-border text-left ${
                obDraft.petPersonality === p.id ? 't-a1 shadow-[2px_2px_0px_var(--shadow)]' : 't-surface'
              }`}
            >
              <div className="text-xs font-display font-bold">
                {p.emoji} {p.label}
              </div>
              <div className="text-[10px] font-semibold opacity-80 mt-0.5">{p.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <button type="button" onClick={() => setObStep(3)} className="w-full py-3 rounded-2xl t-a2 neo-btn font-display font-bold text-sm">
        Next: About You →
      </button>
    </div>
  );
}
