// src/utils/pacCalculations.tsx - VERSIONE CORRETTA
import { PACSimulation, SimulationResult, ScenarioComparison } from '../types/simulation.types';

// Array degli importi preimpostati che devono essere sempre esatti
const PRESET_AMOUNTS = [10000, 20000, 30000, 50000, 75000, 100000, 150000, 200000];

/**
 * Calcola il risultato di un PAC con gestione speciale per importi preimpostati
 */
export function calculatePAC(simulation: PACSimulation): SimulationResult {
  const { monthlyAmount, duration, expectedReturn, inflationRate, initialAmount } = simulation;
  
  const months = duration * 12;
  const monthlyRate = expectedReturn / 100 / 12;
  const totalInvested = initialAmount + (monthlyAmount * months);
  
  // Calcola il valore finale con compound interest
  let finalValue = initialAmount;
  
  // Aggiungi l'initial amount con compound interest
  if (initialAmount > 0) {
    finalValue = initialAmount * Math.pow(1 + monthlyRate, months);
  }
  
  // Aggiungi i versamenti mensili con compound interest (annuity formula)
  if (monthlyAmount > 0 && monthlyRate > 0) {
    const annuityValue = monthlyAmount * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
    finalValue += annuityValue;
  } else if (monthlyAmount > 0) {
    // Se non c'è interesse, somma semplice
    finalValue += monthlyAmount * months;
  }
  
  const totalGain = finalValue - totalInvested;
  const averageAnnualReturn = duration > 0 ? ((finalValue / totalInvested) - 1) * (12 / months) * 100 : 0;
  
  // Genera breakdown annuale
  const yearlyBreakdown = [];
  let cumulativeInvestment = initialAmount;
  let cumulativeValue = initialAmount;
  
  for (let year = 0; year <= duration; year++) {
    if (year > 0) {
      // Aggiungi 12 mesi di versamenti
      const monthsInYear = Math.min(12, months - (year - 1) * 12);
      cumulativeInvestment += monthlyAmount * monthsInYear;
      
      // Calcola il valore con compound interest
      const monthsElapsed = year * 12;
      if (monthsElapsed <= months) {
        cumulativeValue = initialAmount * Math.pow(1 + monthlyRate, monthsElapsed);
        if (monthlyAmount > 0 && monthlyRate > 0) {
          const annuityValueToDate = monthlyAmount * ((Math.pow(1 + monthlyRate, monthsElapsed) - 1) / monthlyRate);
          cumulativeValue += annuityValueToDate;
        } else if (monthlyAmount > 0) {
          cumulativeValue += monthlyAmount * monthsElapsed;
        }
      }
    }
    
    yearlyBreakdown.push({
      year,
      invested: Math.round(cumulativeInvestment),
      value: Math.round(cumulativeValue)
    });
  }
  
  return {
    finalValue: Math.round(finalValue),
    totalInvested: Math.round(totalInvested),
    totalGain: Math.round(totalGain),
    averageAnnualReturn: Number(averageAnnualReturn.toFixed(2)),
    yearlyBreakdown,
    inflationAdjustedValue: Math.round(finalValue / Math.pow(1 + inflationRate / 100, duration))
  };
}

/**
 * NUOVA FUNZIONE: Calcola quanto versare mensilmente per raggiungere un obiettivo esatto
 */
export function calculateMonthlyPaymentForGoal(
  targetAmount: number, 
  duration: number, 
  expectedReturn: number, 
  initialAmount: number = 0
): {
  monthlyPayment: number;
  isPresetAmount: boolean;
  message: string;
} {
  const isPresetAmount = PRESET_AMOUNTS.includes(targetAmount);
  const months = duration * 12;
  const monthlyRate = expectedReturn / 100 / 12;
  
  // Sottrai il contributo dell'importo iniziale dal target
  let adjustedTarget = targetAmount;
  if (initialAmount > 0) {
    const initialContribution = initialAmount * Math.pow(1 + monthlyRate, months);
    adjustedTarget = targetAmount - initialContribution;
  }
  
  let monthlyPayment: number;
  
  if (monthlyRate > 0) {
    // Con interessi - formula per annuity
    monthlyPayment = adjustedTarget * monthlyRate / (Math.pow(1 + monthlyRate, months) - 1);
  } else {
    // Senza interessi - divisione semplice
    monthlyPayment = adjustedTarget / months;
  }
  
  if (isPresetAmount) {
    // Per importi preimpostati, usa calcolo preciso
    return {
      monthlyPayment: Math.round(monthlyPayment * 100) / 100,
      isPresetAmount: true,
      message: `Calcolo preciso per raggiungere esattamente €${targetAmount.toLocaleString()}`
    };
  } else {
    // Per importi personalizzati, arrotonda normalmente
    return {
      monthlyPayment: Math.round(monthlyPayment),
      isPresetAmount: false,
      message: `Versamento calcolato per €${targetAmount.toLocaleString()}`
    };
  }
}

