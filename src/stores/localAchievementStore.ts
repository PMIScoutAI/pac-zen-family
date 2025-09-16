// AGGIORNATO: Supporto categorie family + backward compatibility
export interface LocalAchievement {
  id: string;
  code: string;
  name: string;
  description: string;
  category: 'knowledge' | 'consistency' | 'exploration' | 'real_investment' | 'secret' | 'family_planning' | 'parenting_consistency' | 'goal_exploration' | 'family_investment' | 'milestone_celebration';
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

// AGGIORNATO: Stats estese per family tracking
export interface UserStats {
  totalZenPoints: number;
  currentLevel: number;
  levelProgress: number;
  currentStreakDays: number;
  longestStreakDays: number;
  totalSimulations: number;
  totalRealInvestments: number;
  lastActivityDate: Date;
  
  // NUOVO: Family-specific stats
  plansCreated: number;
  goalsExplored: string[]; // ['university', 'house', 'general']
  strategiesTried: string[]; // ['conservativo', 'moderato', 'aggressivo']
  exportsGenerated: number;
  scenariosCompared: number;
}

// AGGIORNATO: Context esteso per eventi family
interface AchievementContext {
  type: 'simulation_created' | 'real_investment' | 'login' | 'export' | 'strategy_used' | 'long_term_vision' | 'night_owl' | 'weekend_warrior' | 
        'family_goal_created' | 'scenario_comparison' | 'daily_login' | 'investment_milestone' | 'age_range_planning';
  data?: {
    amount?: number;
    duration?: number;
    strategy?: string;
    exportType?: string;
    time?: Date;
    // NUOVO: Family-specific data
    goalType?: string;
    goalAmount?: number;
    childAge?: number;
    targetAge?: number;
    initialAmount?: number;
    monthlyAmount?: number;
  };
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

interface AchievementNotification {
  id: string;
  achievement: LocalAchievement;
  completedAt: Date;
  isNew: boolean;
}

// NUOVO: Livelli Temporali (sostituiscono zenLevels)
interface ZenLevel {
  level: number;
  name: string;
  icon: string;
  color: string;
  minPoints: number;
  maxPoints: number;
  description: string;
}

const TIME_LEVELS: ZenLevel[] = [
  {
    level: 1,
    name: 'Guardiano del Presente',
    icon: '🌅',
    color: 'from-amber-500 to-orange-600',
    minPoints: 0,
    maxPoints: 499,
    description: 'Inizi il tuo viaggio nella pianificazione'
  },
  {
    level: 2,
    name: 'Custode del Domani',
    icon: '🌤️',
    color: 'from-blue-500 to-indigo-600',
    minPoints: 500,
    maxPoints: 1499,
    description: 'Costruisci con disciplina il futuro'
  },
  {
    level: 3,
    name: 'Architetto del Futuro',
    icon: '🎯',
    color: 'from-emerald-500 to-teal-600',
    minPoints: 1500,
    maxPoints: 3499,
    description: 'Pianifichi con strategia e precisione'
  },
  {
    level: 4,
    name: 'Maestro del Tempo',
    icon: '🌟',
    color: 'from-purple-500 to-pink-600',
    minPoints: 3500,
    maxPoints: 7499,
    description: 'Padroneggi l\'arte della pazienza'
  },
  {
    level: 5,
    name: 'Leggenda Eterna',
    icon: '⭐',
    color: 'from-yellow-500 to-amber-600',
    minPoints: 7500,
    maxPoints: Infinity,
    description: 'Il tuo impegno è esemplare'
  }
];

// NUOVO: Achievement Family-Themed (si aggiungono a quelli esistenti)
const FAMILY_ACHIEVEMENTS: LocalAchievement[] = [
  // FAMILY PLANNING
  {
    id: 'family_first_plan',
    code: 'first_family_plan',
    name: 'Primo Passo nel Tempo',
    description: 'Crea il tuo primo piano di accumulo familiare',
    category: 'family_planning',
    icon: '👶',
    points: 100,
    badgeColor: 'emerald',
    unlockLevel: 1,
    isHidden: false,
    progressTarget: 1,
    progressCurrent: 0,
    unlockedAt: new Date()
  },
  {
    id: 'family_university_planner',
    code: 'university_planner',
    name: 'Visionario Universitario',
    description: 'Pianifica per l\'obiettivo università',
    category: 'family_planning',
    icon: '🎓',
    points: 150,
    badgeColor: 'blue',
    unlockLevel: 1,
    isHidden: false,
    progressTarget: 1,
    progressCurrent: 0,
    unlockedAt: new Date()
  },
  {
    id: 'family_house_dreamer',
    code: 'house_dreamer',
    name: 'Costruttore di Sogni',
    description: 'Crea un piano casa con obiettivo oltre €50.000',
    category: 'family_planning',
    icon: '🏠',
    points: 200,
    badgeColor: 'green',
    unlockLevel: 1,
    isHidden: false,
    progressTarget: 1,
    progressCurrent: 0,
    unlockedAt: new Date()
  },
  {
    id: 'family_scenario_analyst',
    code: 'scenario_analyst',
    name: 'Analista Preparato',
    description: 'Confronta scenari pessimistici e ottimistici',
    category: 'family_planning',
    icon: '📊',
    points: 150,
    badgeColor: 'emerald',
    unlockLevel: 2,
    isHidden: false,
    progressTarget: 3,
    progressCurrent: 0,
    unlockedAt: new Date()
  },

  // PARENTING CONSISTENCY
  {
    id: 'family_daily_discipline',
    code: 'daily_discipline',
    name: 'Disciplina Quotidiana',
    description: 'Accedi all\'app per 7 giorni consecutivi',
    category: 'parenting_consistency',
    icon: '⏰',
    points: 200,
    badgeColor: 'blue',
    unlockLevel: 1,
    isHidden: false,
    progressTarget: 7,
    progressCurrent: 0,
    unlockedAt: new Date()
  },
  {
    id: 'family_planning_consistency',
    code: 'planning_consistency',
    name: 'Costanza nella Pianificazione',
    description: 'Salva 5 piani nell\'arco di una settimana',
    category: 'parenting_consistency',
    icon: '🌱',
    points: 250,
    badgeColor: 'emerald',
    unlockLevel: 2,
    isHidden: false,
    progressTarget: 5,
    progressCurrent: 0,
    unlockedAt: new Date()
  },
  {
    id: 'family_simulation_master',
    code: 'simulation_master',
    name: 'Padrone delle Simulazioni',
    description: 'Completa 10 simulazioni diverse',
    category: 'parenting_consistency',
    icon: '💪',
    points: 300,
    badgeColor: 'blue',
    unlockLevel: 2,
    isHidden: false,
    progressTarget: 10,
    progressCurrent: 0,
    unlockedAt: new Date()
  },

  // GOAL EXPLORATION
  {
    id: 'family_goal_explorer',
    code: 'goal_explorer',
    name: 'Esploratore di Obiettivi',
    description: 'Prova tutti e 3 i template di goal',
    category: 'goal_exploration',
    icon: '🚀',
    points: 200,
    badgeColor: 'amber',
    unlockLevel: 1,
    isHidden: false,
    progressTarget: 3,
    progressCurrent: 0,
    unlockedAt: new Date()
  },
  {
    id: 'family_strategy_experimenter',
    code: 'strategy_experimenter',
    name: 'Sperimentatore Strategico',
    description: 'Testa tutte e 3 le strategie di investimento',
    category: 'goal_exploration',
    icon: '🔬',
    points: 200,
    badgeColor: 'amber',
    unlockLevel: 2,
    isHidden: false,
    progressTarget: 3,
    progressCurrent: 0,
    unlockedAt: new Date()
  },
  {
    id: 'family_pdf_professional',
    code: 'pdf_professional',
    name: 'Documentalista Esperto',
    description: 'Esporta 3 piani in formato PDF',
    category: 'goal_exploration',
    icon: '📋',
    points: 150,
    badgeColor: 'amber',
    unlockLevel: 2,
    isHidden: false,
    progressTarget: 3,
    progressCurrent: 0,
    unlockedAt: new Date()
  },

  // FAMILY INVESTMENT
  {
    id: 'family_first_investor',
    code: 'first_investor',
    name: 'Primo Investitore',
    description: 'Imposta un capitale iniziale superiore a €1.000',
    category: 'family_investment',
    icon: '💎',
    points: 200,
    badgeColor: 'purple',
    unlockLevel: 1,
    isHidden: false,
    progressTarget: 1,
    progressCurrent: 0,
    unlockedAt: new Date()
  },
  {
    id: 'family_ambitious_goal',
    code: 'ambitious_goal',
    name: 'Ambizione Elevata',
    description: 'Crea un piano con obiettivo oltre €100.000',
    category: 'family_investment',
    icon: '🎪',
    points: 300,
    badgeColor: 'purple',
    unlockLevel: 2,
    isHidden: false,
    progressTarget: 1,
    progressCurrent: 0,
    unlockedAt: new Date()
  },
  {
    id: 'family_power_contributor',
    code: 'power_contributor',
    name: 'Versamento di Forza',
    description: 'Imposta un versamento mensile oltre €500',
    category: 'family_investment',
    icon: '⚡',
    points: 250,
    badgeColor: 'yellow',
    unlockLevel: 2,
    isHidden: false,
    progressTarget: 1,
    progressCurrent: 0,
    unlockedAt: new Date()
  },
  {
    id: 'family_long_term_vision',
    code: 'long_term_vision_family',
    name: 'Visione a Lungo Termine',
    description: 'Pianifica un accumulo oltre i 20 anni',
    category: 'family_investment',
    icon: '🏆',
    points: 400,
    badgeColor: 'purple',
    unlockLevel: 3,
    isHidden: false,
    progressTarget: 1,
    progressCurrent: 0,
    unlockedAt: new Date()
  },

  // MILESTONE CELEBRATION
  {
    id: 'family_time_master',
    code: 'time_master_achieved',
    name: 'Maestro Riconosciuto',
    description: 'Raggiungi il livello "Maestro del Tempo"',
    category: 'milestone_celebration',
    icon: '👑',
    points: 1000,
    badgeColor: 'gold',
    unlockLevel: 4,
    isHidden: true,
    progressTarget: 1,
    progressCurrent: 0,
    unlockedAt: new Date()
  },
  {
    id: 'family_zen_dedication',
    code: 'zen_dedication',
    name: 'Dedizione Zen',
    description: 'Accumula 5.000 punti totali',
    category: 'milestone_celebration',
    icon: '🧘',
    points: 500,
    badgeColor: 'pink',
    unlockLevel: 4,
    isHidden: true,
    progressTarget: 1,
    progressCurrent: 0,
    unlockedAt: new Date()
  }
];

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { achievements, zenLevels } from '../data/achievements';

// AGGIORNATO: Default stats con family tracking
const defaultUserStats: UserStats = {
  totalZenPoints: 0,
  currentLevel: 1,
  levelProgress: 0,
  currentStreakDays: 0,
  longestStreakDays: 0,
  totalSimulations: 0,
  totalRealInvestments: 0,
  lastActivityDate: new Date(),
  
  // NUOVO: Family stats
  plansCreated: 0,
  goalsExplored: [],
  strategiesTried: [],
  exportsGenerated: 0,
  scenariosCompared: 0,
};

export const useLocalAchievementStore = create<LocalAchievementState>()(
  persist(
    (set, get) => ({
      // AGGIORNATO: Merge achievement esistenti + nuovi family
      achievements: [
        ...achievements.map(a => ({
          ...a,
          progressCurrent: 0,
          unlockedAt: new Date(),
        })),
        ...FAMILY_ACHIEVEMENTS
      ],
      userStats: defaultUserStats,
      notifications: [],
      
      // AGGIORNATO: Check achievements esteso per eventi family
      checkAchievements: (context) => {
        const { achievements: userAchievements, userStats } = get();
        const newlyCompleted: LocalAchievement[] = [];
        
        console.log('🔍 Checking achievements for context:', context);
        console.log('📊 Current user stats:', userStats);
        
        userAchievements.forEach(achievement => {
          if (achievement.completedAt) return; // Already completed
          
          let shouldComplete = false;
          let newProgress = achievement.progressCurrent;
          
          // EXISTING ACHIEVEMENT LOGIC (manteniamo tutto)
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

            // NUOVO: FAMILY ACHIEVEMENT LOGIC
            case 'first_family_plan':
              if (context.type === 'family_goal_created') {
                console.log('🎯 Checking first_family_plan achievement');
                newProgress = 1;
                shouldComplete = true;
              }
              break;

            case 'university_planner':
              if (context.type === 'family_goal_created' && context.data?.goalType === 'university') {
                console.log('🎯 Checking university_planner achievement');
                newProgress = 1;
                shouldComplete = true;
              }
              break;

            case 'house_dreamer':
              if (context.type === 'family_goal_created' && 
                  context.data?.goalType === 'house' && 
                  context.data?.goalAmount && context.data.goalAmount >= 50000) {
                console.log('🎯 Checking house_dreamer achievement');
                newProgress = 1;
                shouldComplete = true;
              }
              break;

            case 'scenario_analyst':
              if (context.type === 'scenario_comparison') {
                console.log('🎯 Checking scenario_analyst achievement');
                newProgress = Math.min(newProgress + 1, 3);
                shouldComplete = newProgress >= 3;
              }
              break;

            case 'daily_discipline':
              if (context.type === 'daily_login') {
                console.log('🎯 Checking daily_discipline achievement');
                newProgress = Math.min(newProgress + 1, 7);
                shouldComplete = newProgress >= 7;
              }
              break;

            case 'planning_consistency':
              if (context.type === 'family_goal_created') {
                console.log('🎯 Checking planning_consistency achievement');
                newProgress = Math.min(newProgress + 1, 5);
                shouldComplete = newProgress >= 5;
              }
              break;

            case 'simulation_master':
              if (context.type === 'simulation_created') {
                console.log('🎯 Checking simulation_master achievement');
                newProgress = Math.min(newProgress + 1, 10);
                shouldComplete = newProgress >= 10;
              }
              break;

            case 'goal_explorer':
              if (context.type === 'family_goal_created' && context.data?.goalType) {
                console.log('🎯 Checking goal_explorer achievement');
                const uniqueGoals = [...new Set([...userStats.goalsExplored, context.data.goalType])];
                newProgress = uniqueGoals.length;
                shouldComplete = newProgress >= 3;
              }
              break;

            case 'strategy_experimenter':
              if (context.type === 'strategy_used' && context.data?.strategy) {
                console.log('🎯 Checking strategy_experimenter achievement');
                const uniqueStrategies = [...new Set([...userStats.strategiesTried, context.data.strategy])];
                newProgress = uniqueStrategies.length;
                shouldComplete = newProgress >= 3;
              }
              break;

            case 'pdf_professional':
              if (context.type === 'export' && context.data?.exportType === 'pdf') {
                console.log('🎯 Checking pdf_professional achievement');
                newProgress = Math.min(newProgress + 1, 3);
                shouldComplete = newProgress >= 3;
              }
              break;

            case 'first_investor':
              if (context.type === 'investment_milestone' && 
                  context.data?.initialAmount && context.data.initialAmount >= 1000) {
                console.log('🎯 Checking first_investor achievement');
                newProgress = 1;
                shouldComplete = true;
              }
              break;

            case 'ambitious_goal':
              if (context.type === 'investment_milestone' && 
                  context.data?.goalAmount && context.data.goalAmount >= 100000) {
                console.log('🎯 Checking ambitious_goal achievement');
                newProgress = 1;
                shouldComplete = true;
              }
              break;

            case 'power_contributor':
              if (context.type === 'investment_milestone' && 
                  context.data?.monthlyAmount && context.data.monthlyAmount >= 500) {
                console.log('🎯 Checking power_contributor achievement');
                newProgress = 1;
                shouldComplete = true;
              }
              break;

            case 'long_term_vision_family':
              if (context.type === 'family_goal_created' && 
                  context.data?.duration && context.data.duration >= 20) {
                console.log('🎯 Checking long_term_vision_family achievement');
                newProgress = 1;
                shouldComplete = true;
              }
              break;

            case 'time_master_achieved':
              if (userStats.totalZenPoints >= 3500) { // Maestro del Tempo level
                console.log('🎯 Checking time_master_achieved achievement');
                newProgress = 1;
                shouldComplete = true;
              }
              break;

            case 'zen_dedication':
              if (userStats.totalZenPoints >= 5000) {
                console.log('🎯 Checking zen_dedication achievement');
                newProgress = 1;
                shouldComplete = true;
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
      
      // AGGIORNATO: Usa TIME_LEVELS invece di zenLevels
      getCurrentLevel: () => {
        const { userStats } = get();
        return TIME_LEVELS.reverse().find(level => 
          userStats.totalZenPoints >= level.minPoints
        ) || TIME_LEVELS[0];
      },
      
      getNextLevelProgress: () => {
        const { userStats } = get();
        const currentLevel = get().getCurrentLevel();
        const nextLevel = TIME_LEVELS.find(level => level.level === currentLevel.level + 1);
        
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
      version: 2, // IMPORTANTE: Version bump per migration
    }
  )
);
