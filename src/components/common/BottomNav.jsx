import { useApp } from '../../context/AppContext';

const NAV_ITEMS = [
  {
    id: 'today',
    label: 'Today',
    acc: 't-a2',
    icon: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2" />
      </>
    ),
  },
  {
    id: 'do',
    label: 'Do',
    acc: 't-a3',
    icon: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="4" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
  },
  {
    id: 'money',
    label: 'Money',
    acc: 't-a2',
    icon: (
      <>
        <rect x="2" y="5" width="20" height="14" rx="3" />
        <path d="M16 12h2M2 10h20" />
      </>
    ),
  },
  {
    id: 'plan',
    label: 'Plan',
    acc: 't-a5',
    icon: <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />,
  },
  {
    id: 'mind',
    label: 'Mind',
    acc: 't-a4',
    icon: (
      <>
        <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-1.04Z" />
        <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-1.04Z" />
      </>
    ),
  },
];

export default function BottomNav() {
  const { state, switchTab, openQuickAdd } = useApp();

  return (
    <div className="absolute bottom-3 inset-x-3 z-30 flex items-center gap-2 pointer-events-none">
      {/* Floating Rounded 5-Tab Pill Dock */}
      <nav className="pointer-events-auto flex-1 t-surface border-[1.5px] t-border rounded-full shadow-[2px_3px_0px_var(--shadow)] px-1.5 py-1.5">
        <div className="grid grid-cols-5 items-center">
          {NAV_ITEMS.map((n) => {
            const active = state.activeTab === n.id;
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => switchTab(n.id)}
                className={`flex flex-col items-center justify-center py-0.5 transition-all ${active ? 't-ink' : 't-muted'}`}
              >
                <span
                  className={`w-9 h-7 rounded-full flex items-center justify-center transition-all ${
                    active ? `${n.acc} border-[1.5px] t-border shadow-[1px_1px_0px_var(--shadow)]` : ''
                  }`}
                >
                  <svg className="w-[15px] h-[15px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    {n.icon}
                  </svg>
                </span>
                <span className="text-[9.5px] font-display font-bold mt-0.5 leading-none">{n.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Docked Circular Tactile Quick-Add Button */}
      <button
        type="button"
        onClick={() => openQuickAdd()}
        aria-label="Quick Add"
        className="pointer-events-auto shrink-0 w-[52px] h-[52px] rounded-full t-a1 border-[1.5px] t-border shadow-[2px_3px_0px_var(--shadow)] active:translate-x-[1.5px] active:translate-y-[1.5px] flex items-center justify-center"
      >
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </div>
  );
}