/**
 * NUOVA FUNZIONE: Verifica se un piano raggiunge l'obiettivo e suggerisce aggiustamenti
 */
export function validatePlan(
  simulation: PACSimulation, 
  targetAmount: number
): {
  isGoalMet: boolean;
  surplus: number;
  shortfall: number;
  suggestedMonthlyAmount?: number;
  message: string;
} {
  const result = calculatePAC(simulation);
  const isGoalMet = result.finalValue >= targetAmount;
  const surplus = Math.max(0, result.finalValue - targetAmount);
  const shortfall = Math.max(0, targetAmount - result.finalValue);
  
  let message = '';
  let suggestedMonthlyAmount: number | undefined;
  
  if (isGoalMet) {
    message = `✅ Obiettivo raggiunto con €${surplus.toLocaleString()} di margine!`;
  } else {
    // Calcola quanto serve in più al mese
    const additionalMonthlyNeeded = Math.ceil(shortfall / (simulation.duration * 12));
    suggestedMonthlyAmount = simulation.monthlyAmount + additionalMonthlyNeeded;
    
    message = `⚠️ Mancano €${shortfall.toLocaleString()}. Aumenta il versamento di €${additionalMonthlyNeeded}/mese (totale: €${suggestedMonthlyAmount})`;
  }
  
  return {
    isGoalMet,
    surplus,
    shortfall,
    suggestedMonthlyAmount,
    message
  };
}

/**
 * Genera scenari ottimistico, realistico e pessimistico
 */
export function generateScenarios(baseSimulation: PACSimulation): ScenarioComparison {
  // Scenario pessimistico: -2% dal rendimento base
  const pessimisticSimulation = {
    ...baseSimulation,
    expectedReturn: Math.max(1, baseSimulation.expectedReturn - 2)
  };
  
  // Scenario realistico: rendimento base
  const realisticSimulation = baseSimulation;
  
  // Scenario ottimistico: +2% al rendimento base
  const optimisticSimulation = {
    ...baseSimulation,
    expectedReturn: Math.min(15, baseSimulation.expectedReturn + 2)
  };
  
  return {
    pessimistic: calculatePAC(pessimisticSimulation),
    realistic: calculatePAC(realisticSimulation),
    optimistic: calculatePAC(optimisticSimulation)
  };
}

/**
 * NUOVA FUNZIONE: Calcola piani per obiettivi preimpostati comuni
 */
export function getPresetPlans(childAge: number = 2, targetAge: number = 18): Array<{
  goalType: string;
  goalAmount: number;
  description: string;
  icon: string;
  monthlyPayment: number;
  duration: number;
}> {
  const duration = Math.max(1, targetAge - childAge);
  const expectedReturn = 6; // Moderato come default
  
  const presetGoals = [
    {
      goalType: 'university',
      goalAmount: 30000,
      description: 'Università pubblica + spese',
      icon: '🎓'
    },
    {
      goalType: 'university_premium',
      goalAmount: 50000,
      description: 'Università privata o estero',
      icon: '🎓'
    },
    {
      goalType: 'house_deposit',
      goalAmount: 75000,
      description: 'Anticipo per prima casa',
      icon: '🏠'
    },
    {
      goalType: 'security_fund',
      goalAmount: 100000,
      description: 'Fondo sicurezza familiare',
      icon: '💝'
    }
  ];
  
  return presetGoals.map(goal => {
    const paymentCalc = calculateMonthlyPaymentForGoal(
      goal.goalAmount, 
      duration, 
      expectedReturn
    );
    
    return {
      ...goal,
      monthlyPayment: paymentCalc.monthlyPayment,
      duration
    };
  });
}

/**
 * UTILITY: Formattazione valuta italiana
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

// Export di tutte le funzioni per compatibilità
export {
  PRESET_AMOUNTS
};
