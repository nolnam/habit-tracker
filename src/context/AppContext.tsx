import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { AppData, Habit, Page } from '../types';
import { loadData, saveData } from '../utils/storage';
import { v4 as uuidv4 } from 'uuid';

interface AppContextType {
  data: AppData;
  page: Page;
  setPage: (p: Page) => void;
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'order'>) => void;
  updateHabit: (habit: Habit) => void;
  deleteHabit: (id: string) => void;
  reorderHabits: (habits: Habit[]) => void;
  toggleLog: (date: string, habitId: string) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setData: (data: AppData) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setDataState] = useState<AppData>(loadData);
  const [page, setPage] = useState<Page>('today');

  useEffect(() => {
    saveData(data);
  }, [data]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', data.settings.theme === 'dark');
  }, [data.settings.theme]);

  const addHabit = useCallback((habit: Omit<Habit, 'id' | 'createdAt' | 'order'>) => {
    setDataState(prev => ({
      ...prev,
      habits: [...prev.habits, {
        ...habit,
        id: uuidv4(),
        createdAt: new Date().toISOString().split('T')[0],
        order: prev.habits.length,
      }],
    }));
  }, []);

  const updateHabit = useCallback((habit: Habit) => {
    setDataState(prev => ({
      ...prev,
      habits: prev.habits.map(h => h.id === habit.id ? habit : h),
    }));
  }, []);

  const deleteHabit = useCallback((id: string) => {
    setDataState(prev => {
      const newLogs = { ...prev.logs };
      for (const date of Object.keys(newLogs)) {
        if (newLogs[date][id] !== undefined) {
          const { [id]: _, ...rest } = newLogs[date];
          newLogs[date] = rest;
        }
      }
      return {
        ...prev,
        habits: prev.habits.filter(h => h.id !== id),
        logs: newLogs,
      };
    });
  }, []);

  const reorderHabits = useCallback((habits: Habit[]) => {
    setDataState(prev => ({
      ...prev,
      habits: habits.map((h, i) => ({ ...h, order: i })),
    }));
  }, []);

  const toggleLog = useCallback((date: string, habitId: string) => {
    setDataState(prev => {
      const dayLog = prev.logs[date] ?? {};
      const newDayLog = { ...dayLog, [habitId]: !dayLog[habitId] };
      if (!newDayLog[habitId]) delete newDayLog[habitId];
      return { ...prev, logs: { ...prev.logs, [date]: newDayLog } };
    });
  }, []);

  const setTheme = useCallback((theme: 'light' | 'dark') => {
    setDataState(prev => ({ ...prev, settings: { ...prev.settings, theme } }));
  }, []);

  const setData = useCallback((newData: AppData) => {
    setDataState(newData);
  }, []);

  return (
    <AppContext.Provider value={{ data, page, setPage, addHabit, updateHabit, deleteHabit, reorderHabits, toggleLog, setTheme, setData }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
