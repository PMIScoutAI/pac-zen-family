export interface LocalAchievement {
  id: string;
  code: string;
  name: string;
  description: string;
  category: 'knowledge' | 'consistency' | 'exploration' | 'real_investment' | 'secret';
  icon: string;
  points: number;
  badgeColor: string;
  unlockLevel: number;
  isHidden: boolean;
  progressTarget: number;
  progressCurrent: number;
  completedAt?: Date;
  unlockedAt: Date;
}

export interface UserStats {
  totalZenPoints: number;
  currentLevel: number;
  levelProgress: number;
  currentStreakDays: number;
  longestStreakDays: number;
  totalSimulations: number;
  totalRealInvestments: number;
  lastActivityDate: Date;
}

interface LocalAchievementState {
  achievements: LocalAchievement[];
  userStats: UserStats;
  notifications: AchievementNotification[];
  
  // Actions
  checkAchievements: (context: AchievementContext) => LocalAchievement[];
  completeAchievement: (achievementCode: string) => void;
  updateProgress: (achievementCode: string, progress: number) => void;
  updateUserStats: (updates: Partial<UserStats>) => void;
  addNotification: (achievement: LocalAchievement) => void;
  dismissNotification: (id: string) => void;
  
  // Getters
  getCompletedAchievements: () => LocalAchievement[];
  getAvailableAchievements: () => LocalAchievement[];
  getCurrentLevel: () => ZenLevel;
  getNextLevelProgress: () => { current: number; target: number; percentage: number };
}

interface AchievementContext {
  type: 'simulation_created' | 'real_investment' | 'login' | 'export' | 'strategy_used' | 'long_term_vision' | 'night_owl' | 'weekend_warrior';
  data?: {
    amount?: number;
    duration?: number;
    strategy?: string;
    exportType?: string;
    time?: Date;
  };
}

interface AchievementNotification {
  id: string;
  achievement: LocalAchievement;
  completedAt: Date;
  isNew: boolean;
}

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { achievements, zenLevels } from '../data/achievements';

const defaultUserStats: UserStats = {
  totalZenPoints: 0,
  currentLevel: 1,
  levelProgress: 0,
  currentStreakDays: 0,
  longestStreakDays: 0,
  totalSimulations: 0,
  totalRealInvestments: 0,
  lastActivityDate: new Date(),
};

