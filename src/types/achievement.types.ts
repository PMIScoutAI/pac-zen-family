export interface Achievement {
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
  sortOrder: number;
  isActive: boolean;
  progressTarget: number;
}

export interface UserAchievement {
  id: string;
  userId: string;
  achievementId: string;
  progressCurrent: number;
  progressTarget: number;
  completedAt?: Date;
  unlockedAt: Date;
  createdAt: Date;
}

export interface UserStats {
  userId: string;
  totalZenPoints: number;
  currentLevel: number;
  levelProgress: number;
  currentStreakDays: number;
  longestStreakDays: number;
  totalSimulations: number;
  totalRealInvestments: number;
  lastActivityDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ZenLevel {
  level: number;
  name: string;
  description: string;
  minPoints: number;
  maxPoints: number;
  color: string;
  icon: string;
}

export interface AchievementNotification {
  id: string;
  achievement: Achievement;
  completedAt: Date;
  isNew: boolean;
}