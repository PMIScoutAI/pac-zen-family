import { Achievement, UserAchievement, AchievementRequirement } from '../types/achievement.types';
import { UserProfile } from '../types/user.types';

export const achievements: Achievement[] = [
  {
    id: 'primo-seme',
    title: 'Primo Seme',
    description: 'Hai piantato il primo investimento virtuale',
    icon: '🌱',
    category: 'primo-seme',
    requirement: { type: 'simulation_count', target: 1 },
    points: 100
  },
  {
    id: 'crescita-costante',
    title: 'Crescita Costante',
    description: '7 giorni di pratica continua',
    icon: '🌿',
    category: 'crescita',
    requirement: { type: 'days_active', target: 7 },
    points: 200
  },
  {
    id: 'fioritura',
    title: 'Fioritura',
    description: 'Raggiungi l\'equilibrio con 10 simulazioni',
    icon: '🌸',
    category: 'fioritura',
    requirement: { type: 'simulation_count', target: 10 },
    points: 300
  },
  {
    id: 'radici-profonde',
    title: 'Radici Profonde',
    description: 'Simulato oltre €100,000 in crescita',
    icon: '🌳',
    category: 'radici',
    requirement: { type: 'total_simulated', target: 100000 },
    points: 500
  },
  {
    id: 'armonia-perfetta',
    title: 'Armonia Perfetta',
    description: 'Raggiungi il livello Maestro',
    icon: '☯️',
    category: 'armonia',
    requirement: { type: 'level_reached', target: 4 },
    points: 1000
  }
];

export const checkAchievements = (userProfile: UserProfile, userAchievements: UserAchievement[], simulationCount: number): UserAchievement[] => {
  const newAchievements: UserAchievement[] = [];
  
  achievements.forEach(achievement => {
    const existingAchievement = userAchievements.find(ua => ua.achievementId === achievement.id);
    
    if (!existingAchievement || !existingAchievement.completed) {
      let progress = 0;
      let completed = false;
      
      switch (achievement.requirement.type) {
        case 'simulation_count':
          progress = simulationCount;
          completed = simulationCount >= achievement.requirement.target;
          break;
        case 'days_active':
          progress = userProfile.daysActive;
          completed = userProfile.daysActive >= achievement.requirement.target;
          break;
        case 'total_simulated':
          progress = userProfile.totalSimulated;
          completed = userProfile.totalSimulated >= achievement.requirement.target;
          break;
        case 'level_reached':
          const levelMap = { novizio: 1, praticante: 2, equilibrato: 3, maestro: 4 };
          progress = levelMap[userProfile.level];
          completed = progress >= achievement.requirement.target;
          break;
      }
      
      if (completed && (!existingAchievement || !existingAchievement.completed)) {
        newAchievements.push({
          achievementId: achievement.id,
          unlockedAt: new Date(),
          progress,
          completed: true
        });
      } else if (!existingAchievement) {
        newAchievements.push({
          achievementId: achievement.id,
          unlockedAt: new Date(),
          progress,
          completed: false
        });
      }
    }
  });
  
  return newAchievements;
};

export const calculateLevel = (experiencePoints: number): { level: UserProfile['level'], nextThreshold: number } => {
  if (experiencePoints < 500) return { level: 'novizio', nextThreshold: 500 };
  if (experiencePoints < 1500) return { level: 'praticante', nextThreshold: 1500 };
  if (experiencePoints < 3000) return { level: 'equilibrato', nextThreshold: 3000 };
  return { level: 'maestro', nextThreshold: 5000 };
};