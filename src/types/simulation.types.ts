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
  value: number; // NETTO dopo tasse
  gain: number; // NETTO dopo tasse
  realValue: number; // al netto inflazione
  // NUOVI CAMPI PER TRASPARENZA FISCALE
  valueGross?: number; // Valore LORDO prima delle tasse
  gainGross?: number; // Guadagno LORDO
  taxes?: number; // Tasse cumulative fino a questo anno
}

export interface SimulationResult {
  // VALORI PRINCIPALI (NETTI - quello che l'utente riceve davvero)
  totalInvested: number; // Capitale versato (invariato, non tassato)
  finalValue: number; // Valore finale NETTO dopo tasse
  totalGain: number; // Guadagno NETTO dopo tasse
  
  // NUOVI CAMPI PER TRASPARENZA FISCALE
  finalValueGross: number; // Valore lordo prima delle tasse
  totalGainGross: number; // Guadagno lordo
  taxAmount: number; // Tasse da pagare (26% sul guadagno)
  taxRate: number; // Aliquota fiscale (0.26)
  
  // ALTRI CAMPI ESISTENTI
  yearlyBreakdown: YearData[];
  realReturn: number;
  monthlyBreakdown: MonthData[];
  
  // CAMPI OPZIONALI ESISTENTI (per compatibilità)
  averageAnnualReturn?: number;
  inflationAdjustedValue?: number;
}

export interface MonthData {
  month: number;
  invested: number;
  value: number; // NETTO
  gain: number; // NETTO
  valueGross?: number; // LORDO (opzionale)
  taxes?: number; // Tasse cumulative
}

export interface ScenarioComparison {
  optimistic: SimulationResult;
  realistic: SimulationResult;
  pessimistic: SimulationResult;
}
