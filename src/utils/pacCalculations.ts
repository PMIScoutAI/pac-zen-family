// src/utils/pacCalculations.ts - VERSIONE CON TASSAZIONE
import { PACSimulation, SimulationResult, ScenarioComparison } from '../types/simulation.types';

// Costanti fiscali
const CAPITAL_GAINS_TAX_RATE = 0.26; // 26% tassazione italiana su capital gain

// Array degli importi preimpostati che devono essere sempre esatti
const PRESET_AMOUNTS = [10000, 20000, 30000, 50000, 75000, 100000, 150000, 200000];

/**
 * Calcola il risultato di un PAC con tassazione italiana (26% sul capital gain)
 * IMPORTANTE: Tutti i valori restituiti sono NETTI (dopo tasse)
 */
export function calculatePAC(simulation: PACSimulation): SimulationResult {
  const { monthlyAmount, duration, expectedReturn, inflationRate, initialAmount } = simulation;
  
  const months = duration * 12;
  const monthlyRate = expectedReturn / 100 / 12;
  const totalInvested = initialAmount + (monthlyAmount * months);
  
  // STEP 1: Calcola il valore finale LORDO (prima delle tasse)
  let finalValueGross = initialAmount;
  
  // Aggiungi l'initial amount con compound interest
  if (initialAmount > 0) {
    finalValueGross = initialAmount * Math.pow(1 + monthlyRate, months);
  }
  
  // Aggiungi i versamenti mensili con compound interest (annuity formula)
  if (monthlyAmount > 0 && monthlyRate > 0) {
    const annuityValue = monthlyAmount * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
    finalValueGross += annuityValue;
  } else if (monthlyAmount > 0) {
    // Se non c'è interesse, somma semplice
    finalValueGross += monthlyAmount * months;
  }
  
  // STEP 2: Calcola guadagno LORDO e tasse
  const totalGainGross = finalValueGross - totalInvested;
  const taxAmount = Math.max(0, totalGainGross * CAPITAL_GAINS_TAX_RATE); // Tasse solo se c'è guadagno
  
  // STEP 3: Calcola valori NETTI (dopo tasse)
  const finalValue = finalValueGross - taxAmount;
  const totalGain = totalGainGross - taxAmount;
  
  const averageAnnualReturn = duration > 0 ? ((finalValue / totalInvested) - 1) * (12 / months) * 100 : 0;
  
  // STEP 4: Genera breakdown annuale NETTO
  const yearlyBreakdown = [];
  let cumulativeInvestment = initialAmount;
  let cumulativeValueGross = initialAmount;
  
  for (let year = 0; year <= duration; year++) {
    if (year > 0) {
      // Aggiungi 12 mesi di versamenti
      const monthsInYear = Math.min(12, months - (year - 1) * 12);
      cumulativeInvestment += monthlyAmount * monthsInYear;
      
      // Calcola il valore LORDO con compound interest
      const monthsElapsed = year * 12;
      if (monthsElapsed <= months) {
        cumulativeValueGross = initialAmount * Math.pow(1 + monthlyRate, monthsElapsed);
        if (monthlyAmount > 0 && monthlyRate > 0) {
          const annuityValueToDate = monthlyAmount * ((Math.pow(1 + monthlyRate, monthsElapsed) - 1) / monthlyRate);
          cumulativeValueGross += annuityValueToDate;
        } else if (monthlyAmount > 0) {
          cumulativeValueGross += monthlyAmount * monthsElapsed;
        }
      }
    }
    
    // Calcola tasse cumulative per questo anno
    const gainGrossThisYear = cumulativeValueGross - cumulativeInvestment;
    const taxesThisYear = Math.max(0, gainGrossThisYear * CAPITAL_GAINS_TAX_RATE);
    const cumulativeValueNet = cumulativeValueGross - taxesThisYear;
    const gainNetThisYear = gainGrossThisYear - taxesThisYear;
    
    yearlyBreakdown.push({
      year,
      invested: Math.round(cumulativeInvestment),
      value: Math.round(cumulativeValueNet), // NETTO
      gain: Math.round(gainNetThisYear), // NETTO
      realValue: Math.round(cumulativeValueNet / Math.pow(1 + inflationRate / 100, year)),
      // Campi opzionali per trasparenza
      valueGross: Math.round(cumulativeValueGross),
      gainGross: Math.round(gainGrossThisYear),
      taxes: Math.round(taxesThisYear)
    });
  }
  
  return {
    // Valori NETTI (principali)
    finalValue: Math.round(finalValue),
    totalInvested: Math.round(totalInvested),
    totalGain: Math.round(totalGain),
    
    // Valori fiscali per trasparenza
    finalValueGross: Math.round(finalValueGross),
    totalGainGross: Math.round(totalGainGross),
    taxAmount: Math.round(taxAmount),
    taxRate: CAPITAL_GAINS_TAX_RATE,
    
    // Altri campi
    averageAnnualReturn: Number(averageAnnualReturn.toFixed(2)),
    yearlyBreakdown,
    realReturn: 0, // Placeholder per compatibilità
    monthlyBreakdown: [], // Placeholder per compatibilità
    inflationAdjustedValue: Math.round(finalValue / Math.pow(1 + inflationRate / 100, duration))
  };
}

