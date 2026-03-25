import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { addDays } from '../utils/date';
import { getCompletionRate, getDayOfWeekStats, getBestDayOfWeek, getHabitRanking, getMonthlyComparison } from '../utils/stats';
import { getCurrentStreak, getBestStreak, getTotalStreak, getStreakBadges } from '../utils/streaks';

const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'];

export default function StatsView() {
  const { data } = useApp();
  const { habits, logs } = data;

  const stats = useMemo(() => {
    const today = new Date();
    const weekAgo = addDays(today, -7);
    const monthAgo = addDays(today, -30);

    return {
      weeklyRate: getCompletionRate(habits, logs, weekAgo, today),
      monthlyRate: getCompletionRate(habits, logs, monthAgo, today),
      dayOfWeek: getDayOfWeekStats(habits, logs),
      ranking: getHabitRanking(habits, logs),
      monthly: getMonthlyComparison(habits, logs),
      totalStreak: getTotalStreak(habits, logs),
    };
  }, [habits, logs]);

  const bestDay = getBestDayOfWeek(stats.dayOfWeek);
  const monthDiff = stats.monthly.thisMonth - stats.monthly.lastMonth;

  if (habits.length === 0) {
    return (
      <div className="animate-fade-in">
        <h1 className="text-xl font-bold mb-4" style={{ color: 'var(--text)' }}>통계</h1>
        <div className="text-center py-12 rounded-xl border" style={{ borderColor: 'var(--border)', background: 'var(--bg-card)' }}>
          <p className="text-3xl mb-2">📊</p>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>습관을 추가하면 통계가 표시됩니다.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-4">
      <h1 className="text-xl font-bold" style={{ color: 'var(--text)' }}>통계</h1>

      {/* Overall streak */}
      <div className="rounded-xl border p-4" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-3 mb-3">
          <span className="text-2xl">🔥</span>
          <div>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>전체 종합 스트릭</p>
            <p className="text-2xl font-bold font-mono" style={{ color: 'var(--text)' }}>{stats.totalStreak}일</p>
          </div>
        </div>
      </div>

      {/* Weekly / Monthly rates */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border p-4" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
          <p className="text-xs mb-2" style={{ color: 'var(--text-secondary)' }}>주간 달성률</p>
          <p className="text-xl font-bold font-mono" style={{ color: 'var(--text)' }}>{stats.weeklyRate}%</p>
          <div className="w-full h-2 rounded-full mt-2" style={{ background: 'var(--border)' }}>
            <div className="h-full rounded-full transition-all" style={{ width: `${stats.weeklyRate}%`, background: '#22c55e' }} />
          </div>
        </div>
        <div className="rounded-xl border p-4" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
          <p className="text-xs mb-2" style={{ color: 'var(--text-secondary)' }}>월간 달성률</p>
          <p className="text-xl font-bold font-mono" style={{ color: 'var(--text)' }}>{stats.monthlyRate}%</p>
          <div className="w-full h-2 rounded-full mt-2" style={{ background: 'var(--border)' }}>
            <div className="h-full rounded-full transition-all" style={{ width: `${stats.monthlyRate}%`, background: '#3b82f6' }} />
          </div>
        </div>
      </div>

      {/* Month comparison */}
      <div className="rounded-xl border p-4" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <p className="text-xs mb-3" style={{ color: 'var(--text-secondary)' }}>이번 달 vs 지난 달</p>
        <div className="flex items-end gap-4">
          <div className="flex-1">
            <div className="flex justify-between text-xs mb-1">
              <span style={{ color: 'var(--text-secondary)' }}>지난 달</span>
              <span className="font-mono" style={{ color: 'var(--text)' }}>{stats.monthly.lastMonth}%</span>
            </div>
            <div className="w-full h-4 rounded-full" style={{ background: 'var(--border)' }}>
              <div className="h-full rounded-full" style={{ width: `${stats.monthly.lastMonth}%`, background: '#94a3b8' }} />
            </div>
          </div>
          <div className="flex-1">
            <div className="flex justify-between text-xs mb-1">
              <span style={{ color: 'var(--text-secondary)' }}>이번 달</span>
              <span className="font-mono" style={{ color: 'var(--text)' }}>{stats.monthly.thisMonth}%</span>
            </div>
            <div className="w-full h-4 rounded-full" style={{ background: 'var(--border)' }}>
              <div className="h-full rounded-full" style={{ width: `${stats.monthly.thisMonth}%`, background: '#22c55e' }} />
            </div>
          </div>
          <div className="text-sm font-medium whitespace-nowrap" style={{ color: monthDiff >= 0 ? '#22c55e' : '#ef4444' }}>
            {monthDiff >= 0 ? '▲' : '▼'} {Math.abs(monthDiff)}%p
          </div>
        </div>
      </div>

      {/* Day of week pattern */}
      <div className="rounded-xl border p-4" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>요일별 패턴 (최근 90일)</p>
          {bestDay.rate > 0 && (
            <p className="text-xs" style={{ color: '#22c55e' }}>
              {bestDay.day}에 가장 잘 지켜요!
            </p>
          )}
        </div>
        <div className="flex items-end gap-2 h-28">
          {stats.dayOfWeek.map((rate, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>{rate}%</span>
              <div className="w-full rounded-t-md transition-all"
                style={{
                  height: `${Math.max(rate, 4)}%`,
                  background: rate === Math.max(...stats.dayOfWeek) && rate > 0 ? '#22c55e' : 'var(--border)',
                }} />
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{DAY_NAMES[i]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Habit ranking */}
      <div className="rounded-xl border p-4" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <p className="text-xs mb-3" style={{ color: 'var(--text-secondary)' }}>습관별 달성률 순위 (최근 30일)</p>
        <div className="space-y-2.5">
          {stats.ranking.map(({ habit, rate }, idx) => {
            const streak = getCurrentStreak(habit.id, logs);
            const best = getBestStreak(habit.id, logs);
            const badges = getStreakBadges(best);

            return (
              <div key={habit.id} className="flex items-center gap-3">
                <span className="text-xs font-mono w-5 text-right" style={{ color: 'var(--text-secondary)' }}>
                  {idx + 1}
                </span>
                <span>{habit.emoji}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm truncate" style={{ color: 'var(--text)' }}>{habit.name}</span>
                    {badges.map(b => (
                      <span key={b} className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: '#f97316' + '20', color: '#f97316' }}>
                        🏆{b}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-1.5 rounded-full" style={{ background: 'var(--border)' }}>
                      <div className="h-full rounded-full transition-all" style={{ width: `${rate}%`, background: habit.color }} />
                    </div>
                    <span className="text-xs font-mono w-8 text-right" style={{ color: 'var(--text-secondary)' }}>{rate}%</span>
                  </div>
                  <div className="flex gap-3 mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    <span>연속 {streak}일</span>
                    <span>최장 {best}일</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
