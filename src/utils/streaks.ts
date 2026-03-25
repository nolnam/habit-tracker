import type { Habit, DailyLog } from '../types';
import { formatDate, addDays } from './date';

export function getCurrentStreak(habitId: string, logs: DailyLog): number {
  let streak = 0;
  const today = new Date();
  let current = today;

  // Check today first, if not done, start from yesterday
  const todayStr = formatDate(today);
  if (!logs[todayStr]?.[habitId]) {
    current = addDays(today, -1);
  }

  while (true) {
    const dateStr = formatDate(current);
    if (logs[dateStr]?.[habitId]) {
      streak++;
      current = addDays(current, -1);
    } else {
      break;
    }
  }
  return streak;
}

export function getBestStreak(habitId: string, logs: DailyLog): number {
  const dates = Object.keys(logs).sort();
  if (dates.length === 0) return 0;

  let best = 0;
  let current = 0;
  let prevDate: Date | null = null;

  for (const dateStr of dates) {
    if (!logs[dateStr]?.[habitId]) {
      current = 0;
      prevDate = null;
      continue;
    }
    const d = new Date(dateStr + 'T00:00:00');
    if (prevDate && Math.round((d.getTime() - prevDate.getTime()) / 86400000) === 1) {
      current++;
    } else {
      current = 1;
    }
    best = Math.max(best, current);
    prevDate = d;
  }
  return best;
}

export function getTotalStreak(habits: Habit[], logs: DailyLog): number {
  if (habits.length === 0) return 0;
  let streak = 0;
  const today = new Date();
  let current = today;

  const todayStr = formatDate(today);
  const allDoneToday = habits.every(h => logs[todayStr]?.[h.id]);
  if (!allDoneToday) {
    current = addDays(today, -1);
  }

  while (true) {
    const dateStr = formatDate(current);
    const allDone = habits.every(h => logs[dateStr]?.[h.id]);
    if (allDone) {
      streak++;
      current = addDays(current, -1);
    } else {
      break;
    }
  }
  return streak;
}

export function getStreakBadges(streak: number): string[] {
  const badges: string[] = [];
  if (streak >= 7) badges.push('7일');
  if (streak >= 30) badges.push('30일');
  if (streak >= 100) badges.push('100일');
  return badges;
}