/**
 * Calcola quanto versare mensilmente per raggiungere un obiettivo NETTO
 * L'obiettivo specificato è quanto l'utente vuole avere DOPO le tasse
 */
export function calculateMonthlyPaymentForGoal(
  targetAmountNet: number, // Obiettivo NETTO (dopo tasse)
  duration: number, 
  expectedReturn: number, 
  initialAmount: number = 0
): {
  monthlyPayment: number;
  isPresetAmount: boolean;
  message: string;
} {
  const isPresetAmount = PRESET_AMOUNTS.includes(targetAmountNet);
  const months = duration * 12;
  const monthlyRate = expectedReturn / 100 / 12;
  
  // STEP 1: Stima il valore LORDO necessario
  // Usiamo un approccio iterativo perché le tasse dipendono dal guadagno,
  // che dipende dalla rata mensile
  
  let targetAmountGross = targetAmountNet;
  let monthlyPayment = 0;
  let iterations = 0;
  const maxIterations = 10;
  
  // Iterazione per convergere al valore corretto
  while (iterations < maxIterations) {
    // Sottrai il contributo dell'importo iniziale
    let adjustedTarget = targetAmountGross;
    if (initialAmount > 0) {
      const initialContribution = initialAmount * Math.pow(1 + monthlyRate, months);
      adjustedTarget = targetAmountGross - initialContribution;
    }
    
    // Calcola rata mensile per raggiungere il lordo
    if (monthlyRate > 0) {
      monthlyPayment = adjustedTarget * monthlyRate / (Math.pow(1 + monthlyRate, months) - 1);
    } else {
      monthlyPayment = adjustedTarget / months;
    }
    
    // Simula il risultato e verifica
    const testSimulation: PACSimulation = {
      id: '',
      name: '',
      monthlyAmount: monthlyPayment,
      duration,
      expectedReturn,
      inflationRate: 2,
      initialAmount,
      strategy: 'moderato',
      createdAt: new Date(),
      userId: ''
    };
    
    const testResult = calculatePAC(testSimulation);
    
    // Se siamo abbastanza vicini, esci
    const difference = Math.abs(testResult.finalValue - targetAmountNet);
    if (difference < targetAmountNet * 0.001) { // Tolleranza 0.1%
      break;
    }
    
    // Aggiusta il target lordo in base alla differenza
    const adjustment = (targetAmountNet - testResult.finalValue);
    targetAmountGross += adjustment * 1.1; // Sovracorrezione per convergenza più rapida
    
    iterations++;
  }
  
  if (isPresetAmount) {
    return {
      monthlyPayment: Math.round(monthlyPayment * 100) / 100,
      isPresetAmount: true,
      message: `Calcolo preciso per raggiungere esattamente €${targetAmountNet.toLocaleString()} netti (al netto delle tasse)`
    };
  } else {
    return {
      monthlyPayment: Math.round(monthlyPayment),
      isPresetAmount: false,
      message: `Versamento calcolato per €${targetAmountNet.toLocaleString()} netti`
    };
  }
}

/**
 * Verifica se un piano raggiunge l'obiettivo NETTO e suggerisce aggiustamenti
 */
export function validatePlan(
  simulation: PACSimulation, 
  targetAmountNet: number // Obiettivo NETTO
): {
  isGoalMet: boolean;
  surplus: number;
  shortfall: number;
  suggestedMonthlyAmount?: number;
  message: string;
} {
  const result = calculatePAC(simulation);
  const isGoalMet = result.finalValue >= targetAmountNet;
  const surplus = Math.max(0, result.finalValue - targetAmountNet);
  const shortfall = Math.max(0, targetAmountNet - result.finalValue);
  
  let message = '';
  let suggestedMonthlyAmount: number | undefined;
  
  if (isGoalMet) {
    message = `✅ Obiettivo raggiunto con €${surplus.toLocaleString()} netti di margine!`;
  } else {
    // Calcola rata necessaria per raggiungere l'obiettivo netto
    const paymentCalc = calculateMonthlyPaymentForGoal(
      targetAmountNet,
      simulation.duration,
      simulation.expectedReturn,
      simulation.initialAmount
    );
    suggestedMonthlyAmount = Math.ceil(paymentCalc.monthlyPayment);
    
    message = `⚠️ Mancano €${shortfall.toLocaleString()} netti. Versamento suggerito: €${suggestedMonthlyAmount}/mese`;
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
 * Genera scenari ottimistico, realistico e pessimistico (tutti NETTI)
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
 * Calcola piani per obiettivi preimpostati comuni (tutti NETTI)
 */
export function getPresetPlans(childAge: number = 2, targetAge: number = 18): Array<{
  goalType: string;
  goalAmount: number; // NETTO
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
      goalAmount: 30000, // NETTO
      description: 'Università pubblica + spese',
      icon: '🎓'
    },
    {
      goalType: 'university_premium',
      goalAmount: 50000, // NETTO
      description: 'Università privata o estero',
      icon: '🎓'
    },
    {
      goalType: 'house_deposit',
      goalAmount: 75000, // NETTO
      description: 'Anticipo per prima casa',
      icon: '🏠'
    },
    {
      goalType: 'security_fund',
      goalAmount: 100000, // NETTO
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
  PRESET_AMOUNTS,
  CAPITAL_GAINS_TAX_RATE
};
