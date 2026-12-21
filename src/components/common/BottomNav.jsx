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
    id: 'briefs',
    label: 'Briefs',
    acc: 't-a4',
    icon: (
      <>
        <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
        <path d="M18 14h-8M15 18h-5M10 6h8v4h-8V6Z" />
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
];

export default function BottomNav() {
  const { state, switchTab } = useApp();

  return (
    <nav className="absolute bottom-0 inset-x-0 t-bg border-t-[2.5px] t-border px-2 pt-1.5 pb-2.5 z-30">
      <div className="grid grid-cols-5 items-center gap-0.5">
        {NAV_ITEMS.map((n) => {
          const active = state.activeTab === n.id;
          return (
            <button
              key={n.id}
              type="button"
              onClick={() => switchTab(n.id)}
              className={`flex flex-col items-center justify-center py-1 rounded-2xl ${active ? 't-ink' : 't-muted'}`}
            >
              <span
                className={`w-10 h-7 rounded-xl flex items-center justify-center transition-all ${
                  active ? `${n.acc} border-2 t-border shadow-[2px_2px_0px_var(--shadow)]` : ''
                }`}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  {n.icon}
                </svg>
              </span>
              <span className="text-[10px] font-display font-bold mt-0.5">{n.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
