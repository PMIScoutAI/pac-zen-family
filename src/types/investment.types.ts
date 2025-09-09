export interface RealInvestment {
  id: string;
  userId: string;
  simulationId?: string;
  amount: number;
  investmentDate: Date;
  investmentTool: 'ETF' | 'Fondo' | 'Azioni' | 'Obbligazioni' | 'Crypto' | 'Altro';
  notes?: string;
  receiptPhoto?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface InvestmentGoal {
  id: string;
  userId: string;
  simulationId: string;
  targetMonthlyAmount: number;
  startDate: Date;
  targetDate: Date;
  isActive: boolean;
  createdAt: Date;
}

export interface InvestmentStats {
  totalInvestedThisYear: number;
  totalInvestedAllTime: number;
  averageMonthlyAmount: number;
  currentStreak: number;
  lastInvestmentDate?: Date;
  nextReminderDate?: Date;
  investmentsThisMonth: number;
  targetThisMonth: number;
}

export interface InvestmentInsight {
  type: 'success' | 'warning' | 'info';
  title: string;
  description: string;
  value?: string;
}

export interface InvestmentFormData {
  amount: string;
  investmentDate: string;
  investmentTool: RealInvestment['investmentTool'];
  notes: string;
  receiptPhoto: string;
}