import { useState } from 'react';
import { ArtCard } from '../assets/artCards';
import { VISION_STICKERS } from '../assets/stickers';
import { useApp } from '../context/AppContext';
import { daysUntil, fmtMoney } from '../services/helpers';

export default function PlanPage() {
  const {
    state,
    updateState,
    openQuickAdd,
    deleteTrip,
    openItineraryModal,
    deleteItineraryStop,
    openTripExpenseModal,
    deleteTripExpense,
    togglePackingItem,
    deletePackingItem,
    addPackingItem,
    openVisionEditor,
    cycleVisionStatus,
    deleteVision,
  } = useApp();

  const [packingInput, setPackingInput] = useState('');

  const tr = state.trips.find((t) => t.id === state.selectedTripId) || state.trips[0];
  const visionItems = state.visions.filter((v) => v.scope === state.visionScope);

  const handleAddPacking = (e) => {
    e.preventDefault();
    const val = packingInput.trim();
    if (!tr || !val) return;
    addPackingItem(tr.id, val);
    setPackingInput('');
  };

  return (
    <div className="space-y-4 animate-pop">
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => updateState({ planSubTab: 'trips' })}
          className={`py-2.5 rounded-t-2xl rounded-b-lg border-2 t-border font-display font-bold text-xs ${
            state.planSubTab === 'trips' ? 't-a3 shadow-[3px_3px_0px_var(--shadow)] -translate-y-0.5' : 't-surface t-muted'
          }`}
        >
          ✈️ Trip Planner
        </button>
        <button
          type="button"
          onClick={() => updateState({ planSubTab: 'vision' })}
          className={`py-2.5 rounded-t-2xl rounded-b-lg border-2 t-border font-display font-bold text-xs ${
            state.planSubTab === 'vision' ? 't-a5 shadow-[3px_3px_0px_var(--shadow)] -translate-y-0.5' : 't-surface t-muted'
          }`}
        >
          ✨ Vision Board
        </button>
      </div>

      {state.planSubTab === 'trips' ? (
        <div className="space-y-3.5">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4">
            {state.trips.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => updateState({ selectedTripId: t.id })}
                className={`shrink-0 px-3 py-2 rounded-2xl border-2 t-border font-display font-bold text-xs flex items-center gap-1.5 ${
                  tr && t.id === tr.id ? `${t.acc || 't-a3'} shadow-[2.5px_2.5px_0px_var(--shadow)]` : 't-surface t-muted'
                }`}
              >
                {t.emoji} {t.name}
              </button>
            ))}
            <button
              type="button"
              onClick={() => openQuickAdd('trip')}
              className="shrink-0 px-3 py-2 rounded-2xl border-2 border-dashed t-border t-surface-2 font-display font-bold text-xs"
            >
              + Trip
            </button>
          </div>

          {!tr ? (
            <div className="neo-card rounded-3xl t-surface p-6 text-center text-xs font-bold">
              Plan your first adventure! ✈️
            </div>
          ) : (
            <>
              <section className={`neo-card rounded-3xl ${tr.acc || 't-a3'} p-4 flex justify-between items-start`}>
                <div>
                  <span className="px-2 py-0.5 rounded-full t-surface t-ink border t-border text-[10px] font-display font-bold uppercase">
                    {daysUntil(tr.startDate)}
                  </span>
                  <h2 className="font-serif font-bold text-2xl mt-1">
                    {tr.emoji} {tr.name}
                  </h2>
                  <p className="text-xs font-bold opacity-85">
                    📍 {tr.destination} • {tr.startDate}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteTrip(tr.id)}
                  className="w-8 h-8 rounded-xl t-surface t-ink border-2 t-border text-xs"
                >
                  🗑️
                </button>
              </section>

              <div className="grid grid-cols-3 gap-1.5 p-1 t-surface border-2 t-border rounded-2xl">
                {[
                  ['itinerary', '🗺️ Itinerary'],
                  ['money', '💸 Money'],
                  ['packing', '🎒 Packing'],
                ].map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => updateState({ tripDetailSubTab: id })}
                    className={`py-1.5 rounded-xl font-display font-bold text-[11px] ${
                      state.tripDetailSubTab === id ? 't-a2 border-2 t-border shadow-[1.5px_1.5px_0px_var(--shadow)]' : 't-muted'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              {state.tripDetailSubTab === 'itinerary' ? (
                <div className="space-y-2">
                  {tr.itinerary.map((s) => (
                    <div key={s.id} className="neo-card-sm rounded-2xl t-surface p-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="px-2 py-1 rounded-xl t-a5 border t-border text-[10px] font-display font-bold shrink-0">
                          {s.day}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold">{s.activity}</div>
                          <div className="text-[10px] t-muted font-semibold">🕒 {s.time}</div>
                        </div>
                      </div>
                      <button type="button" onClick={() => deleteItineraryStop(tr.id, s.id)} className="text-xs opacity-50">
                        ✕
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => openItineraryModal(tr.id)}
                    className="w-full py-2.5 rounded-2xl t-a2 neo-btn font-display font-bold text-xs"
                  >
                    + Add Activity
                  </button>
                </div>
              ) : state.tripDetailSubTab === 'money' ? (
                <div className="space-y-2">
                  {tr.expenses.map((ex) => (
                    <div key={ex.id} className="neo-card-sm rounded-2xl t-surface p-3 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-bold">{ex.title}</div>
                        <div className="text-[10px] t-muted font-semibold">
                          {ex.category} • {ex.date}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-display font-bold text-xs">-{fmtMoney(ex.amount, state.currency)}</span>
                        <button type="button" onClick={() => deleteTripExpense(tr.id, ex.id)} className="text-xs opacity-50">
                          🗑️
                        </button>
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => openTripExpenseModal(tr.id)}
                    className="w-full py-2.5 rounded-2xl t-a1 neo-btn font-display font-bold text-xs"
                  >
                    + Log Trip Expense
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {tr.packing.map((pk) => (
                    <div key={pk.id} className="neo-card-sm rounded-2xl t-surface p-2.5 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={(e) => togglePackingItem(tr.id, pk.id, e)}
                        className="flex items-center gap-2.5 flex-1 text-left"
                      >
                        <span
                          className={`w-6 h-6 rounded-lg border-2 t-border flex items-center justify-center text-xs font-bold ${
                            pk.done ? 't-a3' : 't-surface-2'
                          }`}
                        >
                          {pk.done ? '✓' : ''}
                        </span>
                        <span className={`text-xs font-bold ${pk.done ? 'line-through opacity-60' : ''}`}>{pk.item}</span>
                      </button>
                      <button type="button" onClick={() => deletePackingItem(tr.id, pk.id)} className="text-xs opacity-50">
                        ✕
                      </button>
                    </div>
                  ))}
                  <form onSubmit={handleAddPacking} className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={packingInput}
                      onChange={(e) => setPackingInput(e.target.value)}
                      placeholder="Add packing item..."
                      className="flex-1 px-3 py-2 rounded-xl neo-input text-xs font-bold"
                    />
                    <button type="submit" className="px-3.5 py-2 rounded-xl t-a3 neo-btn-sm text-xs font-display font-bold">
                      Add
                    </button>
                  </form>
                </div>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="p-1 t-surface border-2 t-border rounded-2xl grid grid-cols-2 gap-1 flex-1">
              <button
                type="button"
                onClick={() => updateState({ visionScope: 'month' })}
                className={`py-1.5 rounded-xl font-display font-bold text-xs ${
                  state.visionScope === 'month' ? 't-a2 border-2 t-border shadow-[1.5px_1.5px_0px_var(--shadow)]' : 't-muted'
                }`}
              >
                🌙 This Month
              </button>
              <button
                type="button"
                onClick={() => updateState({ visionScope: 'year' })}
                className={`py-1.5 rounded-xl font-display font-bold text-xs ${
                  state.visionScope === 'year' ? 't-a1 border-2 t-border shadow-[1.5px_1.5px_0px_var(--shadow)]' : 't-muted'
                }`}
              >
                🌟 This Year
              </button>
            </div>
            <button
              type="button"
              onClick={() => openVisionEditor()}
              className="px-3 py-2.5 rounded-2xl t-a1 neo-btn-sm text-xs font-display font-bold shrink-0"
            >
              + Vision
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            {visionItems.length === 0 ? (
              <div className="col-span-2 neo-card rounded-3xl t-surface p-6 text-center text-xs font-bold t-muted">
                Pin your first {state.visionScope}ly vision card! ✨
              </div>
            ) : (
              visionItems.map((v, idx) => {
                const stickerObj = VISION_STICKERS.find((s) => s.id === v.stickerId);
                return (
                  <article
                    key={v.id}
                    className={`neo-card rounded-2xl ${v.acc || 't-a2'} p-2.5 pt-4 relative flex flex-col justify-between ${
                      idx % 2 === 0 ? '-rotate-[0.7deg]' : 'rotate-[0.7deg]'
                    }`}
                  >
                    <div className="washi-tape" style={{ background: v.washiColor || '#FFD84D' }} />
                    <div>
                      <div className="relative mb-2">
                        {v.mediaType === 'upload' && v.imageData ? (
                          <img src={v.imageData} alt={v.title} className="w-full h-24 object-cover rounded-xl border-2 t-border" />
                        ) : v.mediaType === 'art' && v.artId ? (
                          <div className="w-full h-24 rounded-xl border-2 t-border overflow-hidden">
                            <ArtCard artId={v.artId} />
                          </div>
                        ) : (
                          <div className="w-full h-24 rounded-xl border-2 t-border t-surface flex items-center justify-center text-4xl">
                            {stickerObj?.emoji || '✨'}
                          </div>
                        )}
                        {v.mediaType !== 'sticker' && stickerObj && (
                          <span className="absolute -bottom-2 -right-1.5 w-7 h-7 rounded-full t-surface border-2 t-border shadow-[1.5px_1.5px_0px_var(--shadow)] flex items-center justify-center text-sm">
                            {stickerObj.emoji}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="px-1.5 py-0.5 rounded-md t-surface t-ink border t-border text-[9px] font-display font-bold uppercase">
                          {v.category}
                        </span>
                        <div className="flex gap-1">
                          <button type="button" onClick={() => openVisionEditor(v.id)} className="text-[11px] opacity-70 hover:opacity-100">
                            ✏️
                          </button>
                          <button type="button" onClick={() => deleteVision(v.id)} className="text-[11px] opacity-60 hover:opacity-100">
                            ✕
                          </button>
                        </div>
                      </div>
                      <h3 className="font-display font-bold text-xs leading-snug mb-0.5">{v.title}</h3>
                      <p className="font-hand text-[16px] leading-tight font-bold opacity-85 mb-2">&quot;{v.affirmation}&quot;</p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => cycleVisionStatus(v.id, e)}
                      className="w-full py-1.5 rounded-xl border-2 t-border t-surface t-ink font-display font-bold text-[10px] shadow-[1.5px_1.5px_0px_var(--shadow)]"
                    >
                      {v.status}
                    </button>
                  </article>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
