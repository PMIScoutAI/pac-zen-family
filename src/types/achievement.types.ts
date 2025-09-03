export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'primo-seme' | 'crescita' | 'fioritura' | 'radici' | 'armonia';
  requirement: AchievementRequirement;
  unlockedAt?: Date;
  points: number;
}

export interface AchievementRequirement {
  type: 'simulation_count' | 'days_active' | 'total_simulated' | 'level_reached' | 'feature_used';
  target: number;
  value?: string;
}

export interface UserAchievement {
  achievementId: string;
  unlockedAt: Date;
  progress: number;
  completed: boolean;
}