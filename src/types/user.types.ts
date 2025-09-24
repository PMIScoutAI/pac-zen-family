// User interfaces (già presenti)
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

// Simulation interfaces (AGGIUNGI QUESTE)
export interface PACSimulation {
  id: string;
  name: string;
  monthlyAmount: number;
  duration: number;
  expectedReturn: number;
  inflationRate: number;
  initialAmount: number;
  strategy: 'conservativo' | 'moderato' | 'aggressivo';
  createdAt: Date;
  userId: string;
}

export interface YearlyBreakdown {
  year: number;
  invested: number;
  value: number;
  gain: number;
  realValue: number;
}

export interface SimulationResult {
  finalValue: number;
  totalInvested: number;
  totalGain: number;
  yearlyBreakdown: YearlyBreakdown[];
}

// Family-specific interfaces (per l'export Excel)
export interface FamilyGoalData {
  childAge: number;
  targetAge: number;
  goalAmount: number;
  goalType?: string;
}

export interface ExportData {
  simulation: PACSimulation;
  result: SimulationResult;
  familyData?: FamilyGoalData;
  exportDate: string;
}
