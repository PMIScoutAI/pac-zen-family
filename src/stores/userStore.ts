import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserProfile, UserPreferences, UserProgress } from '../types/user.types';
import { useAchievementStore } from './achievementStore';

interface UserState {
  user: UserProfile | null;
  preferences: UserPreferences;
  progress: UserProgress;
  isAuthenticated: boolean;
  registeredUsers: UserProfile[];
  
  // Actions
  setUser: (user: UserProfile) => void;
  registerUser: (userData: Omit<UserProfile, 'id' | 'createdAt' | 'level' | 'daysActive' | 'totalSimulated'>) => Promise<UserProfile>;
  loginUser: (email: string, password: string) => Promise<UserProfile | null>;
  updateUser: (updates: Partial<UserProfile>) => void;
  updatePreferences: (preferences: Partial<UserPreferences>) => void;
  updateProgress: (progress: Partial<UserProgress>) => void;
  logout: () => void;
  userExists: (email: string) => boolean;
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
      registeredUsers: [],
      
      setUser: (user) => set({ user, isAuthenticated: true }),
      
      registerUser: async (userData) => {
        const { registeredUsers } = get();
        
        // Verifica se l'utente esiste già
        if (registeredUsers.some(u => u.email === userData.email)) {
          throw new Error('Un account con questa email esiste già');
        }
        
        // Crea nuovo utente
        const newUser: UserProfile = {
          id: crypto.randomUUID(),
          ...userData,
          createdAt: new Date(),
          level: 'novizio',
          daysActive: 1,
          totalSimulated: 0
        };
        
        // Salva utente e effettua login automatico
        set(state => ({
          registeredUsers: [...state.registeredUsers, newUser],
          user: newUser,
          isAuthenticated: true
        }));
        
        // Initialize achievement stats for new user
        setTimeout(() => {
          useAchievementStore.getState().initializeUserStats(newUser.id);
        }, 100);
        
        return newUser;
      },
      
      loginUser: async (email, password) => {
        const { registeredUsers } = get();
        
        // Simula delay di autenticazione
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Trova utente (in produzione verificheresti la password)
        const user = registeredUsers.find(u => u.email === email);
        
        if (user) {
          set({ user, isAuthenticated: true });
          
          // Initialize/update achievement stats
          setTimeout(() => {
            const achievementStore = useAchievementStore.getState();
            achievementStore.initializeUserStats(user.id);
            achievementStore.checkAndUpdateAchievements(user.id, { type: 'login' });
          }, 100);
          
          return user;
        }
        
        return null;
      },
      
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
      }),
      
      userExists: (email) => {
        const { registeredUsers } = get();
        return registeredUsers.some(u => u.email === email);
      }
    }),
    {
      name: 'pac-zen-user-storage'
    }
  )
);