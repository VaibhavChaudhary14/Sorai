import { useApp } from '../context/AppContext';
import { NEWS_CATEGORIES, NEWS_LIBRARY } from '../data/news';
import { countWords } from '../services/helpers';

export default function BriefsPage() {
  const {
    state,
    updateState,
    shuffledNewsOrder,
    shuffleBriefs,
    openModal,
    toggleSaveBrief,
    toggleReadBrief,
  } = useApp();

  const ordered = shuffledNewsOrder.map((id) => NEWS_LIBRARY.find((n) => n.id === id)).filter(Boolean);
  const filtered = ordered.filter((item) => {
    if (state.newsCategory === 'Saved' && !state.savedBriefs.includes(item.id)) return false;
    if (state.newsCategory === 'My Fields' && !state.myFields.includes(item.category)) return false;
    if (!['All', 'Saved', 'My Fields'].includes(state.newsCategory) && item.category !== state.newsCategory) return false;
    if (state.newsSearch.trim()) {
      const q = state.newsSearch.toLowerCase();
      if (!`${item.title} ${item.short30} ${item.short60} ${item.category}`.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-3.5 animate-pop">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif font-bold text-2xl leading-none">Short Briefs</h2>
          <p className="text-[11px] font-bold t-muted mt-1">{state.readBriefsToday.ids.length} read today • zero fluff</p>
        </div>
        <button type="button" onClick={shuffleBriefs} className="px-3 py-1.5 rounded-xl t-a2 neo-btn-sm text-xs font-display font-bold">
          🔀 Shuffle
        </button>
      </div>

      <div className="p-1 t-surface border-2 t-border rounded-2xl grid grid-cols-2 gap-1">
        <button
          type="button"
          onClick={() => updateState({ newsLength: '30' })}
          className={`py-2 rounded-xl font-display font-bold text-xs ${
            state.newsLength === '30' ? 't-a1 border-2 t-border shadow-[2px_2px_0px_var(--shadow)]' : 't-muted'
          }`}
        >
          ⚡ Ultra-Short (&lt;30w)
        </button>
        <button
          type="button"
          onClick={() => updateState({ newsLength: '60' })}
          className={`py-2 rounded-xl font-display font-bold text-xs ${
            state.newsLength === '60' ? 't-a4 border-2 t-border shadow-[2px_2px_0px_var(--shadow)]' : 't-muted'
          }`}
        >
          📖 Quick Read (&lt;60w)
        </button>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={state.newsSearch}
          onChange={(e) => updateState({ newsSearch: e.target.value })}
          placeholder="🔍 Search AI, finance, design..."
          className="flex-1 px-3 py-2 rounded-2xl neo-input text-xs font-bold"
        />
        <button
          type="button"
          onClick={() => openModal('fields')}
          className="px-3 rounded-2xl t-a5 neo-btn-sm text-xs font-display font-bold shrink-0"
        >
          ⚙️ Fields
        </button>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar -mx-4 px-4">
        {NEWS_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => updateState({ newsCategory: c.id })}
            className={`shrink-0 px-3 py-1 rounded-full border-2 t-border font-display font-bold text-[11px] flex items-center gap-1 ${
              state.newsCategory === c.id ? `${c.acc} shadow-[2px_2px_0px_var(--shadow)]` : 't-surface t-muted'
            }`}
          >
            <span>{c.icon}</span>
            <span>{c.label}</span>
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="neo-card rounded-3xl t-surface p-6 text-center text-xs font-bold t-muted">
            No briefs match this filter 🧐
          </div>
        ) : (
          filtered.map((item) => {
            const body = state.newsLength === '30' ? item.short30 : item.short60;
            const isSaved = state.savedBriefs.includes(item.id);
            const isRead = state.readBriefsToday.ids.includes(item.id);
            const cat = NEWS_CATEGORIES.find((c) => c.id === item.category) || { acc: 't-a2', icon: '✨' };
            return (
              <article key={item.id} className={`neo-card rounded-3xl p-3.5 ${isRead ? 't-surface-2' : 't-surface'}`}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`px-2 py-0.5 rounded-full ${cat.acc} border t-border text-[10px] font-display font-bold`}>
                    {cat.icon} {item.category}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg t-a2 border t-border text-[10px] font-display font-bold">
                    {countWords(body)} words
                  </span>
                </div>
                <h3 className="font-display font-bold text-sm leading-snug mb-1.5">{item.title}</h3>
                <p className="text-xs leading-relaxed font-medium t-muted mb-3">{body}</p>
                <div className="flex items-center justify-between pt-2 border-t-2 border-dashed t-border">
                  <span className="text-[10px] font-bold t-muted">
                    {item.source} • {item.time}
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleSaveBrief(item.id)}
                      className={`px-2.5 py-1 rounded-xl text-[10px] font-display font-bold neo-btn-sm ${
                        isSaved ? 't-a5' : 't-surface'
                      }`}
                    >
                      {isSaved ? '🔖 Saved' : '🔖 Save'}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => toggleReadBrief(item.id, e)}
                      className={`px-2.5 py-1 rounded-xl text-[10px] font-display font-bold neo-btn-sm ${
                        isRead ? 't-a3' : 't-surface-2'
                      }`}
                    >
                      {isRead ? '✓ Read' : 'Read'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
