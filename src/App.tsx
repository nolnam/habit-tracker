import { useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import TodayView from './components/TodayView';
import Heatmap from './components/Heatmap';
import StatsView from './components/StatsView';
import SettingsView from './components/SettingsView';

function AppContent() {
  const { page } = useApp();

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <Sidebar />

      {/* Main content */}
      <main className="md:ml-56 pb-20 md:pb-8">
        <div className="max-w-2xl mx-auto p-4 md:p-8">
          {page === 'today' && <TodayView />}
          {page === 'heatmap' && <Heatmap />}
          {page === 'stats' && <StatsView />}
          {page === 'settings' && <SettingsView />}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return <AppContent />;
}
