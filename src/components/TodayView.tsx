import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { getToday, formatDateKorean, getWeekDates, formatDate, diffDays } from '../utils/date';
import { getCurrentStreak } from '../utils/streaks';
import CircularProgress from './CircularProgress';
import HabitForm from './HabitForm';
import confetti from 'canvas-confetti';

export default function TodayView() {
  const { data, toggleLog, addHabit } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [checkedAnim, setCheckedAnim] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(getToday());

  const today = new Date();
  const habits = [...data.habits].sort((a, b) => a.order - b.order);
  const dayLog = data.logs[selectedDate] ?? {};
  const doneCount = habits.filter(h => dayLog[h.id]).length;
  const totalCount = habits.length;
  const progress = totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);

  const weekDates = getWeekDates(new Date(selectedDate + 'T00:00:00'));
  const isToday = selectedDate === getToday();

  useEffect(() => {
    if (doneCount === totalCount && totalCount > 0 && isToday) {
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
    }
  }, [doneCount, totalCount, isToday]);

  const handleToggle = (habitId: string) => {
    const daysDiff = diffDays(today, new Date(selectedDate + 'T00:00:00'));
    if (daysDiff > 30) return;
    toggleLog(selectedDate, habitId);
    if (!dayLog[habitId]) {
      setCheckedAnim(habitId);
      setTimeout(() => setCheckedAnim(null), 300);
    }
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold" style={{ color: 'var(--text)' }}>
            {isToday ? '오늘' : formatDateKorean(new Date(selectedDate + 'T00:00:00'))}
          </h1>
          {isToday && (
            <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {formatDateKorean(today)}
            </p>
          )}
        </div>
        <CircularProgress value={progress} size={80} strokeWidth={7} />
      </div>

      {/* Week mini calendar */}
      <div className="flex gap-1.5 mb-6 overflow-x-auto pb-1">
        {weekDates.map(d => {
          const dateStr = formatDate(d);
          const isSelected = dateStr === selectedDate;
          const isTodayDate = dateStr === getToday();
          const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
          const dayDone = habits.filter(h => data.logs[dateStr]?.[h.id]).length;
          const dayTotal = habits.length;
          const pct = dayTotal === 0 ? 0 : dayDone / dayTotal;

          return (
            <button key={dateStr}
              onClick={() => setSelectedDate(dateStr)}
              className="flex flex-col items-center py-2 px-2.5 rounded-xl text-xs cursor-pointer border-2 transition-all min-w-[48px]"
              style={{
                background: isSelected ? '#22c55e15' : 'transparent',
                borderColor: isSelected ? '#22c55e' : isTodayDate ? 'var(--border)' : 'transparent',
                color: 'var(--text)',
              }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: 10 }}>{dayNames[d.getDay()]}</span>
              <span className="font-bold text-sm my-0.5">{d.getDate()}</span>
              <div className="w-5 h-1.5 rounded-full overflow-hidden mt-0.5" style={{ background: 'var(--border)' }}>
                <div className="h-full rounded-full transition-all" style={{ width: `${pct * 100}%`, background: '#22c55e' }} />
              </div>
            </button>
          );
        })}
      </div>

      {/* Habits list */}
      <div className="space-y-2">
        {habits.length === 0 && (
          <div className="text-center py-12 rounded-xl border" style={{ borderColor: 'var(--border)', background: 'var(--bg-card)' }}>
            <p className="text-3xl mb-2">🌱</p>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              첫 번째 습관을 추가해보세요!
            </p>
          </div>
        )}
        {habits.map(habit => {
          const isDone = dayLog[habit.id] ?? false;
          const streak = getCurrentStreak(habit.id, data.logs);
          const canEdit = diffDays(today, new Date(selectedDate + 'T00:00:00')) <= 30;

          return (
            <div key={habit.id}
              className="flex items-center gap-3 p-3.5 rounded-xl border transition-all"
              style={{
                background: isDone ? habit.color + '10' : 'var(--bg-card)',
                borderColor: isDone ? habit.color + '40' : 'var(--border)',
              }}>
              {/* Checkbox */}
              <button onClick={() => canEdit && handleToggle(habit.id)}
                className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center cursor-pointer transition-all flex-shrink-0 ${checkedAnim === habit.id ? 'animate-check' : ''}`}
                style={{
                  borderColor: isDone ? habit.color : 'var(--border)',
                  background: isDone ? habit.color : 'transparent',
                  opacity: canEdit ? 1 : 0.5,
                }}>
                {isDone && <span className="text-white text-sm">✓</span>}
              </button>

              {/* Info */}
              <span className="text-lg">{habit.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate" style={{
                  color: 'var(--text)',
                  textDecoration: isDone ? 'line-through' : 'none',
                  opacity: isDone ? 0.7 : 1,
                }}>
                  {habit.name}
                </p>
                {habit.frequency === 'weekly' && (
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    주 {habit.weeklyGoal}회 목표
                  </p>
                )}
              </div>

              {/* Streak */}
              {streak > 0 && (
                <div className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full"
                  style={{ background: '#f97316' + '20', color: '#f97316' }}>
                  🔥 <span className="font-mono">{streak}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add button */}
      <button onClick={() => setShowAdd(true)}
        className="w-full mt-4 py-3 rounded-xl border-2 border-dashed text-sm cursor-pointer transition-colors"
        style={{ borderColor: 'var(--border)', background: 'transparent', color: 'var(--text-secondary)' }}>
        + 새 습관 추가
      </button>

      <HabitForm open={showAdd} onClose={() => setShowAdd(false)} onSubmit={addHabit} />
    </div>
  );
}
