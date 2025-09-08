import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Achievement, UserAchievement, UserStats, AchievementNotification, ZenLevel } from '../types/achievement.types';
import { achievements, zenLevels } from '../data/achievements';

interface AchievementState {
  userAchievements: UserAchievement[];
  userStats: UserStats | null;
  notifications: AchievementNotification[];
  
  // Actions
  initializeUserStats: (userId: string) => void;
  updateUserStats: (userId: string, updates: Partial<UserStats>) => void;
  checkAndUpdateAchievements: (userId: string, context: AchievementContext) => AchievementNotification[];
  addUserAchievement: (userAchievement: UserAchievement) => void;
  updateAchievementProgress: (userId: string, achievementCode: string, progress: number) => void;
  completeAchievement: (userId: string, achievementCode: string) => void;
  dismissNotification: (notificationId: string) => void;
  
  // Getters
  getUserAchievements: (userId: string) => UserAchievement[];
  getCompletedAchievements: (userId: string) => UserAchievement[];
  getAvailableAchievements: (userId: string) => Achievement[];
  getUserLevel: (userId: string) => ZenLevel;
  getNextLevelProgress: (userId: string) => { current: number; target: number; percentage: number };
}

interface AchievementContext {
  type: 'simulation_created' | 'real_investment' | 'login' | 'export' | 'strategy_used';
  data?: any;
}

