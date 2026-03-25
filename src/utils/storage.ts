import type { AppData } from '../types';

const STORAGE_KEY = 'habit-tracker-data';

const defaultData: AppData = {
  habits: [],
  logs: {},
  settings: { theme: 'light' },
};

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultData, habits: [], logs: {} };
    const parsed = JSON.parse(raw);
    return {
      habits: parsed.habits ?? [],
      logs: parsed.logs ?? {},
      settings: { theme: parsed.settings?.theme ?? 'light' },
    };
  } catch {
    return { ...defaultData, habits: [], logs: {} };
  }
}

export function saveData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function resetData(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function exportData(): string {
  return JSON.stringify(loadData(), null, 2);
}

export function importData(json: string): AppData {
  const data = JSON.parse(json);
  if (!data.habits || !data.logs) throw new Error('Invalid data format');
  saveData(data);
  return data;
}
