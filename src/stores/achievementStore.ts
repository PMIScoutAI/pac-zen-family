import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Achievement, UserAchievement, UserStats, AchievementNotification, ZenLevel } from '../types/achievement.types';
import { zenLevels } from '../data/achievements';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/supabase';

interface AchievementState {
  userAchievements: UserAchievement[];
  userStats: UserStats | null;
  notifications: AchievementNotification[];
  
  // Actions
  initializeUserStats: (userId: string) => Promise<void>;
  updateUserStats: (userId: string, updates: Partial<UserStats>) => Promise<void>;
  checkAndUpdateAchievements: (userId: string, context: AchievementContext) => Promise<AchievementNotification[]>;
  addUserAchievement: (userAchievement: UserAchievement) => Promise<void>;
  updateAchievementProgress: (userId: string, achievementCode: string, progress: number) => Promise<void>;
  completeAchievement: (userId: string, achievementCode: string) => Promise<void>;
  dismissNotification: (notificationId: string) => void;
  
  // Getters
  getUserAchievements: (userId: string) => Promise<UserAchievement[]>;
  getCompletedAchievements: (userId: string) => Promise<UserAchievement[]>;
  getAvailableAchievements: (userId: string) => Promise<Achievement[]>;
  getUserLevel: (userId: string) => ZenLevel;
  getNextLevelProgress: (userId: string) => { current: number; target: number; percentage: number };
  syncAchievements: (userId: string) => Promise<void>;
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
      
      initializeUserStats: async (userId) => {
        try {
          const { data, error } = await supabase
            .from('user_stats')
            .select('*')
            .eq('user_id', userId)
            .single();
          
          if (error && error.code !== 'PGRST116') throw error;
          
          if (data) {
            const userStats: UserStats = {
              userId: data.user_id,
              totalZenPoints: data.total_zen_points,
              currentLevel: data.current_level,
              levelProgress: data.level_progress,
              currentStreakDays: data.current_streak_days,
              longestStreakDays: data.longest_streak_days,
              totalSimulations: data.total_simulations,
              totalRealInvestments: data.total_real_investments,
              lastActivityDate: new Date(data.last_activity_date),
              createdAt: new Date(data.created_at),
              updatedAt: new Date(data.updated_at),
            };
            set({ userStats });
          }
        } catch (error) {
          console.error('Initialize user stats error:', error);
        }
      },
      
      updateUserStats: async (userId, updates) => {
        try {
          const { error } = await supabase
            .from('user_stats')
            .update({
              total_zen_points: updates.totalZenPoints,
              current_level: updates.currentLevel,
              level_progress: updates.levelProgress,
              current_streak_days: updates.currentStreakDays,
              longest_streak_days: updates.longestStreakDays,
              total_simulations: updates.totalSimulations,
              total_real_investments: updates.totalRealInvestments,
              last_activity_date: updates.lastActivityDate?.toISOString().split('T')[0],
              updated_at: new Date().toISOString(),
            })
            .eq('user_id', userId);
          
          if (error) throw error;
          
          set(state => ({
            userStats: state.userStats && state.userStats.userId === userId
              ? { ...state.userStats, ...updates, updatedAt: new Date() }
              : state.userStats
          }));
        } catch (error) {
          console.error('Update user stats error:', error);
        }
      },
      
      checkAndUpdateAchievements: async (userId, context) => {
        try {
          // This would be a complex implementation
          // For now, return empty array
          return [];
        } catch (error) {
          console.error('Check achievements error:', error);
          return [];
        }
      },
      
      addUserAchievement: async (userAchievement) => {
        try {
          const { error } = await supabase
            .from('user_achievements')
            .insert({
              user_id: userAchievement.userId,
              achievement_id: userAchievement.achievementId,
              progress_current: userAchievement.progressCurrent,
              progress_target: userAchievement.progressTarget,
              completed_at: userAchievement.completedAt?.toISOString(),
              unlocked_at: userAchievement.unlockedAt.toISOString(),
            });
          
          if (error) throw error;
          
          set(state => ({
            userAchievements: [...state.userAchievements, userAchievement]
          }));
        } catch (error) {
          console.error('Add user achievement error:', error);
        }
      },
      
      updateAchievementProgress: async (userId, achievementCode, progress) => {
        try {
          // This would require joining with achievements table
          // Implementation would be more complex
        } catch (error) {
          console.error('Update achievement progress error:', error);
        }
      },
      
      completeAchievement: async (userId, achievementCode) => {
        try {
          // This would require joining with achievements table
          // Implementation would be more complex
        } catch (error) {
          console.error('Complete achievement error:', error);
        }
      },
      
      dismissNotification: (notificationId) => {
        set(state => ({
          notifications: state.notifications.filter(n => n.id !== notificationId)
        }));
      },
      
      getUserAchievements: async (userId) => {
        try {
          const { data, error } = await supabase
            .from('user_achievements')
            .select(`
              *,
              achievements (*)
            `)
            .eq('user_id', userId);
          
          if (error) throw error;
          
          return (data || []).map(ua => ({
            id: ua.id,
            userId: ua.user_id,
            achievementId: ua.achievement_id,
            progressCurrent: ua.progress_current,
            progressTarget: ua.progress_target,
            completedAt: ua.completed_at ? new Date(ua.completed_at) : undefined,
            unlockedAt: new Date(ua.unlocked_at),
            createdAt: new Date(ua.created_at),
          }));
        } catch (error) {
          console.error('Get user achievements error:', error);
          return [];
        }
      },
      
      getCompletedAchievements: async (userId) => {
        const achievements = await get().getUserAchievements(userId);
        return achievements.filter(ua => ua.completedAt);
      },
      
      getAvailableAchievements: async (userId) => {
        try {
          const { data, error } = await supabase
            .from('achievements')
            .select('*')
            .eq('is_active', true);
          
          if (error) throw error;
          
          return data.map(a => ({
            id: a.id,
            code: a.code,
            name: a.name,
            description: a.description,
            category: a.category as Achievement['category'],
            icon: a.icon,
            points: a.points,
            badgeColor: a.badge_color,
            unlockLevel: a.unlock_level,
            isHidden: a.is_hidden,
            sortOrder: a.sort_order,
            isActive: a.is_active,
            progressTarget: a.progress_target,
          }));
        } catch (error) {
          console.error('Get available achievements error:', error);
          return [];
        }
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
      },

      syncAchievements: async (userId) => {
        try {
          const achievements = await get().getUserAchievements(userId);
          set({ userAchievements: achievements });
        } catch (error) {
          console.error('Sync achievements error:', error);
        }
      },
    }),
    {
      name: 'pac-zen-achievement-storage'
    }
  )
);