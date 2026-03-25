import { useState } from 'react';
import type { Habit } from '../types';
import Modal from './Modal';

const EMOJI_OPTIONS = ['💪', '📚', '🏃', '💧', '🧘', '✍️', '🎵', '💤', '🥗', '🧹', '💰', '🌅', '🎯', '🧠', '❤️', '🚭'];
const COLOR_OPTIONS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

interface HabitFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (habit: Omit<Habit, 'id' | 'createdAt' | 'order'>) => void;
  initial?: Habit;
}

export default function HabitForm({ open, onClose, onSubmit, initial }: HabitFormProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [emoji, setEmoji] = useState(initial?.emoji ?? '💪');
  const [color, setColor] = useState(initial?.color ?? '#22c55e');
  const [frequency, setFrequency] = useState<'daily' | 'weekly'>(initial?.frequency ?? 'daily');
  const [weeklyGoal, setWeeklyGoal] = useState(initial?.weeklyGoal ?? 3);

  const handleSubmit = () => {
    if (!name.trim()) return;
    onSubmit({ name: name.trim(), emoji, color, frequency, weeklyGoal: frequency === 'weekly' ? weeklyGoal : undefined });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={initial ? '습관 수정' : '새 습관 추가'}>
      <div className="space-y-4">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>습관 이름</label>
          <input value={name} onChange={e => setName(e.target.value)}
            placeholder="예: 물 2L 마시기"
            className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
            style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)', color: 'var(--text)' }}
            autoFocus />
        </div>

        {/* Emoji */}
        <div>
          <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>아이콘</label>
          <div className="flex flex-wrap gap-2">
            {EMOJI_OPTIONS.map(e => (
              <button key={e} onClick={() => setEmoji(e)}
                className="w-9 h-9 flex items-center justify-center rounded-lg text-lg cursor-pointer border-2 transition-all"
                style={{
                  borderColor: emoji === e ? color : 'var(--border)',
                  background: emoji === e ? color + '20' : 'transparent',
                }}>
                {e}
              </button>
            ))}
          </div>
        </div>

        {/* Color */}
        <div>
          <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>컬러</label>
          <div className="flex gap-2">
            {COLOR_OPTIONS.map(c => (
              <button key={c} onClick={() => setColor(c)}
                className="w-8 h-8 rounded-full cursor-pointer border-2 transition-all"
                style={{
                  background: c,
                  borderColor: color === c ? 'var(--text)' : 'transparent',
                  transform: color === c ? 'scale(1.15)' : 'scale(1)',
                }} />
            ))}
          </div>
        </div>

        {/* Frequency */}
        <div>
          <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>빈도</label>
          <div className="flex gap-2">
            <button onClick={() => setFrequency('daily')}
              className="flex-1 py-2 rounded-lg text-sm cursor-pointer border transition-colors"
              style={{
                background: frequency === 'daily' ? color + '20' : 'transparent',
                borderColor: frequency === 'daily' ? color : 'var(--border)',
                color: 'var(--text)',
              }}>
              매일
            </button>
            <button onClick={() => setFrequency('weekly')}
              className="flex-1 py-2 rounded-lg text-sm cursor-pointer border transition-colors"
              style={{
                background: frequency === 'weekly' ? color + '20' : 'transparent',
                borderColor: frequency === 'weekly' ? color : 'var(--border)',
                color: 'var(--text)',
              }}>
              주 N회
            </button>
          </div>
          {frequency === 'weekly' && (
            <div className="mt-2 flex items-center gap-2">
              <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>주</span>
              <input type="number" min={1} max={7} value={weeklyGoal}
                onChange={e => setWeeklyGoal(Number(e.target.value))}
                className="w-16 px-2 py-1 rounded-lg border text-sm text-center outline-none"
                style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)', color: 'var(--text)' }} />
              <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>회</span>
            </div>
          )}
        </div>

        <button onClick={handleSubmit}
          className="w-full py-2.5 rounded-lg text-sm font-medium text-white border-0 cursor-pointer transition-opacity hover:opacity-90"
          style={{ background: color }}>
          {initial ? '수정 완료' : '습관 추가'}
        </button>
      </div>
    </Modal>
  );
}
