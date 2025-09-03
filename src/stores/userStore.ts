import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserProfile, UserPreferences, UserProgress } from '../types/user.types';

interface UserState {
  user: UserProfile | null;
  preferences: UserPreferences;
  progress: UserProgress;
  isAuthenticated: boolean;
  
  // Actions
  setUser: (user: UserProfile) => void;
  updateUser: (updates: Partial<UserProfile>) => void;
  updatePreferences: (preferences: Partial<UserPreferences>) => void;
  updateProgress: (progress: Partial<UserProgress>) => void;
  logout: () => void;
}

const defaultPreferences: UserPreferences = {
  theme: 'light',
  defaultStrategy: 'moderato',
  notifications: true,
  currency: 'EUR'
};

const defaultProgress: UserProgress = {
  currentLevel: 1,
  experiencePoints: 0,
  nextLevelThreshold: 500,
  unlockedFeatures: ['basic-simulation']
};

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      user: null,
      preferences: defaultPreferences,
      progress: defaultProgress,
      isAuthenticated: false,
      
      setUser: (user) => set({ user, isAuthenticated: true }),
      
      updateUser: (updates) => set((state) => ({
        user: state.user ? { ...state.user, ...updates } : null
      })),
      
      updatePreferences: (updates) => set((state) => ({
        preferences: { ...state.preferences, ...updates }
      })),
      
      updateProgress: (updates) => set((state) => ({
        progress: { ...state.progress, ...updates }
      })),
      
      logout: () => set({
        user: null,
        isAuthenticated: false,
        progress: defaultProgress
      })
    }),
    {
      name: 'pac-zen-user-storage'
    }
  )
);