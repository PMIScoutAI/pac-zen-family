import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Target, 
  TrendingUp, 
  Settings, 
  Zap, 
  GraduationCap, 
  Home, 
  Heart,
  Euro,
  Calendar,
  Shield,
  ChevronRight,
  Star
} from 'lucide-react';
import { PACSimulation } from '../../types/simulation.types';
import { calculateMonthlyPaymentForGoal } from '../../utils/pacCalculations';

interface ParameterInputsProps {
  simulation: PACSimulation;
  onUpdate: (simulation: PACSimulation) => void;
  onAgeChange?: (childAge: number, targetAge: number, goalAmount: number, goalType?: string) => void;
}

export const ParameterInputs: React.FC<ParameterInputsProps> = ({ 
  simulation, 
  onUpdate, 
  onAgeChange 
}) => {
  // State per la gestione dell'UI
  const [showQuickStart, setShowQuickStart] = useState(true);
  const [selectedQuickGoal, setSelectedQuickGoal] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  // State per gli obiettivi famiglia
  const [childAge, setChildAge] = useState(2);
  const [targetAge, setTargetAge] = useState(18);
  const [goalAmount, setGoalAmount] = useState(30000);

  // NUOVO: Preset goals con calcolo automatico della rata
  const getPresetGoals = () => {
    const duration = Math.max(1, targetAge - childAge);
    const expectedReturn = 6; // Moderato come default
    
    const goals = [
      {
        id: 'university',
        title: 'Università Pubblica',
        amount: 30000,
        icon: GraduationCap,
        description: 'Tasse universitarie + spese di vita per 5 anni',
        color: 'from-blue-500 to-indigo-600',
        popular: true
      },
      {
        id: 'university_premium',
        title: 'Università Privata',
        amount: 50000,
        icon: Star,
        description: 'Università privata o master all\'estero',
        color: 'from-purple-500 to-pink-600',
        popular: true
      },
      {
        id: 'house_deposit',
        title: 'Prima Casa',
        amount: 75000,
        icon: Home,
        description: 'Anticipo per acquisto prima casa',
        color: 'from-emerald-500 to-teal-600',
        popular: false
      },
      {
        id: 'security_fund',
        title: 'Fondo Sicurezza',
        amount: 100000,
        description: 'Capitale di sicurezza per il futuro',
        icon: Shield,
        color: 'from-amber-500 to-orange-600',
        popular: false
      }
    ];

    // Calcola la rata mensile per ogni obiettivo
    return goals.map(goal => {
      const paymentCalc = calculateMonthlyPaymentForGoal(
        goal.amount,
        duration,
        expectedReturn,
        simulation.initialAmount
      );
      
      return {
        ...goal,
        monthlyPayment: Math.round(paymentCalc.monthlyPayment),
        duration,
        isAffordable: paymentCalc.monthlyPayment <= 500 // Soglia di affordabilità
      };
    });
  };

  const presetGoals = getPresetGoals();

  // FUNZIONE CHIAVE: Gestisce la selezione di un preset goal
  const handlePresetGoalSelect = (goal: any) => {
    setSelectedQuickGoal(goal.id);
    setGoalAmount(goal.amount);
    
    // CALCOLA AUTOMATICAMENTE la rata mensile corretta
    const duration = Math.max(1, targetAge - childAge);
    const paymentCalc = calculateMonthlyPaymentForGoal(
      goal.amount,
      duration,
      simulation.expectedReturn,
      simulation.initialAmount
    );
    
    // Aggiorna la simulazione con la rata calcolata
    const updatedSimulation = {
      ...simulation,
      name: `${goal.title} - €${goal.amount.toLocaleString()}`,
      monthlyAmount: Math.round(paymentCalc.monthlyPayment),
      duration: duration
    };
    
    onUpdate(updatedSimulation);
    
    // Notifica il parent component
    if (onAgeChange) {
      onAgeChange(childAge, targetAge, goal.amount, goal.id);
    }
    
    // Mostra i parametri avanzati
    setShowAdvanced(true);
  };

  // Gestione cambio età figlio
  const handleChildAgeChange = (newAge: number) => {
    setChildAge(newAge);
    const newDuration = Math.max(1, targetAge - newAge);
    
    // Ricalcola automaticamente la rata se c'è un goal selezionato
    if (selectedQuickGoal && goalAmount > 0) {
      const paymentCalc = calculateMonthlyPaymentForGoal(
        goalAmount,
        newDuration,
        simulation.expectedReturn,
        simulation.initialAmount
      );
      
      onUpdate({
        ...simulation,
        monthlyAmount: Math.round(paymentCalc.monthlyPayment),
        duration: newDuration
      });
    }
    
    if (onAgeChange) {
      onAgeChange(newAge, targetAge, goalAmount, selectedQuickGoal || undefined);
    }
  };

  // Gestione cambio età target
  const handleTargetAgeChange = (newAge: number) => {
    setTargetAge(newAge);
    const newDuration = Math.max(1, newAge - childAge);
    
    // Ricalcola automaticamente la rata se c'è un goal selezionato
    if (selectedQuickGoal && goalAmount > 0) {
      const paymentCalc = calculateMonthlyPaymentForGoal(
        goalAmount,
        newDuration,
        simulation.expectedReturn,
        simulation.initialAmount
      );
      
      onUpdate({
        ...simulation,
        monthlyAmount: Math.round(paymentCalc.monthlyPayment),
        duration: newDuration
      });
    }
    
    if (onAgeChange) {
      onAgeChange(childAge, newAge, goalAmount, selectedQuickGoal || undefined);
    }
  };

  // Gestione cambio importo obiettivo
const handleGoalAmountChange = (newAmount: number) => {
  setGoalAmount(newAmount);
  const duration = Math.max(1, targetAge - childAge);
  
  // SEMPRE calcola automaticamente la rata per raggiungere l'importo esatto
  const paymentCalc = calculateMonthlyPaymentForGoal(
    newAmount,
    duration,
    simulation.expectedReturn,
    simulation.initialAmount
  );
  
  // Arrotonda a cifra tonda più vicina per semplicità (es. 227€ → 230€)
  const roundedPayment = Math.round(paymentCalc.monthlyPayment / 5) * 5;
  
  onUpdate({
    ...simulation,
    monthlyAmount: roundedPayment,
    duration: duration
  });
  
  if (onAgeChange) {
    onAgeChange(childAge, targetAge, newAmount, selectedQuickGoal || undefined);
  }
};

  // Strategie di investimento
  const strategies = [
    {
      value: 'conservativo',
      label: 'Conservativo',
      description: 'Sicurezza prima di tutto',
      rate: '4',
      icon: Shield
    },
    {
      value: 'moderato',
      label: 'Moderato',
      description: 'Equilibrio rischio-rendimento',
      rate: '6',
      icon: Target
    },
    {
      value: 'aggressivo',
      label: 'Aggressivo',
      description: 'Massimizza la crescita',
      rate: '8',
      icon: TrendingUp
    }
  ];

  const handleStrategyChange = (strategy: PACSimulation['strategy']) => {
    // Mappa strategia → rendimento
    const returnRates = {
      'conservativo': 4,
      'moderato': 6,
      'aggressivo': 8
    };
    
    const newExpectedReturn = returnRates[strategy];
    
    // Se c'è un goal attivo, ricalcola la rata con il nuovo rendimento
    if (selectedQuickGoal && goalAmount > 0) {
      const duration = Math.max(1, targetAge - childAge);
      const paymentCalc = calculateMonthlyPaymentForGoal(
        goalAmount,
        duration,
        newExpectedReturn,
        simulation.initialAmount
      );
      
      onUpdate({
        ...simulation,
        strategy,
        expectedReturn: newExpectedReturn,
        monthlyAmount: Math.round(paymentCalc.monthlyPayment)
      });
    } else {
      onUpdate({
        ...simulation,
        strategy,
        expectedReturn: newExpectedReturn
      });
    }
  };

  // Mostra Quick Start con preset goals
  if (showQuickStart && !showAdvanced) {
    return (
      <div className="space-y-6">
        <div className="text-center mb-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-2">
            Per Cosa Vuoi Risparmiare?
          </h3>
          <p className="text-sm text-slate-600">
            Scegli un obiettivo e calcoleremo automaticamente il piano perfetto
          </p>
        </div>

        {/* Controlli età - SEMPRE VISIBILI */}
        <div className="bg-blue-50 rounded-xl p-4 border border-blue-200 mb-6">
          <h4 className="font-semibold text-slate-800 mb-3 text-center">
            👶 Prima, parlami di tuo figlio
          </h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Età attuale
              </label>
              <input
                type="number"
                value={childAge}
                onChange={(e) => handleChildAgeChange(Number(e.target.value))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                min="0"
                max="25"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Età obiettivo
              </label>
              <input
                type="number"
                value={targetAge}
                onChange={(e) => handleTargetAgeChange(Number(e.target.value))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                min={childAge + 1}
                max="30"
              />
            </div>
          </div>
          <div className="text-center mt-3 text-sm text-slate-600">
            Hai <strong>{Math.max(1, targetAge - childAge)} anni</strong> per raggiungere l'obiettivo
          </div>
        </div>

        {/* Preset Goals Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {presetGoals.map((goal) => {
            const IconComponent = goal.icon;
            return (
              <motion.div
                key={goal.id}
                whileHover={{ scale: 1.02 }}
                className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  selectedQuickGoal === goal.id
                    ? 'border-emerald-500 bg-emerald-50'
                    : 'border-slate-200 hover:border-slate-300 hover:shadow-lg'
                } ${!goal.isAffordable ? 'opacity-75' : ''}`}
                onClick={() => handlePresetGoalSelect(goal)}
              >
                {goal.popular && (
                  <div className="absolute -top-2 -right-2 bg-amber-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                    Popolare
                  </div>
                )}
                
                <div className={`w-12 h-12 bg-gradient-to-br ${goal.color} rounded-lg flex items-center justify-center mb-3`}>
                  <IconComponent className="w-6 h-6 text-white" />
                </div>
                
                <h3 className="font-semibold text-slate-800 mb-1">{goal.title}</h3>
                <p className="text-2xl font-bold text-slate-800 mb-2">
                  €{goal.amount.toLocaleString()}
                </p>
                <p className="text-sm text-slate-600 mb-3">{goal.description}</p>
                
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-lg font-bold text-emerald-600">
                      €{goal.monthlyPayment}/mese
                    </div>
                    <div className="text-xs text-slate-500">
                      per {goal.duration} anni
                    </div>
                  </div>
                  
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                    goal.isAffordable 
                      ? 'bg-emerald-100 text-emerald-700' 
                      : 'bg-amber-100 text-amber-700'
                  }`}>
                    {goal.isAffordable ? 'Accessibile' : 'Impegnativo'}
                  </div>
                </div>
                
                <ChevronRight className="w-5 h-5 text-slate-400 absolute top-4 right-4" />
              </motion.div>
            );
          })}
        </div>

        {/* Custom Goal Option */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="p-4 rounded-xl border-2 border-dashed border-slate-300 hover:border-slate-400 cursor-pointer transition-all text-center"
          onClick={() => {
            setShowAdvanced(true);
            setSelectedQuickGoal('custom');
          }}
        >
          <Settings className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <h3 className="font-semibold text-slate-800 mb-1">Obiettivo Personalizzato</h3>
          <p className="text-sm text-slate-600">Configura manualmente tutti i parametri</p>
        </motion.div>
      </div>
    );
  }

  // Mostra i parametri avanzati
  return (
    <div className="space-y-6">
      {/* Back Button con RESET COMPLETO */}
      <button
        onClick={() => {
          setSelectedQuickGoal(null);
          setShowAdvanced(false);
          setShowQuickStart(true);
          setChildAge(2);
          setTargetAge(18);
          setGoalAmount(30000);
          
          onUpdate({
            ...simulation,
            name: 'Piano per i Miei Figli',
            monthlyAmount: 250,
            duration: 16,
            strategy: 'moderato',
            expectedReturn: 6
          });
          
          if (onAgeChange) {
            onAgeChange(2, 18, 30000, undefined);
          }
        }}
        className="text-sm text-slate-600 hover:text-slate-800 mb-4 flex items-center"
      >
        <ChevronRight className="w-4 h-4 mr-1 rotate-180" />
        Torna alle opzioni rapide
      </button>

      {/* Simulation Name */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">
          Nome Piano
        </label>
        <input
          type="text"
          value={simulation.name}
          onChange={(e) => onUpdate({ ...simulation, name: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          placeholder="Es. Università Marco - Piano Famiglia"
        />
      </div>

      {/* Sezione Obiettivo Famiglia */}
      <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
          <Heart className="w-5 h-5 text-emerald-600 mr-2" />
          Obiettivo Famiglia
        </h3>
        
        {/* Età Figlio e Target */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              👶 Età Attuale Figlio
            </label>
            <div className="relative">
              <input
                type="number"
                value={childAge}
                onChange={(e) => handleChildAgeChange(Number(e.target.value))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                min="0"
                max="25"
                step="1"
              />
              <div className="absolute right-3 top-2.5 text-sm text-slate-500">anni</div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              🎯 Età Obiettivo
            </label>
            <div className="relative">
              <input
                type="number"
                value={targetAge}
                onChange={(e) => handleTargetAgeChange(Number(e.target.value))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                min={childAge + 1}
                max="30"
                step="1"
              />
              <div className="absolute right-3 top-2.5 text-sm text-slate-500">anni</div>
            </div>
          </div>
        </div>

        {/* Importo Obiettivo */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            💰 Importo Obiettivo
          </label>
          <div className="relative">
            <Euro className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input
              type="number"
              value={goalAmount}
              onChange={(e) => handleGoalAmountChange(Number(e.target.value))}
              className="w-full pl-10 pr-4 py-3 text-lg font-semibold border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              min="5000"
              max="200000"
              step="1000"
            />
          </div>
          <div className="mt-2">
            <input
              type="range"
              min="5000"
              max="100000"
              step="5000"
              value={Math.min(goalAmount, 100000)}
              onChange={(e) => handleGoalAmountChange(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>€5k</span>
              <span>€50k</span>
              <span>€100k+</span>
            </div>
          </div>
        </div>

        {/* Piano Summary con calcolo automatico */}
        <div className="bg-white rounded-lg p-3 border border-emerald-300">
          <div className="text-sm font-medium text-slate-800 mb-2">📋 Piano Calcolato Automaticamente</div>
          <div className="grid grid-cols-3 gap-4 text-xs">
            <div className="text-center">
              <div className="text-slate-600">Durata</div>
              <div className="font-bold text-emerald-600">{Math.max(1, targetAge - childAge)} anni</div>
            </div>
            <div className="text-center">
              <div className="text-slate-600">Obiettivo</div>
              <div className="font-bold text-blue-600">€{goalAmount.toLocaleString()}</div>
            </div>
            <div className="text-center">
              <div className="text-slate-600">Rata Calcolata</div>
              <div className="font-bold text-slate-800">€{simulation.monthlyAmount}/mese</div>
            </div>
          </div>
          <div className="text-xs text-emerald-600 text-center mt-2">
            ✅ La rata è calcolata per raggiungere esattamente l'obiettivo
          </div>
        </div>
      </div>

      {/* Strategy Selection */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-3">
          Approccio di Investimento
        </label>
        <div className="space-y-2">
          {strategies.map((strategy) => {
            const IconComponent = strategy.icon;
            const isSelected = simulation.strategy === strategy.value;
            
            return (
              <motion.div
                key={strategy.value}
                whileHover={{ scale: 1.02 }}
                className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
                onClick={() => handleStrategyChange(strategy.value as PACSimulation['strategy'])}
              >
                <div className="flex items-center">
                  <IconComponent className={`w-5 h-5 mr-3 ${
                    isSelected ? 'text-emerald-600' : 'text-slate-600'
                  }`} />
                  <div className="flex-1">
                    <div className="font-medium text-slate-800">{strategy.label}</div>
                    <div className="text-sm text-slate-600">{strategy.description}</div>
                    <div className="text-xs text-slate-500 mt-1">
                      Rendimento stimato: ~{strategy.rate}% annuo
                    </div>
                  </div>
                  <div className={`w-4 h-4 rounded-full border-2 transition-all ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-500'
                      : 'border-slate-300'
                  }`} />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Parametri Tecnici Avanzati */}
      <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
          <Settings className="w-5 h-5 text-slate-600 mr-2" />
          Parametri Tecnici
        </h3>

        {/* Initial Amount */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <Euro className="w-4 h-4 inline mr-1" />
            Capitale Iniziale (€)
          </label>
          <input
            type="number"
            value={simulation.initialAmount}
            onChange={(e) => {
              const newInitial = Number(e.target.value);
              // Ricalcola la rata quando cambia il capitale iniziale
              if (selectedQuickGoal && goalAmount > 0) {
                const duration = Math.max(1, targetAge - childAge);
                const paymentCalc = calculateMonthlyPaymentForGoal(
                  goalAmount,
                  duration,
                  simulation.expectedReturn,
                  newInitial
                );
                onUpdate({ 
                  ...simulation, 
                  initialAmount: newInitial,
                  monthlyAmount: Math.round(paymentCalc.monthlyPayment)
                });
              } else {
                onUpdate({ ...simulation, initialAmount: newInitial });
              }
            }}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            min="0"
            step="100"
          />
          <p className="text-xs text-slate-500 mt-1">Quanto hai già messo da parte</p>
        </div>

        {/* Monthly Amount - Solo visualizzazione se c'è un goal attivo */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <Euro className="w-4 h-4 inline mr-1" />
            Versamento Mensile (€)
          </label>
          {selectedQuickGoal ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
              <div className="text-2xl font-bold text-emerald-600 text-center">
                €{simulation.monthlyAmount}
              </div>
              <div className="text-sm text-emerald-600 text-center">
                Calcolato automaticamente per il tuo obiettivo
              </div>
            </div>
          ) : (
            <input
              type="number"
              value={simulation.monthlyAmount}
              onChange={(e) => onUpdate({ ...simulation, monthlyAmount: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              min="50"
              step="50"
            />
          )}
        </div>

        {/* Duration - Calcolata automaticamente */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <Calendar className="w-4 h-4 inline mr-1" />
            Durata Piano (anni)
          </label>
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-600">{Math.max(1, targetAge - childAge)} anni</div>
              <div className="text-sm text-slate-600">Da {childAge} anni a {targetAge} anni</div>
            </div>
          </div>
        </div>

        {/* Expected Return - Solo visualizzazione se strategia selezionata */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <TrendingUp className="w-4 h-4 inline mr-1" />
            Rendimento Atteso Annuo (%)
          </label>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-blue-600">{simulation.expectedReturn}%</div>
            <div className="text-sm text-blue-600">Strategia {simulation.strategy}</div>
          </div>
        </div>

        {/* Inflation Rate */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Tasso di Inflazione (%)
          </label>
          <div className="space-y-2">
            <input
              type="range"
              min="0"
              max="5"
              step="0.1"
              value={simulation.inflationRate}
              onChange={(e) => onUpdate({ ...simulation, inflationRate: Number(e.target.value) })}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-slate-600">
              <span>0%</span>
              <span className="font-medium text-orange-600">{simulation.inflationRate}%</span>
              <span>5%</span>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Considera l'aumento dei costi nel tempo
          </p>
        </div>
      </div>
    </div>
  );
};
