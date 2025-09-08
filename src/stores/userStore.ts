import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserProfile, UserPreferences, UserProgress } from '../types/user.types';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/supabase';

interface UserState {
  user: UserProfile | null;
  preferences: UserPreferences;
  progress: UserProgress;
  isAuthenticated: boolean;
  
  // Actions
  setUser: (user: UserProfile) => void;
  registerUser: (userData: { username: string; email: string; password: string; avatar?: string }) => Promise<UserProfile>;
  loginUser: (email: string, password: string) => Promise<UserProfile | null>;
  updateUser: (updates: Partial<UserProfile>) => void;
  updatePreferences: (preferences: Partial<UserPreferences>) => void;
  updateProgress: (progress: Partial<UserProgress>) => void;
  logout: () => void;
  syncWithSupabase: () => Promise<void>;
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
      
      registerUser: async (userData) => {
        try {
          // Register with Supabase Auth
          const { data: authData, error: authError } = await supabase.auth.signUp({
            email: userData.email,
            password: userData.password,
          });

          if (authError) throw authError;
          if (!authData.user) throw new Error('Registration failed');

          // Create user profile
          const { data: profileData, error: profileError } = await supabase
            .from('users')
            .insert({
              auth_user_id: authData.user.id,
              username: userData.username,
              email: userData.email,
              avatar: userData.avatar || '🧘‍♂️',
            })
            .select()
            .single();

          if (profileError) throw profileError;

          // Create user stats
          const { error: statsError } = await supabase
            .from('user_stats')
            .insert({
              user_id: profileData[0].id,
            })
            .select()
            .single();

          if (statsError) throw statsError;

          const newUser: UserProfile = {
            id: profileData[0].id,
            username: profileData[0].username,
            email: profileData[0].email,
            avatar: profileData[0].avatar,
            createdAt: new Date(profileData[0].created_at),
            level: profileData[0].level as UserProfile['level'],
            daysActive: profileData[0].days_active,
            totalSimulated: Number(profileData[0].total_simulated),
          };
          set({ user: newUser, isAuthenticated: true });
          return newUser;
        } catch (error) {
          console.error('Registration error:', error);
          throw new Error(error instanceof Error ? error.message : 'Registration failed');
        }
      },
      
      loginUser: async (email, password) => {
        try {
          const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
            email,
            password,
          });
          
          if (authError) throw authError;
          if (!authData.user) throw new Error('Login failed');
          
          // Get user profile
          const { data: profileData, error: profileError } = await supabase
            .from('users')
            .select('*')
            .eq('auth_user_id', authData.user.id)
            .single();
          
          if (profileError) throw profileError;
          
          const user: UserProfile = {
            id: profileData.id,
            username: profileData.username,
            email: profileData.email,
            avatar: profileData.avatar,
            createdAt: new Date(profileData.created_at),
            level: profileData.level as UserProfile['level'],
            daysActive: profileData.days_active,
            totalSimulated: Number(profileData.total_simulated),
          };
          
          set({ user, isAuthenticated: true });
          return user;
        } catch (error) {
          console.error('Login error:', error);
          return null;
        }
      },
      
      updateUser: async (updates) => {
        const { user } = get();
        if (!user) return;
        
        try {
          const { error } = await supabase
            .from('users')
            .update({
              username: updates.username,
              avatar: updates.avatar,
              level: updates.level,
              days_active: updates.daysActive,
              total_simulated: updates.totalSimulated,
              updated_at: new Date().toISOString(),
            })
            .eq('id', user.id);
          
          if (error) throw error;
          
          set((state) => ({
            user: state.user ? { ...state.user, ...updates } : null
          }));
        } catch (error) {
          console.error('Update user error:', error);
        }
      },
      
      updatePreferences: (updates) => set((state) => ({
        preferences: { ...state.preferences, ...updates }
      })),
      
      updateProgress: (updates) => set((state) => ({
        progress: { ...state.progress, ...updates }
      })),
      
      logout: async () => {
        await supabase.auth.signOut();
        set({
          user: null,
          isAuthenticated: false,
          progress: defaultProgress
        });
      },
      
      syncWithSupabase: async () => {
        try {
          const { data: { user: authUser } } = await supabase.auth.getUser();
          
          if (authUser) {
            const { data: profileData, error } = await supabase
              .from('users')
              .select('*')
              .eq('auth_user_id', authUser.id)
              .single();
            
            if (!error && profileData) {
              const user: UserProfile = {
                id: profileData.id,
                username: profileData.username,
                email: profileData.email,
                avatar: profileData.avatar,
                createdAt: new Date(profileData.created_at),
                level: profileData.level as UserProfile['level'],
                daysActive: profileData.days_active,
                totalSimulated: Number(profileData.total_simulated),
              };
              set({ user, isAuthenticated: true });
            }
          }
        } catch (error) {
          console.error('Sync error:', error);
        }
      },
    }),
    {
      name: 'pac-zen-user-storage'
    }
  )
);