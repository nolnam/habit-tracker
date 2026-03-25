import { useApp } from '../context/AppContext';
import type { Page } from '../types';

const navItems: { page: Page; label: string; icon: string }[] = [
  { page: 'today', label: '오늘', icon: '📋' },
  { page: 'heatmap', label: '히트맵', icon: '🟩' },
  { page: 'stats', label: '통계', icon: '📊' },
  { page: 'settings', label: '설정', icon: '⚙️' },
];

export default function Sidebar() {
  const { page, setPage } = useApp();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 min-h-screen border-r fixed left-0 top-0 z-30"
        style={{ background: 'var(--sidebar-bg)', borderColor: 'var(--border)' }}>
        <div className="p-5 text-lg font-bold flex items-center gap-2" style={{ color: 'var(--text)' }}>
          <span>🌱</span> 습관 트래커
        </div>
        <nav className="flex-1 px-3">
          {navItems.map(item => (
            <button key={item.page} onClick={() => setPage(item.page)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm mb-1 transition-colors cursor-pointer border-0"
              style={{
                background: page === item.page ? 'var(--sidebar-active)' : 'transparent',
                color: page === item.page ? 'var(--text)' : 'var(--text-secondary)',
                fontWeight: page === item.page ? 600 : 400,
              }}>
              <span className="text-base">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 flex border-t"
        style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}>
        {navItems.map(item => (
          <button key={item.page} onClick={() => setPage(item.page)}
            className="flex-1 flex flex-col items-center py-2 text-xs border-0 cursor-pointer transition-colors"
            style={{
              background: 'transparent',
              color: page === item.page ? 'var(--text)' : 'var(--text-secondary)',
              fontWeight: page === item.page ? 600 : 400,
            }}>
            <span className="text-lg">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
    </>
  );
}
