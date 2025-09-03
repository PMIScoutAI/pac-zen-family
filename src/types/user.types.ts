export interface UserProfile {
  id: string;
  username: string;
  email: string;
  avatar: string;
  createdAt: Date;
  level: 'novizio' | 'praticante' | 'equilibrato' | 'maestro';
  daysActive: number;
  totalSimulated: number;
}

export interface UserPreferences {
  theme: 'light' | 'dark';
  defaultStrategy: 'conservativo' | 'moderato' | 'aggressivo' | 'custom';
  notifications: boolean;
  currency: 'EUR' | 'USD';
}

export interface UserProgress {
  currentLevel: number;
  experiencePoints: number;
  nextLevelThreshold: number;
  unlockedFeatures: string[];
}