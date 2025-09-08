import { PACSimulation, SimulationResult, YearData, MonthData, ScenarioComparison } from '../types/simulation.types';

export const calculatePAC = (params: PACSimulation): SimulationResult => {
  const monthlyRate = params.expectedReturn / 100 / 12;
  const totalMonths = params.duration * 12;
  const monthlyInflation = params.inflationRate / 100 / 12;

  let currentValue = params.initialAmount;
  const monthlyBreakdown: MonthData[] = [];
  const yearlyBreakdown: YearData[] = [];
  
  // Calcolo mese per mese
  for (let month = 1; month <= totalMonths; month++) {
    // Crescita del valore esistente
    currentValue = currentValue * (1 + monthlyRate);
    // Aggiunta del versamento mensile
    currentValue += params.monthlyAmount;
    
    const totalInvested = params.initialAmount + (params.monthlyAmount * month);
    const gain = currentValue - totalInvested;
    
    monthlyBreakdown.push({
      month,
      invested: totalInvested,
      value: currentValue,
      gain
    });
    
    // Aggregazione annuale
    if (month % 12 === 0) {
      const year = month / 12;
      const realValue = currentValue / Math.pow(1 + params.inflationRate / 100, year);
      
      yearlyBreakdown.push({
        year,
        invested: totalInvested,
        value: currentValue,
        gain,
        realValue
      });
    }
  }

  const totalInvested = params.initialAmount + (params.monthlyAmount * totalMonths);
  const totalGain = currentValue - totalInvested;
  const realReturn = (currentValue / Math.pow(1 + params.inflationRate / 100, params.duration) - totalInvested) / totalInvested * 100;

  return {
    totalInvested,
    finalValue: currentValue,
    totalGain,
    yearlyBreakdown,
    realReturn,
    monthlyBreakdown
  };
};

export const generateScenarios = (baseParams: PACSimulation): ScenarioComparison => {
  const optimisticParams = { ...baseParams, expectedReturn: baseParams.expectedReturn + 2 };
  const pessimisticParams = { ...baseParams, expectedReturn: Math.max(baseParams.expectedReturn - 2, 1) };

  return {
    optimistic: calculatePAC(optimisticParams),
    realistic: calculatePAC(baseParams),
    pessimistic: calculatePAC(pessimisticParams)
  };
};

export const getStrategyDefaults = (strategy: string) => {
  switch (strategy) {
    case 'conservativo':
      return { expectedReturn: 4, inflationRate: 2 };
    case 'moderato':
      return { expectedReturn: 6, inflationRate: 2 };
    case 'aggressivo':
      return { expectedReturn: 9, inflationRate: 2.5 };
    default:
      return { expectedReturn: 6, inflationRate: 2 };
  }
};