import PinnedCard from '../common/PinnedCard';
import { useApp } from '../../context/AppContext';
import PetMoodBadge from './PetMoodBadge';

export default function DailyAINote() {
  const { state, updateState, isGeneratingAI, generatePetDailyNote, openModal } = useApp();
  const latestNote = state.dailyNotes[0];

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
        <PetMoodBadge name={state.pet.name} moodEmoji={latestNote?.moodEmoji || '🌼'} />
        <div className="flex gap-1.5">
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
        <div className="py-3 text-xs font-bold t-muted">🐾 {state.pet.name} is writing your personalized note...</div>
      ) : (
        <p className="font-hand text-[23px] leading-[1.2] font-bold mb-3">&quot;{latestNote?.text || ''}&quot;</p>
      )}

      <div className="flex items-center justify-between gap-2 pt-2.5 border-t-2 border-dashed t-border">
        <span className="text-[10px] font-bold t-muted">
          Yesterday: {state.yesterdayCheckin.mood} ({state.yesterdayCheckin.energy}/5⚡)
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
