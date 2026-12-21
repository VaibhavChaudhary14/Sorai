import PinnedCard, { LogoArcRail, LogoSticksCluster } from '../components/common/PinnedCard';
import { SquiggleMark } from '../components/common/ScrapbookDoodles';
import { useApp } from '../context/AppContext';
import { NEWS_CATEGORIES } from '../data/news';
import { countWords } from '../services/helpers';

export default function BriefsPage() {
  const {
    state,
    updateState,
    newsBriefs,
    isLoadingNews,
    refreshNewsBriefs,
    shuffledNewsOrder,
    shuffleBriefs,
    openModal,
    toggleSaveBrief,
    toggleReadBrief,
  } = useApp();

  const ordered = shuffledNewsOrder.map((id) => newsBriefs.find((n) => n.id === id)).filter(Boolean);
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
      {/* Header with Squiggle Accent */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-1.5">
            <h2 className="font-serif font-bold text-[26px] leading-none">
              Short <span className="editorial-italic">briefs</span>
            </h2>
            <SquiggleMark color="var(--accent-4)" className="w-10 h-3.5" />
            <LogoSticksCluster className="-mt-1" />
          </div>
          <p className="text-[11px] font-bold t-muted mt-1">{state.readBriefsToday.ids.length} read today • zero fluff</p>
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => refreshNewsBriefs(state.myFields)}
            className="px-3 py-1.5 rounded-full t-a3 neo-btn-sm text-xs font-display font-bold"
          >
            {isLoadingNews ? 'Loading...' : '✨ Fresh'}
          </button>
          <button type="button" onClick={shuffleBriefs} className="px-3 py-1.5 rounded-full t-a2 neo-btn-sm text-xs font-display font-bold">
            🔀 Shuffle
          </button>
        </div>
      </div>

      {/* Full-width Pill Search Bar (Neo-Brutalist Learning ref!) */}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs pointer-events-none">🔍</span>
          <input
            type="text"
            value={state.newsSearch}
            onChange={(e) => updateState({ newsSearch: e.target.value })}
            placeholder="Search AI, finance, design..."
            className="w-full pl-9 pr-3.5 py-2.5 pill-search text-xs font-bold"
          />
        </div>
        <button
          type="button"
          onClick={() => openModal('fields')}
          className="px-3.5 rounded-full t-a5 neo-btn-sm text-xs font-display font-bold shrink-0"
        >
          ⚙️ Fields
        </button>
      </div>

      {/* Segmented Read Length Toggle */}
      <div className="p-1 t-surface border-2 t-border rounded-full grid grid-cols-2 gap-1 shadow-[2px_2px_0px_var(--shadow)]">
        <button
          type="button"
          onClick={() => updateState({ newsLength: '30' })}
          className={`py-1.5 rounded-full font-display font-bold text-xs transition-all ${
            state.newsLength === '30' ? 't-a1 border-2 t-border shadow-[1.5px_1.5px_0px_var(--shadow)]' : 't-muted'
          }`}
        >
          ⚡ Ultra-Short (&lt;30w)
        </button>
        <button
          type="button"
          onClick={() => updateState({ newsLength: '60' })}
          className={`py-1.5 rounded-full font-display font-bold text-xs transition-all ${
            state.newsLength === '60' ? 't-a4 border-2 t-border shadow-[1.5px_1.5px_0px_var(--shadow)]' : 't-muted'
          }`}
        >
          📖 Quick Read (&lt;60w)
        </button>
      </div>

      {/* Category Pills with Circular Icon Badges (Neo-Brutalist Learning ref!) */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar -mx-4 px-4">
        {NEWS_CATEGORIES.map((c) => {
          const active = state.newsCategory === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => updateState({ newsCategory: c.id })}
              className={`shrink-0 pl-1.5 pr-3 py-1 rounded-full border-2 t-border font-display font-bold text-[11px] flex items-center gap-1.5 transition-all ${
                active ? `${c.acc} shadow-[2px_2px_0px_var(--shadow)]` : 't-surface t-muted'
              }`}
            >
              <span className={`w-5 h-5 rounded-full border-[1.5px] t-border flex items-center justify-center text-[11px] ${active ? 't-surface' : c.acc}`}>
                {c.icon}
              </span>
              <span>{c.label}</span>
            </button>
          );
        })}
      </div>

      {/* Brief Cards along curved logo arc rail (Screen 3 ref) */}
      <div className="pt-0.5">
        {filtered.length === 0 ? (
          <PinnedCard pin="top" stickColor="yellow" className="t-surface p-6 text-center text-xs font-bold t-muted">
            No briefs match this filter 🧐
          </PinnedCard>
        ) : (
          <LogoArcRail>
            {filtered.map((item, idx) => {
              const body = state.newsLength === '30' ? item.short30 : item.short60;
              const isSaved = state.savedBriefs.includes(item.id);
              const isRead = state.readBriefsToday.ids.includes(item.id);
              const cat = NEWS_CATEGORIES.find((c) => c.id === item.category) || { acc: 't-a2', icon: '✨' };
              const tilts = [-1.5, -0.4, 0.7, 1.5];
              return (
                <PinnedCard
                  key={item.id}
                  as="article"
                  pin="left"
                  colorIndex={idx}
                  tilt={tilts[idx % tilts.length]}
                  sideAccent={idx === 0 && !isRead}
                  className={`p-3.5 ${isRead ? 't-surface-2' : 't-surface'}`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`pl-1 pr-2.5 py-0.5 rounded-full ${cat.acc} border-[1.5px] t-border text-[10px] font-display font-bold inline-flex items-center gap-1`}>
                      <span className="w-4 h-4 rounded-full t-surface flex items-center justify-center text-[10px]">{cat.icon}</span>
                      {item.category}
                    </span>
                    <span className="px-2 py-0.5 rounded-full t-a2 border-[1.5px] t-border text-[10px] font-display font-bold">
                      {countWords(body)}w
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
                        className={`px-3 py-1 rounded-full text-[10px] font-display font-bold neo-btn-sm ${
                          isSaved ? 't-a5' : 't-surface'
                        }`}
                      >
                        {isSaved ? '🔖 Saved' : '🔖 Save'}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => toggleReadBrief(item.id, e)}
                        className={`px-3 py-1 rounded-full text-[10px] font-display font-bold neo-btn-sm ${
                          isRead ? 't-a3' : 't-surface-2'
                        }`}
                      >
                        {isRead ? '✓ Read' : 'Read'}
                      </button>
                    </div>
                  </div>
                </PinnedCard>
              );
            })}
          </LogoArcRail>
        )}
      </div>
    </div>
  );
}
