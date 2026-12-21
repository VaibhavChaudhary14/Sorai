import { PetAvatar } from '../../assets/pets';
import PinnedCard from '../common/PinnedCard';
import { useApp } from '../../context/AppContext';
import PetMoodBadge from './PetMoodBadge';

export default function DailyAINote() {
  const { state, updateState, isGeneratingAI, generatePetDailyNote, openModal } = useApp();
  const latestNote = state.dailyNotes[0];
  const morningTime = state.profile?.morningTime || '08:00';

  return (
    <PinnedCard
      as="section"
      pin="top"
      stickColor="coral"
      rimColor="cream"
      sideAccent
      sideLeftColor="coral"
      sideRightColor="yellow"
      tilt={-0.6}
      className="t-surface p-4 pt-5 mt-2"
    >
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-10 h-10 rounded-full t-a2 border-2 t-border flex items-center justify-center shrink-0">
            <PetAvatar
              species={state.pet.species}
              accessory={state.pet.accessory}
              sizeClass="w-8 h-8"
              extraClass=""
            />
          </div>
          <div className="min-w-0">
            <PetMoodBadge name={state.pet.name} moodEmoji={latestNote?.moodEmoji || '🌼'} />
            <div className="text-[10px] font-bold t-muted mt-0.5">⏰ Daily at {morningTime}</div>
          </div>
        </div>
        <div className="flex gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => generatePetDailyNote()}
            className="px-2.5 py-1 rounded-full t-a2 neo-btn-sm text-[10px] font-display font-bold"
          >
            {isGeneratingAI ? 'Thinking...' : 'Refresh ✨'}
          </button>
          <button
            type="button"
            onClick={() => updateState((prev) => ({ ...prev, showPastNotes: !prev.showPastNotes }))}
            className="px-2.5 py-1 rounded-full t-surface-2 neo-btn-sm text-[10px] font-display font-bold"
          >
            {state.showPastNotes ? 'Hide' : 'Past'}
          </button>
        </div>
      </div>

      {isGeneratingAI ? (
        <div className="py-3 text-xs font-bold t-muted">
          🐾 {state.pet.name} is reviewing yesterday&apos;s habits, tasks &amp; mood...
        </div>
      ) : latestNote ? (
        <>
          <p className="font-hand text-[22px] leading-[1.2] font-bold mb-2.5">&quot;{latestNote.text}&quot;</p>

          {(latestNote?.keep?.length || latestNote?.improve?.length || latestNote?.drop?.length) ? (
            <div className="space-y-1.5 mb-3 text-[11px]">
              {latestNote.summary && (
                <p className="font-bold t-muted leading-snug">{latestNote.summary}</p>
              )}
              {latestNote.keep?.map((item, i) => (
                <div key={`k_${i}`} className="px-2.5 py-1.5 rounded-xl t-a3 border-[1.5px] t-border font-bold">
                  ✅ Keep: {item}
                </div>
              ))}
              {latestNote.improve?.map((item, i) => (
                <div key={`i_${i}`} className="px-2.5 py-1.5 rounded-xl t-a2 border-[1.5px] t-border font-bold">
                  🔧 Improve: {item}
                </div>
              ))}
              {latestNote.drop?.map((item, i) => (
                <div key={`d_${i}`} className="px-2.5 py-1.5 rounded-xl t-a1 border-[1.5px] t-border font-bold">
                  🗑️ Drop: {item}
                </div>
              ))}
            </div>
          ) : null}
        </>
      ) : (
        <p className="text-xs font-bold t-muted leading-relaxed mb-3">
          No daily reflection yet. Log a check-in or tap Refresh so {state.pet.name} writes your first note.
        </p>
      )}

      <div className="flex items-center justify-between gap-2 pt-2.5 border-t-2 border-dashed t-border">
        <span className="text-[10px] font-bold t-muted">
          {state.yesterdayCheckin?.mood
            ? `Yesterday: ${state.yesterdayCheckin.mood} (${state.yesterdayCheckin.energy}/5⚡)`
            : 'No check-in logged yet'}
        </span>
        <button
          type="button"
          onClick={() => openModal('checkin')}
          className="px-3 py-1.5 rounded-full t-a5 neo-btn-sm text-[11px] font-display font-bold shrink-0"
        >
          Check-in →
        </button>
      </div>

      {state.showPastNotes && (
        <div className="mt-3 pt-2.5 border-t-2 t-border space-y-2">
          {state.dailyNotes.slice(1).length === 0 ? (
            <div className="text-xs t-muted font-bold">No older notes yet!</div>
          ) : (
            state.dailyNotes.slice(1).map((n) => (
              <div key={n.id} className="p-2.5 rounded-2xl t-surface-2 border-2 t-border text-xs">
                <div className="text-[10px] font-display font-bold t-muted mb-0.5">
                  {n.date} {n.moodEmoji || ''}
                </div>
                <div className="font-medium">{n.text}</div>
              </div>
            ))
          )}
        </div>
      )}
    </PinnedCard>
  );
}
