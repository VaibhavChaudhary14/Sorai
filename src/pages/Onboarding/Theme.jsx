import { useTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';

export default function Theme() {
  const { setObStep } = useApp();
  const { theme: curTheme, themes, applyTheme } = useTheme();

  return (
    <div className="space-y-4 animate-pop pb-4">
      <div className="grid grid-cols-2 gap-2.5">
        {themes.map((t) => {
          const sel = curTheme === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => applyTheme(t.id)}
              className={`p-3 rounded-2xl border-2 t-border text-left transition-all ${
                sel ? 'shadow-[3.5px_3.5px_0px_var(--shadow)] -translate-y-0.5' : 'opacity-85'
              }`}
              style={{ background: t.bg, color: t.mode === 'Dark' ? '#FAF5EC' : '#18181B' }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="px-2 py-0.5 rounded-full text-[9px] font-display font-bold uppercase border border-current">
                  {t.mode}
                </span>
                {sel && <span className="text-xs font-bold">✓</span>}
              </div>
              <div className="font-display font-bold text-xs mb-2">{t.name}</div>
              <div className="flex gap-1.5">
                <span className="w-4 h-4 rounded-full border border-black" style={{ background: t.dot }} />
                <span className="w-4 h-4 rounded-full border border-black" style={{ background: t.dot2 }} />
                <span className="w-4 h-4 rounded-full border border-black" style={{ background: t.dot3 }} />
              </div>
            </button>
          );
        })}
      </div>

      <button type="button" onClick={() => setObStep(7)} className="w-full py-3 rounded-2xl t-a2 neo-btn font-display font-bold text-sm">
        Craft My Passport ✨
      </button>
    </div>
  );
}
