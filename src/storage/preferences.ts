import AsyncStorage from '@react-native-async-storage/async-storage';
import { Role } from '../types';

const KEYS = {
  ONBOARDING_COMPLETE: 'mockmate_onboarding_complete',
  USER_ROLE: 'mockmate_user_role',
  STREAK: 'mockmate_streak',
  LAST_ACTIVE_DATE: 'mockmate_last_active_date',
  THEME: 'mockmate_theme',
  QUIZ_TIMER: 'mockmate_quiz_timer',
};

export const getQuizTimerPreference = async (): Promise<number> => {
  const val = await AsyncStorage.getItem(KEYS.QUIZ_TIMER);
  return val ? parseInt(val, 10) : 30; // default 30 seconds
};

export const setQuizTimerPreference = async (seconds: number): Promise<void> => {
  await AsyncStorage.setItem(KEYS.QUIZ_TIMER, seconds.toString());
};

export const getOnboardingComplete = async (): Promise<boolean> => {
  const val = await AsyncStorage.getItem(KEYS.ONBOARDING_COMPLETE);
  return val === 'true';
};

export const setOnboardingComplete = async (complete: boolean): Promise<void> => {
  await AsyncStorage.setItem(KEYS.ONBOARDING_COMPLETE, complete ? 'true' : 'false');
};

export const getUserRole = async (): Promise<Role | null> => {
  const val = await AsyncStorage.getItem(KEYS.USER_ROLE);
  return val as Role | null;
};

export const setUserRole = async (role: Role): Promise<void> => {
  await AsyncStorage.setItem(KEYS.USER_ROLE, role);
};

export const getStreak = async (): Promise<number> => {
  const val = await AsyncStorage.getItem(KEYS.STREAK);
  return val ? parseInt(val, 10) : 0;
};

export const setStreak = async (streak: number): Promise<void> => {
  await AsyncStorage.setItem(KEYS.STREAK, streak.toString());
};

export const getLastActiveDate = async (): Promise<string | null> => {
  return await AsyncStorage.getItem(KEYS.LAST_ACTIVE_DATE);
};

export const setLastActiveDate = async (dateStr: string): Promise<void> => {
  await AsyncStorage.setItem(KEYS.LAST_ACTIVE_DATE, dateStr);
};

export const getThemePreference = async (): Promise<'light' | 'dark' | 'system'> => {
  const val = await AsyncStorage.getItem(KEYS.THEME);
  return (val as 'light' | 'dark' | 'system') || 'system';
};

export const setThemePreference = async (theme: 'light' | 'dark' | 'system'): Promise<void> => {
  await AsyncStorage.setItem(KEYS.THEME, theme);
};

export const updateStreak = async (): Promise<number> => {
  const today = new Date().toISOString().split('T')[0];
  const lastActive = await getLastActiveDate();
  const currentStreak = await getStreak();

  if (!lastActive) {
    // First time practicing
    await setStreak(1);
    await setLastActiveDate(today);
    return 1;
  }

  if (lastActive === today) {
    // Already updated today
    return currentStreak;
  }

  const lastDate = new Date(lastActive);
  const currentDate = new Date(today);
  const diffTime = Math.abs(currentDate.getTime() - lastDate.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    // Consecutive day
    const newStreak = currentStreak + 1;
    await setStreak(newStreak);
    await setLastActiveDate(today);
    return newStreak;
  } else {
    // Streak broken
    await setStreak(1);
    await setLastActiveDate(today);
    return 1;
  }
};

export const resetPreferences = async (): Promise<void> => {
  await AsyncStorage.multiRemove(Object.values(KEYS));
};
