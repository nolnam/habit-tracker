import { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import type { Habit } from '../types';
import HabitForm from './HabitForm';
import ConfirmModal from './ConfirmModal';
import { exportData, importData, resetData } from '../utils/storage';

export default function SettingsView() {
  const { data, updateHabit, deleteHabit, reorderHabits, setTheme, setData, addHabit } = useApp();
  const [editHabit, setEditHabit] = useState<Habit | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Habit | null>(null);
  const [showReset, setShowReset] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const habits = [...data.habits].sort((a, b) => a.order - b.order);

  const handleExport = () => {
    const json = exportData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `habit-tracker-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = importData(reader.result as string);
        setData(imported);
        alert('데이터를 성공적으로 가져왔습니다.');
      } catch {
        alert('잘못된 파일 형식입니다.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const moveHabit = (index: number, direction: -1 | 1) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= habits.length) return;
    const newHabits = [...habits];
    [newHabits[index], newHabits[newIndex]] = [newHabits[newIndex], newHabits[index]];
    reorderHabits(newHabits);
  };

  const handleReset = () => {
    resetData();
    setData({ habits: [], logs: {}, settings: { theme: data.settings.theme } });
  };

  return (
    <div className="animate-fade-in space-y-6">
      <h1 className="text-xl font-bold" style={{ color: 'var(--text)' }}>설정</h1>

      {/* Theme */}
      <div className="rounded-xl border p-4" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <p className="text-sm font-medium mb-3" style={{ color: 'var(--text)' }}>테마</p>
        <div className="flex gap-2">
          {(['light', 'dark'] as const).map(theme => (
            <button key={theme}
              onClick={() => setTheme(theme)}
              className="flex-1 py-2.5 rounded-lg text-sm cursor-pointer border-2 transition-all"
              style={{
                background: data.settings.theme === theme ? '#22c55e15' : 'transparent',
                borderColor: data.settings.theme === theme ? '#22c55e' : 'var(--border)',
                color: 'var(--text)',
              }}>
              {theme === 'light' ? '☀️ 라이트' : '🌙 다크'}
            </button>
          ))}
        </div>
      </div>

      {/* Habit management */}
      <div className="rounded-xl border p-4" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>습관 관리</p>
          <button onClick={() => setShowAddForm(true)}
            className="text-xs px-3 py-1.5 rounded-lg cursor-pointer border-0 text-white"
            style={{ background: '#22c55e' }}>
            + 추가
          </button>
        </div>
        {habits.length === 0 ? (
          <p className="text-sm text-center py-4" style={{ color: 'var(--text-secondary)' }}>습관이 없습니다.</p>
        ) : (
          <div className="space-y-2">
            {habits.map((habit, idx) => (
              <div key={habit.id} className="flex items-center gap-2 p-2.5 rounded-lg border"
                style={{ borderColor: 'var(--border)' }}>
                <span>{habit.emoji}</span>
                <span className="flex-1 text-sm truncate" style={{ color: 'var(--text)' }}>{habit.name}</span>

                {/* Move buttons */}
                <button onClick={() => moveHabit(idx, -1)}
                  className="w-7 h-7 flex items-center justify-center rounded text-xs cursor-pointer border"
                  style={{ background: 'transparent', borderColor: 'var(--border)', color: 'var(--text-secondary)', opacity: idx === 0 ? 0.3 : 1 }}>
                  ↑
                </button>
                <button onClick={() => moveHabit(idx, 1)}
                  className="w-7 h-7 flex items-center justify-center rounded text-xs cursor-pointer border"
                  style={{ background: 'transparent', borderColor: 'var(--border)', color: 'var(--text-secondary)', opacity: idx === habits.length - 1 ? 0.3 : 1 }}>
                  ↓
                </button>

                {/* Edit */}
                <button onClick={() => setEditHabit(habit)}
                  className="w-7 h-7 flex items-center justify-center rounded text-xs cursor-pointer border"
                  style={{ background: 'transparent', borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>
                  ✏️
                </button>

                {/* Delete */}
                <button onClick={() => setDeleteTarget(habit)}
                  className="w-7 h-7 flex items-center justify-center rounded text-xs cursor-pointer border"
                  style={{ background: 'transparent', borderColor: '#ef444440', color: '#ef4444' }}>
                  🗑
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Data */}
      <div className="rounded-xl border p-4" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <p className="text-sm font-medium mb-3" style={{ color: 'var(--text)' }}>데이터</p>
        <div className="space-y-2">
          <button onClick={handleExport}
            className="w-full py-2.5 rounded-lg text-sm cursor-pointer border transition-colors"
            style={{ background: 'transparent', borderColor: 'var(--border)', color: 'var(--text)' }}>
            📤 데이터 내보내기 (JSON)
          </button>
          <button onClick={() => fileInputRef.current?.click()}
            className="w-full py-2.5 rounded-lg text-sm cursor-pointer border transition-colors"
            style={{ background: 'transparent', borderColor: 'var(--border)', color: 'var(--text)' }}>
            📥 데이터 가져오기
          </button>
          <input ref={fileInputRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
          <button onClick={() => setShowReset(true)}
            className="w-full py-2.5 rounded-lg text-sm cursor-pointer border transition-colors"
            style={{ background: '#ef444410', borderColor: '#ef444440', color: '#ef4444' }}>
            🗑 전체 데이터 초기화
          </button>
        </div>
      </div>

      {/* Modals */}
      {editHabit && (
        <HabitForm open={true} onClose={() => setEditHabit(null)} initial={editHabit}
          onSubmit={h => updateHabit({ ...editHabit, ...h })} />
      )}

      {showAddForm && (
        <HabitForm open={true} onClose={() => setShowAddForm(false)} onSubmit={addHabit} />
      )}

      <ConfirmModal open={deleteTarget !== null} onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteHabit(deleteTarget.id)}
        title="습관 삭제"
        message={`"${deleteTarget?.name}" 습관과 관련된 모든 기록이 삭제됩니다. 계속하시겠습니까?`}
        confirmText="삭제" danger />

      <ConfirmModal open={showReset} onClose={() => setShowReset(false)}
        onConfirm={handleReset}
        title="전체 데이터 초기화"
        message="모든 습관과 기록이 영구적으로 삭제됩니다. 이 작업은 되돌릴 수 없습니다."
        confirmText="초기화" danger />
    </div>
  );
}
