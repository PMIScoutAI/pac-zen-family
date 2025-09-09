// types/investment.types.ts

export interface RealInvestment {
  id: string;
  userId: string;
  amount: number;
  investmentDate: Date;
  investmentTool: 'ETF' | 'Fondo' | 'Azioni' | 'Obbligazioni' | 'Crypto' | 'Altro';
  notes?: string;
  receiptPhoto?: string;
  createdAt: Date;
}

export interface InvestmentStats {
  totalInvestedThisYear: number;
  totalInvestedAllTime: number;
  averageMonthlyAmount: number;
  currentStreak: number;
  lastInvestmentDate?: Date;
  investmentsThisMonth: number;
  targetThisMonth: number;
}

export interface MonthlyInvestmentData {
  month: string;
  total: number;
  fullMonth: string;
}

export interface CumulativeInvestmentData {
  date: string;
  cumulative: number;
  amount: number;
  fullDate: string;
}

// Form data interface for new investments
export interface InvestmentFormData {
  amount: string;
  investmentDate: string;
  investmentTool: RealInvestment['investmentTool'];
  notes: string;
  receiptPhoto: string;
}

// API response types (for future use)
export interface InvestmentApiResponse {
  success: boolean;
  data?: RealInvestment;
  error?: string;
  message?: string;
}

export interface InvestmentListApiResponse {
  success: boolean;
  data?: RealInvestment[];
  error?: string;
  total?: number;
  page?: number;
  limit?: number;
}