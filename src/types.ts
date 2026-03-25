export interface Habit {
  id: string;
  name: string;
  emoji: string;
  color: string;
  frequency: 'daily' | 'weekly';
  weeklyGoal?: number;
  createdAt: string;
  order: number;
}

export interface DailyLog {
  [date: string]: {
    [habitId: string]: boolean;
  };
}

export interface AppSettings {
  theme: 'light' | 'dark';
}

export interface AppData {
  habits: Habit[];
  logs: DailyLog;
  settings: AppSettings;
}

export type Page = 'today' | 'heatmap' | 'stats' | 'settings';
