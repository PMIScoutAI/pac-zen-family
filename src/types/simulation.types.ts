export interface PACSimulation {
  id: string;
  name: string;
  monthlyAmount: number;
  duration: number; // anni
  expectedReturn: number; // percentuale annua
  inflationRate: number;
  initialAmount: number;
  strategy: 'conservativo' | 'moderato' | 'aggressivo' | 'custom';
  createdAt: Date;
  userId: string;
}

export interface YearData {
  year: number;
  invested: number;
  value: number;
  gain: number;
  realValue: number; // al netto inflazione
}

export interface SimulationResult {
  totalInvested: number;
  finalValue: number;
  totalGain: number;
  yearlyBreakdown: YearData[];
  realReturn: number;
  monthlyBreakdown: MonthData[];
}

export interface MonthData {
  month: number;
  invested: number;
  value: number;
  gain: number;
}

export interface ScenarioComparison {
  optimistic: SimulationResult;
  realistic: SimulationResult;
  pessimistic: SimulationResult;
}