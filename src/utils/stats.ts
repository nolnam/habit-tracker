import type { Habit, DailyLog } from '../types';
import { formatDate, addDays } from './date';

export function getCompletionRate(habits: Habit[], logs: DailyLog, startDate: Date, endDate: Date): number {
  if (habits.length === 0) return 0;
  let total = 0;
  let done = 0;
  const current = new Date(startDate);
  while (current <= endDate) {
    const dateStr = formatDate(current);
    for (const h of habits) {
      if (new Date(h.createdAt) <= current) {
        total++;
        if (logs[dateStr]?.[h.id]) done++;
      }
    }
    current.setDate(current.getDate() + 1);
  }
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

export function getHabitCompletionRate(habitId: string, logs: DailyLog, startDate: Date, endDate: Date): number {
  let total = 0;
  let done = 0;
  const current = new Date(startDate);
  while (current <= endDate) {
    total++;
    const dateStr = formatDate(current);
    if (logs[dateStr]?.[habitId]) done++;
    current.setDate(current.getDate() + 1);
  }
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

export function getDayOfWeekStats(habits: Habit[], logs: DailyLog): number[] {
  const dayCounts = Array(7).fill(0);
  const dayTotals = Array(7).fill(0);

  const today = new Date();
  for (let i = 0; i < 90; i++) {
    const date = addDays(today, -i);
    const dateStr = formatDate(date);
    const dow = date.getDay();
    for (const h of habits) {
      if (new Date(h.createdAt) <= date) {
        dayTotals[dow]++;
        if (logs[dateStr]?.[h.id]) dayCounts[dow]++;
      }
    }
  }

  return dayCounts.map((c, i) => dayTotals[i] === 0 ? 0 : Math.round((c / dayTotals[i]) * 100));
}

export function getBestDayOfWeek(dayStats: number[]): { day: string; rate: number } {
  const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
  let bestIdx = 0;
  for (let i = 1; i < 7; i++) {
    if (dayStats[i] > dayStats[bestIdx]) bestIdx = i;
  }
  return { day: dayNames[bestIdx] + '요일', rate: dayStats[bestIdx] };
}

export function getHabitRanking(habits: Habit[], logs: DailyLog): { habit: Habit; rate: number }[] {
  const today = new Date();
  const thirtyDaysAgo = addDays(today, -30);
  return habits
    .map(h => ({ habit: h, rate: getHabitCompletionRate(h.id, logs, thirtyDaysAgo, today) }))
    .sort((a, b) => b.rate - a.rate);
}

export function getMonthlyComparison(habits: Habit[], logs: DailyLog): { thisMonth: number; lastMonth: number } {
  const now = new Date();
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

  return {
    thisMonth: getCompletionRate(habits, logs, thisMonthStart, now),
    lastMonth: getCompletionRate(habits, logs, lastMonthStart, lastMonthEnd),
  };
}
