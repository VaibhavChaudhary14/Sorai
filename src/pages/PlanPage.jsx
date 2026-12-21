import { useState } from 'react';
import { ArtCard } from '../assets/artCards';
import { VISION_STICKERS } from '../assets/stickers';
import PinnedCard, { LogoArcRail, LogoSticksCluster } from '../components/common/PinnedCard';
import { PostageStamp, ScallopEdge } from '../components/common/ScrapbookDoodles';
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
  const tripSpent = tr ? tr.expenses.reduce((s, e) => s + Number(e.amount), 0) : 0;
  const packedCount = tr ? tr.packing.filter((p) => p.done).length : 0;

  const handleAddPacking = (e) => {
    e.preventDefault();
    const val = packingInput.trim();
    if (!tr || !val) return;
    addPackingItem(tr.id, val);
    setPackingInput('');
  };

  return (
    <div className="space-y-4 animate-pop">
      {/* Folder-tab switcher */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => updateState({ planSubTab: 'trips' })}
          className={`py-2.5 rounded-t-2xl rounded-b-lg border-2 t-border font-display font-bold text-xs transition-all ${
            state.planSubTab === 'trips' ? 't-a3 folder-tab-active' : 't-surface t-muted'
          }`}
        >
          ✈️ Trip Planner
        </button>
        <button
          type="button"
          onClick={() => updateState({ planSubTab: 'vision' })}
          className={`py-2.5 rounded-t-2xl rounded-b-lg border-2 t-border font-display font-bold text-xs transition-all ${
            state.planSubTab === 'vision' ? 't-a5 folder-tab-active' : 't-surface t-muted'
          }`}
        >
          ✨ Vision Board
        </button>
      </div>

      {state.planSubTab === 'trips' ? (
        <div className="space-y-3.5">
          {/* Trip Switcher Pills */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4">
            {state.trips.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => updateState({ selectedTripId: t.id })}
                className={`shrink-0 px-3.5 py-2 rounded-full border-2 t-border font-display font-bold text-xs flex items-center gap-1.5 ${
                  tr && t.id === tr.id ? `${t.acc || 't-a3'} shadow-[2.5px_2.5px_0px_var(--shadow)]` : 't-surface t-muted'
                }`}
              >
                {t.emoji} {t.name}
              </button>
            ))}
            <button
              type="button"
              onClick={() => openQuickAdd('trip')}
              className="shrink-0 px-3.5 py-2 rounded-full border-2 border-dashed t-border t-surface-2 font-display font-bold text-xs"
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
              {/* Travel Journal Scrapbook Hero Card with side-ear arcs (Screen 2 ref) */}
              <PinnedCard
                as="section"
                pin="corners"
                stickColor="coral"
                rimColor="yellow"
                sideAccent
                sideLeftColor="coral"
                sideRightColor="yellow"
                tilt={-0.6}
                className="overflow-hidden t-surface"
              >
                <div className={`${tr.acc || 't-a3'} px-4 pt-4 pb-3 relative`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full t-surface t-ink border-[1.5px] t-border text-[9.5px] font-display font-bold uppercase">
                        {daysUntil(tr.startDate)}
                      </div>
                      <h2 className="font-serif font-bold text-[26px] leading-tight mt-1.5">
                        {tr.emoji} {tr.name}
                      </h2>
                      <p className="text-xs font-bold opacity-85 mt-0.5">
                        📍 {tr.destination} • {tr.startDate}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <PostageStamp top="TRIP" bottom={tr.emoji} className="t-ink opacity-70" />
                      <button
                        type="button"
                        onClick={() => deleteTrip(tr.id)}
                        className="w-8 h-8 rounded-full t-surface t-ink border-2 t-border text-xs flex items-center justify-center"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
                <ScallopEdge fill="var(--surface)" className="w-full h-3" />

                {/* 3-Column Scrapbook Recap Stat Bar */}
                <div className="grid grid-cols-3 divide-x-2 divide-dashed t-border px-2 py-3 text-center">
                  <div>
                    <div className="font-serif font-bold text-lg leading-none">{tr.itinerary.length}</div>
                    <div className="text-[9px] font-display font-bold uppercase t-muted mt-0.5">Stops</div>
                  </div>
                  <div>
                    <div className="font-serif font-bold text-lg leading-none truncate px-1">
                      {fmtMoney(tripSpent, state.currency)}
                    </div>
                    <div className="text-[9px] font-display font-bold uppercase t-muted mt-0.5">Spent</div>
                  </div>
                  <div>
                    <div className="font-serif font-bold text-lg leading-none">
                      {packedCount}/{tr.packing.length}
                    </div>
                    <div className="text-[9px] font-display font-bold uppercase t-muted mt-0.5">Packed</div>
                  </div>
                </div>
              </PinnedCard>

              {/* Sub-tab Pill Switcher */}
              <div className="grid grid-cols-3 gap-1 p-1 t-surface border-2 t-border rounded-full shadow-[2px_2px_0px_var(--shadow)]">
                {[
                  ['itinerary', '🗺️ Itinerary'],
                  ['money', '💸 Money'],
                  ['packing', '🎒 Packing'],
                ].map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => updateState({ tripDetailSubTab: id })}
                    className={`py-1.5 rounded-full font-display font-bold text-[11px] transition-all ${
                      state.tripDetailSubTab === id ? 't-a2 border-2 t-border shadow-[1.5px_1.5px_0px_var(--shadow)]' : 't-muted'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              {state.tripDetailSubTab === 'itinerary' ? (
                <div className="space-y-3">
                  {/* Dotted Journey Vertical Timeline (Travel Journal ref!) */}
                  <div className="relative pl-5 space-y-2.5">
                    <div className="timeline-line absolute left-[7px] top-3 bottom-3" aria-hidden="true" />
                    {tr.itinerary.map((s, i) => {
                      const dotAcc = ['t-a2', 't-a3', 't-a4', 't-a5', 't-a1'][i % 5];
                      return (
                        <div key={s.id} className="relative flex items-center gap-2">
                          <span className={`absolute -left-[20px] w-3.5 h-3.5 rounded-full ${dotAcc} border-2 t-border`} />
                          <PinnedCard
                            small
                            pin="left"
                            colorIndex={i}
                            tilt={i % 2 === 0 ? -1 : 1}
                            className="flex-1 p-3 flex items-center justify-between gap-2 t-surface"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className={`px-2 py-1 rounded-xl ${dotAcc} border t-border text-[10px] font-display font-bold shrink-0`}>
                                {s.day}
                              </span>
                              <div className="min-w-0">
                                <div className="text-xs font-bold leading-snug">{s.activity}</div>
                                <div className="text-[10px] t-muted font-semibold">🕒 {s.time}</div>
                              </div>
                            </div>
                            <button type="button" onClick={() => deleteItineraryStop(tr.id, s.id)} className="text-xs opacity-50 hover:opacity-100 shrink-0">
                              ✕
                            </button>
                          </PinnedCard>
                        </div>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => openItineraryModal(tr.id)}
                    className="w-full py-2.5 rounded-full t-a2 neo-btn font-display font-bold text-xs"
                  >
                    + Add Activity
                  </button>
                </div>
              ) : state.tripDetailSubTab === 'money' ? (
                <div className="space-y-2.5">
                  <LogoArcRail>
                    {tr.expenses.map((ex, idx) => (
                      <PinnedCard
                        key={ex.id}
                        small
                        pin="left"
                        colorIndex={idx}
                        tilt={idx % 2 === 0 ? -1 : 1}
                        className="t-surface p-3 flex items-center justify-between"
                      >
                        <div>
                          <div className="text-xs font-bold">{ex.title}</div>
                          <div className="text-[10px] t-muted font-semibold">
                            {ex.category} • {ex.date}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-display font-bold text-xs">-{fmtMoney(ex.amount, state.currency)}</span>
                          <button type="button" onClick={() => deleteTripExpense(tr.id, ex.id)} className="text-xs opacity-50 hover:opacity-100">
                            🗑️
                          </button>
                        </div>
                      </PinnedCard>
                    ))}
                  </LogoArcRail>
                  <button
                    type="button"
                    onClick={() => openTripExpenseModal(tr.id)}
                    className="w-full py-2.5 rounded-full t-a1 neo-btn font-display font-bold text-xs"
                  >
                    + Log Trip Expense
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <LogoArcRail>
                    {tr.packing.map((pk, idx) => (
                      <PinnedCard
                        key={pk.id}
                        small
                        pin="left"
                        colorIndex={idx}
                        tilt={idx % 2 === 0 ? -1.1 : 0.9}
                        className="t-surface p-2.5 flex items-center justify-between gap-2"
                      >
                        <button
                          type="button"
                          onClick={(e) => togglePackingItem(tr.id, pk.id, e)}
                          className="flex items-center gap-2.5 flex-1 text-left"
                        >
                          <span
                            className={`w-6 h-6 rounded-full border-2 t-border flex items-center justify-center text-xs font-bold ${
                              pk.done ? 't-a3' : 't-surface-2'
                            }`}
                          >
                            {pk.done ? '✓' : ''}
                          </span>
                          <span className={`text-xs font-bold ${pk.done ? 'line-through opacity-60' : ''}`}>{pk.item}</span>
                        </button>
                        <button type="button" onClick={() => deletePackingItem(tr.id, pk.id)} className="text-xs opacity-50 hover:opacity-100">
                          ✕
                        </button>
                      </PinnedCard>
                    ))}
                  </LogoArcRail>
                  <form onSubmit={handleAddPacking} className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={packingInput}
                      onChange={(e) => setPackingInput(e.target.value)}
                      placeholder="Add packing item..."
                      className="flex-1 px-3.5 py-2 pill-search text-xs font-bold"
                    />
                    <button type="submit" className="px-4 py-2 rounded-full t-a3 neo-btn-sm text-xs font-display font-bold">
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
          {/* Vision Board Header */}
          <div className="flex items-center justify-between gap-2">
            <div className="p-1 t-surface border-2 t-border rounded-full grid grid-cols-2 gap-1 flex-1 shadow-[2px_2px_0px_var(--shadow)]">
              <button
                type="button"
                onClick={() => updateState({ visionScope: 'month' })}
                className={`py-1.5 rounded-full font-display font-bold text-xs transition-all ${
                  state.visionScope === 'month' ? 't-a2 border-2 t-border shadow-[1.5px_1.5px_0px_var(--shadow)]' : 't-muted'
                }`}
              >
                🌙 Month
              </button>
              <button
                type="button"
                onClick={() => updateState({ visionScope: 'year' })}
                className={`py-1.5 rounded-full font-display font-bold text-xs transition-all ${
                  state.visionScope === 'year' ? 't-a1 border-2 t-border shadow-[1.5px_1.5px_0px_var(--shadow)]' : 't-muted'
                }`}
              >
                🌟 Year
              </button>
            </div>
            <button
              type="button"
              onClick={() => openVisionEditor()}
              className="px-3.5 py-2.5 rounded-full t-a1 neo-btn-sm text-xs font-display font-bold shrink-0"
            >
              + Vision
            </button>
          </div>

          <div className="px-1 flex items-center gap-1">
            <span className="font-hand text-xl font-bold t-muted">
              Pin your <span className="t-ink">{state.visionScope === 'month' ? 'monthly' : 'yearly'}</span> magic
            </span>
            <LogoSticksCluster className="-mt-1" />
          </div>

          {/* Side-by-side pinned Vision Cards (Screen 1 ref) */}
          <div className="grid grid-cols-2 gap-3.5 pt-3.5">
            {visionItems.length === 0 ? (
              <PinnedCard pin="top" stickColor="yellow" className="col-span-2 t-surface p-6 text-center text-xs font-bold t-muted">
                Pin your first {state.visionScope}ly vision card! ✨
              </PinnedCard>
            ) : (
              visionItems.map((v, idx) => {
                const stickerObj = VISION_STICKERS.find((s) => s.id === v.stickerId);
                const isManifested = v.status === 'Manifested ✨';
                return (
                  <PinnedCard
                    key={v.id}
                    as="article"
                    pin="top"
                    colorIndex={idx}
                    tilt={idx % 2 === 0 ? -2.2 : 2.1}
                    className={`${v.acc || 't-a2'} p-2 pt-4 flex flex-col justify-between`}
                  >
                    <div>
                      <div className="polaroid-frame relative mb-2.5">
                        {v.mediaType === 'upload' && v.imageData ? (
                          <img src={v.imageData} alt={v.title} className="w-full h-24 object-cover rounded-lg border t-border" />
                        ) : v.mediaType === 'art' && v.artId ? (
                          <div className="w-full h-24 rounded-lg border t-border overflow-hidden">
                            <ArtCard artId={v.artId} />
                          </div>
                        ) : (
                          <div className="w-full h-24 rounded-lg border t-border t-surface flex items-center justify-center text-4xl">
                            {stickerObj?.emoji || '✨'}
                          </div>
                        )}
                        {v.mediaType !== 'sticker' && stickerObj && (
                          <span className="absolute -bottom-2.5 -right-1.5 w-7 h-7 rounded-full t-surface border-2 t-border shadow-[1.5px_1.5px_0px_var(--shadow)] flex items-center justify-center text-sm">
                            {stickerObj.emoji}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between mb-1 px-0.5">
                        <span className="px-1.5 py-0.5 rounded-full t-surface t-ink border t-border text-[8.5px] font-display font-bold uppercase">
                          {v.category}
                        </span>
                        <div className="flex gap-1">
                          <button type="button" onClick={() => openVisionEditor(v.id)} className="text-[11px] opacity-70 hover:opacity-100">
                            ✏️
                          </button>
                          <button type="button" onClick={() => deleteVision(v.id)} className="text-[11px] font-bold t-ink opacity-75 hover:opacity-100">
                            ✕
                          </button>
                        </div>
                      </div>
                      <h3 className="font-display font-bold text-xs leading-snug px-0.5 mb-0.5">{v.title}</h3>
                      <p className="font-hand text-[16px] leading-tight font-bold opacity-85 px-0.5 mb-2">&quot;{v.affirmation}&quot;</p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => cycleVisionStatus(v.id, e)}
                      className={`w-full py-1.5 rounded-full border-2 t-border font-display font-bold text-[10px] shadow-[1.5px_1.5px_0px_var(--shadow)] ${
                        isManifested ? 't-a3' : 't-surface t-ink'
                      }`}
                    >
                      {v.status}
                    </button>
                  </PinnedCard>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
