export default function PetMoodBadge({ name, moodEmoji = '🌼' }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="px-2.5 py-0.5 rounded-full t-a1 border-2 t-border text-[10px] font-display font-bold uppercase">
        ✨ {name}&apos;s Daily Note
      </span>
      <span className="text-sm">{moodEmoji}</span>
    </div>
  );
}