export const useAchievementStore = create<AchievementState>()(
  persist(
    (set, get) => ({
      userAchievements: [],
      userStats: null,
      notifications: [],
      
      initializeUserStats: (userId) => {
        const existingStats = get().userStats;
        if (!existingStats || existingStats.userId !== userId) {
          const newStats: UserStats = {
            userId,
            totalZenPoints: 0,
            currentLevel: 1,
            levelProgress: 0,
            currentStreakDays: 0,
            longestStreakDays: 0,
            totalSimulations: 0,
            totalRealInvestments: 0,
            lastActivityDate: new Date(),
            createdAt: new Date(),
            updatedAt: new Date()
          };
          set({ userStats: newStats });
        }
      },
      
      updateUserStats: (userId, updates) => {
        set(state => ({
          userStats: state.userStats && state.userStats.userId === userId
            ? { ...state.userStats, ...updates, updatedAt: new Date() }
            : state.userStats
        }));
      },
      
      checkAndUpdateAchievements: (userId, context) => {
        const state = get();
        const userAchievements = state.getUserAchievements(userId);
        const userStats = state.userStats;
        const newNotifications: AchievementNotification[] = [];
        
        if (!userStats) return [];
        
        // Check each achievement
        achievements.forEach(achievement => {
          const userAchievement = userAchievements.find(ua => ua.achievementId === achievement.id);
          
          // Skip if already completed
          if (userAchievement?.completedAt) return;
          
          // Skip if user level is too low and achievement is not unlocked
          if (userStats.currentLevel < achievement.unlockLevel && !userAchievement) return;
          
          let shouldUpdate = false;
          let newProgress = userAchievement?.progressCurrent || 0;
          
          // Check achievement conditions based on context and achievement code
          switch (achievement.code) {
            case 'first_simulation':
              if (context.type === 'simulation_created') {
                newProgress = userStats.totalSimulations;
                shouldUpdate = true;
              }
              break;
              
            case 'first_real_step':
              if (context.type === 'real_investment') {
                newProgress = userStats.totalRealInvestments;
                shouldUpdate = true;
              }
              break;
              
            case 'daily_zen':
              if (context.type === 'login') {
                newProgress = userStats.currentStreakDays;
                shouldUpdate = true;
              }
              break;
              
            case 'night_owl':
              if (context.type === 'simulation_created') {
                const hour = new Date().getHours();
                if (hour >= 23 || hour < 6) {
                  newProgress = 1;
                  shouldUpdate = true;
                }
              }
              break;
              
            case 'weekend_warrior':
              if (context.type === 'login') {
                const day = new Date().getDay();
                if (day === 0 || day === 6) { // Sunday or Saturday
                  newProgress = 1;
                  shouldUpdate = true;
                }
              }
              break;
          }
          
          if (shouldUpdate) {
            if (!userAchievement) {
              // Create new user achievement
              const newUserAchievement: UserAchievement = {
                id: crypto.randomUUID(),
                userId,
                achievementId: achievement.id,
                progressCurrent: newProgress,
                progressTarget: achievement.progressTarget,
                unlockedAt: new Date(),
                createdAt: new Date()
              };
              
              // Check if completed
              if (newProgress >= achievement.progressTarget) {
                newUserAchievement.completedAt = new Date();
                
                // Add notification
                newNotifications.push({
                  id: crypto.randomUUID(),
                  achievement,
                  completedAt: new Date(),
                  isNew: true
                });
                
                // Update user stats points
                get().updateUserStats(userId, {
                  totalZenPoints: userStats.totalZenPoints + achievement.points
                });
              }
              
              get().addUserAchievement(newUserAchievement);
            } else {
              // Update existing achievement
              get().updateAchievementProgress(userId, achievement.code, newProgress);
              
              // Check if just completed
              if (newProgress >= achievement.progressTarget && !userAchievement.completedAt) {
                get().completeAchievement(userId, achievement.code);
                
                newNotifications.push({
                  id: crypto.randomUUID(),
                  achievement,
                  completedAt: new Date(),
                  isNew: true
                });
                
                // Update user stats points
                get().updateUserStats(userId, {
                  totalZenPoints: userStats.totalZenPoints + achievement.points
                });
              }
            }
          }
        });
        
        // Update notifications
        if (newNotifications.length > 0) {
          set(state => ({
            notifications: [...state.notifications, ...newNotifications]
          }));
        }
        
        return newNotifications;
      },
      
      addUserAchievement: (userAchievement) => {
        set(state => ({
          userAchievements: [...state.userAchievements, userAchievement]
        }));
      },
      
      updateAchievementProgress: (userId, achievementCode, progress) => {
        set(state => ({
          userAchievements: state.userAchievements.map(ua => {
            const achievement = achievements.find(a => a.id === ua.achievementId);
            if (ua.userId === userId && achievement?.code === achievementCode) {
              return { ...ua, progressCurrent: progress };
            }
            return ua;
          })
        }));
      },
      
      completeAchievement: (userId, achievementCode) => {
        set(state => ({
          userAchievements: state.userAchievements.map(ua => {
            const achievement = achievements.find(a => a.id === ua.achievementId);
            if (ua.userId === userId && achievement?.code === achievementCode) {
              return { ...ua, completedAt: new Date() };
            }
            return ua;
          })
        }));
      },
      
      dismissNotification: (notificationId) => {
        set(state => ({
          notifications: state.notifications.filter(n => n.id !== notificationId)
        }));
      },
      
      getUserAchievements: (userId) => {
        return get().userAchievements.filter(ua => ua.userId === userId);
      },
      
      getCompletedAchievements: (userId) => {
        return get().userAchievements.filter(ua => ua.userId === userId && ua.completedAt);
      },
      
      getAvailableAchievements: (userId) => {
        const userStats = get().userStats;
        if (!userStats) return [];
        
        return achievements.filter(achievement => 
          achievement.isActive && 
          (userStats.currentLevel >= achievement.unlockLevel || !achievement.isHidden)
        );
      },
      
      getUserLevel: (userId) => {
        const userStats = get().userStats;
        if (!userStats) return zenLevels[0];
        
        return zenLevels.find(level => 
          userStats.totalZenPoints >= level.minPoints && 
          userStats.totalZenPoints <= level.maxPoints
        ) || zenLevels[zenLevels.length - 1];
      },
      
      getNextLevelProgress: (userId) => {
        const userStats = get().userStats;
        if (!userStats) return { current: 0, target: 100, percentage: 0 };
        
        const currentLevel = get().getUserLevel(userId);
        const nextLevel = zenLevels.find(level => level.level === currentLevel.level + 1);
        
        if (!nextLevel) {
          return { current: userStats.totalZenPoints, target: userStats.totalZenPoints, percentage: 100 };
        }
        
        const current = userStats.totalZenPoints - currentLevel.minPoints;
        const target = nextLevel.minPoints - currentLevel.minPoints;
        const percentage = Math.round((current / target) * 100);
        
        return { current, target, percentage };
      }
    }),
    {
      name: 'pac-zen-achievement-storage'
    }
  )
);