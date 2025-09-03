import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserAchievement } from '../types/achievement.types';

interface AchievementState {
  userAchievements: UserAchievement[];
  
  // Actions
  addAchievement: (achievement: UserAchievement) => void;
  updateAchievement: (achievementId: string, updates: Partial<UserAchievement>) => void;
  getUserAchievements: (userId: string) => UserAchievement[];
  getCompletedAchievements: () => UserAchievement[];
}

export const useAchievementStore = create<AchievementState>()(
  persist(
    (set, get) => ({
      userAchievements: [],
      
      addAchievement: (achievement) => set((state) => ({
        userAchievements: [...state.userAchievements, achievement]
      })),
      
      updateAchievement: (achievementId, updates) => set((state) => ({
        userAchievements: state.userAchievements.map(ua => 
          ua.achievementId === achievementId ? { ...ua, ...updates } : ua
        )
      })),
      
      getUserAchievements: (userId) => get().userAchievements,
      
      getCompletedAchievements: () => get().userAchievements.filter(ua => ua.completed)
    }),
    {
      name: 'pac-zen-achievement-storage'
    }
  )
);