export const useLocalAchievementStore = create<LocalAchievementState>()(
  persist(
    (set, get) => ({
      achievements: achievements.map(a => ({
        ...a,
        progressCurrent: 0,
        unlockedAt: new Date(),
      })),
      userStats: defaultUserStats,
      notifications: [],
      
      checkAchievements: (context) => {
        const { achievements: userAchievements, userStats } = get();
        const newlyCompleted: LocalAchievement[] = [];
        
        console.log('🔍 Checking achievements for context:', context);
        console.log('📊 Current user stats:', userStats);
        
        userAchievements.forEach(achievement => {
          if (achievement.completedAt) return; // Already completed
          
          let shouldComplete = false;
          let newProgress = achievement.progressCurrent;
          
          switch (achievement.code) {
            case 'first_simulation':
              if (context.type === 'simulation_created') {
                console.log('🎯 Checking first_simulation achievement');
                newProgress = userStats.totalSimulations + 1;
                shouldComplete = newProgress >= 1;
              }
              break;
              
            case 'try_all_strategies':
              if (context.type === 'strategy_used') {
                console.log('🎯 Checking try_all_strategies achievement');
                // Track unique strategies used (simplified)
                newProgress = Math.min(newProgress + 1, 3);
                shouldComplete = newProgress >= 3;
              }
              break;
              
            case 'long_term_vision':
              if (context.type === 'simulation_created' && context.data?.duration && context.data.duration >= 20) {
                console.log('🎯 Checking long_term_vision achievement');
                newProgress = 1;
                shouldComplete = true;
              }
              break;
              
            case 'first_real_step':
              if (context.type === 'real_investment') {
                console.log('🎯 Checking first_real_step achievement');
                newProgress = userStats.totalRealInvestments + 1;
                shouldComplete = newProgress >= 1;
              }
              break;
              
            case 'first_hundred':
              if (context.type === 'real_investment' && context.data?.amount) {
                console.log('🎯 Checking first_hundred achievement');
                newProgress += context.data.amount;
                shouldComplete = newProgress >= 100;
              }
              break;
              
            case 'first_thousand':
              if (context.type === 'real_investment' && context.data?.amount) {
                console.log('🎯 Checking first_thousand achievement');
                newProgress += context.data.amount;
                shouldComplete = newProgress >= 1000;
              }
              break;
              
            case 'night_owl':
              if (context.type === 'simulation_created' && context.data?.time) {
                console.log('🎯 Checking night_owl achievement');
                const hour = context.data.time.getHours();
                if (hour >= 23 || hour <= 5) {
                  newProgress = 1;
                  shouldComplete = true;
                }
              }
              break;
              
            case 'weekend_warrior':
              if (context.data?.time) {
                console.log('🎯 Checking weekend_warrior achievement');
                const day = context.data.time.getDay();
                if (day === 0 || day === 6) { // Sunday or Saturday
                  newProgress = 1;
                  shouldComplete = true;
                }
              }
              break;
              
            case 'data_analyst':
              if (context.type === 'export') {
                console.log('🎯 Checking data_analyst achievement');
                newProgress = Math.min(newProgress + 1, 5);
                shouldComplete = newProgress >= 5;
              }
              break;
          }
          
          if (newProgress !== achievement.progressCurrent || shouldComplete) {
            console.log(`🔄 Updating achievement ${achievement.code}: ${achievement.progressCurrent} -> ${newProgress}, completed: ${shouldComplete}`);
            
            const updatedAchievement = {
              ...achievement,
              progressCurrent: newProgress,
              completedAt: shouldComplete ? new Date() : achievement.completedAt
            };
            
            if (shouldComplete && !achievement.completedAt) {
              newlyCompleted.push(updatedAchievement);
              console.log('🎉 Achievement completed!', updatedAchievement.name);
              get().addNotification(updatedAchievement);
              
              // Add points to user stats
              get().updateUserStats({
                totalZenPoints: userStats.totalZenPoints + achievement.points
              });
            }
            
            // Update achievement in store
            set(state => ({
              achievements: state.achievements.map(a => 
                a.id === achievement.id ? updatedAchievement : a
              )
            }));
          }
        });
        
        console.log('✅ Achievements check completed. New achievements:', newlyCompleted.length);
        return newlyCompleted;
      },
      
      completeAchievement: (achievementCode) => {
        set(state => ({
          achievements: state.achievements.map(a => 
            a.code === achievementCode 
              ? { ...a, completedAt: new Date(), progressCurrent: a.progressTarget }
              : a
          )
        }));
      },
      
      updateProgress: (achievementCode, progress) => {
        set(state => ({
          achievements: state.achievements.map(a => 
            a.code === achievementCode 
              ? { ...a, progressCurrent: Math.min(progress, a.progressTarget) }
              : a
          )
        }));
      },
      
      updateUserStats: (updates) => {
        set(state => ({
          userStats: { ...state.userStats, ...updates }
        }));
      },
      
      addNotification: (achievement) => {
        const notification: AchievementNotification = {
          id: crypto.randomUUID(),
          achievement,
          completedAt: new Date(),
          isNew: true
        };
        
        set(state => ({
          notifications: [...state.notifications, notification]
        }));
      },
      
      dismissNotification: (id) => {
        set(state => ({
          notifications: state.notifications.filter(n => n.id !== id)
        }));
      },
      
      getCompletedAchievements: () => {
        return get().achievements.filter(a => a.completedAt);
      },
      
      getAvailableAchievements: () => {
        const { userStats } = get();
        return get().achievements.filter(a => 
          userStats.currentLevel >= a.unlockLevel && !a.completedAt
        );
      },
      
      getCurrentLevel: () => {
        const { userStats } = get();
        return zenLevels.find(level => 
          userStats.totalZenPoints >= level.minPoints && 
          userStats.totalZenPoints <= level.maxPoints
        ) || zenLevels[0];
      },
      
      getNextLevelProgress: () => {
        const { userStats } = get();
        const currentLevel = get().getCurrentLevel();
        const nextLevel = zenLevels.find(level => level.level === currentLevel.level + 1);
        
        if (!nextLevel) {
          return { current: userStats.totalZenPoints, target: userStats.totalZenPoints, percentage: 100 };
        }
        
        const current = userStats.totalZenPoints - currentLevel.minPoints;
        const target = nextLevel.minPoints - currentLevel.minPoints;
        const percentage = Math.round((current / target) * 100);
        
        return { current, target, percentage };
      },
    }),
    {
      name: 'pac-zen-local-achievements',
      version: 1,
    }
  )
);