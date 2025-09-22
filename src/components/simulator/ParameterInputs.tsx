import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Euro, Calendar, TrendingUp, Shield, GraduationCap, Home, Heart, Settings, Minus, Plus, Clock, Target, Zap } from 'lucide-react';
import { PACSimulation } from '../../types/simulation.types';
import { getStrategyDefaults } from '../../utils/pacCalculations';

interface ParameterInputsProps {
  simulation: PACSimulation;
  onUpdate: (simulation: PACSimulation) => void;
  onAgeChange?: (childAge: number, targetAge: number, goalAmount: number, goalType?: string) => void;
}

type QuickGoal = 'university' | 'house' | 'general' | 'custom';

// NUOVO: Quick Start Scenarios
interface QuickStartScenario {
  title: string;
  subtitle: string;
  icon: string;
  emoji: string;
  defaults: {
    childAge: number;
    targetAge: number;
    goalAmount: number;
    monthlyAmount: number;
    goalType: string;
  };
  tip: string;
  bgColor: string;
  borderColor: string;
}

const quickStartScenarios: QuickStartScenario[] = [
  {
    title: "Ho un Neonato",
    subtitle: "0-2 anni",
    icon: "👶",
    emoji: "🍼",
    defaults: {
      childAge: 1,
      targetAge: 18,
      goalAmount: 40000,
      monthlyAmount: 180,
      goalType: "university"
    },
    tip: "Hai tanto tempo, versamenti contenuti",
    bgColor: "from-pink-50 to-rose-50",
    borderColor: "border-pink-200"
  },
  {
    title: "Figlio Piccolo",
    subtitle: "3-10 anni", 
    icon: "🧒",
    emoji: "📚",
    defaults: {
      childAge: 6,
      targetAge: 18,
      goalAmount: 30000,
      monthlyAmount: 250,
      goalType: "university"
    },
    tip: "Buon equilibrio tempo-versamento",
    bgColor: "from-blue-50 to-indigo-50",
    borderColor: "border-blue-200"
  },
  {
    title: "Pre-Adolescente",
    subtitle: "11+ anni",
    icon: "👦",
    emoji: "🎓",
    defaults: {
      childAge: 12,
      targetAge: 20,
      goalAmount: 25000,
      monthlyAmount: 350,
      goalType: "university"
    },
    tip: "Meno tempo, versamenti più alti",
    bgColor: "from-emerald-50 to-teal-50", 
    borderColor: "border-emerald-200"
  }
];

// NUOVO: QuickStartWidget Component
interface QuickStartWidgetProps {
  onQuickStart: (scenario: QuickStartScenario) => void;
  onSkip: () => void;
}

const QuickStartWidget: React.FC<QuickStartWidgetProps> = ({ onQuickStart, onSkip }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-8 bg-gradient-to-r from-emerald-50 via-teal-50 to-cyan-50 rounded-2xl p-6 border border-emerald-200 shadow-sm"
    >
      {/* Header */}
      <div className="text-center mb-6">
        <div className="flex items-center justify-center mb-2">
          <Zap className="w-6 h-6 text-emerald-600 mr-2" />
          <h3 className="text-xl font-bold text-slate-800">
            Inizia Veloce
          </h3>
        </div>
        <p className="text-slate-600 text-sm">
          Scegli la situazione più simile alla tua per partire con valori ottimali
        </p>
      </div>

      {/* Quick Start Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {quickStartScenarios.map((scenario, index) => (
          <motion.button
            key={scenario.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onQuickStart(scenario)}
            className={`p-5 bg-gradient-to-br ${scenario.bgColor} rounded-xl border ${scenario.borderColor} text-left transition-all hover:shadow-md`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="text-3xl">{scenario.icon}</div>
              <div className="text-lg">{scenario.emoji}</div>
            </div>
            
            <h4 className="font-semibold text-slate-800 mb-1">
              {scenario.title}
            </h4>
            <p className="text-sm text-slate-600 mb-2">
              {scenario.subtitle}
            </p>
            
            {/* Preview values */}
            <div className="text-xs text-slate-500 space-y-1">
              <div>€{scenario.defaults.goalAmount.toLocaleString()} a {scenario.defaults.targetAge} anni</div>
              <div>€{scenario.defaults.monthlyAmount}/mese</div>
            </div>
            
            <div className="mt-3 text-xs text-emerald-600 font-medium">
              {scenario.tip}
            </div>
          </motion.button>
        ))}
      </div>

      {/* Skip Option */}
      <div className="text-center">
        <button
          onClick={onSkip}
          className="text-sm text-slate-500 hover:text-slate-700 underline transition-colors"
        >
          Oppure personalizza tutto manualmente ↓
        </button>
      </div>
    </motion.div>
  );
};

// AgeCounter Component
interface AgeCounterProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  hint?: string;
  icon?: string;
}

const AgeCounter: React.FC<AgeCounterProps> = ({ 
  label, 
  value, 
  onChange, 
  min, 
  max, 
  hint,
  icon 
}) => {
  const handleDecrement = () => {
    if (value > min) {
      onChange(value - 1);
    }
  };

  const handleIncrement = () => {
    if (value < max) {
      onChange(value + 1);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-700">
        {icon && <span className="mr-1">{icon}</span>}
        {label}
      </label>
      
      <div className="flex items-center justify-center bg-slate-50 rounded-xl p-2 border border-slate-200">
        {/* Bottone - */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleDecrement}
          disabled={value <= min}
          className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg transition-all ${
            value <= min
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
              : 'bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-800 shadow-sm active:shadow-none'
          }`}
        >
          <Minus className="w-5 h-5" />
        </motion.button>

        {/* Display valore */}
        <div className="flex-1 text-center px-4">
          <div className="text-2xl font-bold text-slate-800">
            {value}
          </div>
          <div className="text-xs text-slate-600">
            {value === 1 ? 'anno' : 'anni'}
          </div>
        </div>

        {/* Bottone + */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleIncrement}
          disabled={value >= max}
          className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg transition-all ${
            value >= max
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
              : 'bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-800 shadow-sm active:shadow-none'
          }`}
        >
          <Plus className="w-5 h-5" />
        </motion.button>
      </div>

      {/* Hint contextuale */}
      {hint && (
        <div className="text-center">
          <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
            {hint}
          </span>
        </div>
      )}
    </div>
  );
};

// AgePlanningWidget Component
interface AgePlanningWidgetProps {
  childAge: number;
  targetAge: number;
  onChildAgeChange: (age: number) => void;
  onTargetAgeChange: (age: number) => void;
  goalType?: string;
}

const AgePlanningWidget: React.FC<AgePlanningWidgetProps> = ({
  childAge,
  targetAge,
  onChildAgeChange,
  onTargetAgeChange,
  goalType
}) => {
  const yearsToTarget = Math.max(1, targetAge - childAge);

  // Context hints basati sull'età
  const getChildAgeHint = (age: number) => {
    if (age <= 5) return '👶 Prima infanzia';
    if (age <= 10) return '📚 Scuola elementare';
    if (age <= 13) return '📖 Scuola media';
    if (age <= 18) return '🎓 Scuola superiore';
    return '👤 Giovane adulto';
  };

  const getTargetAgeHint = (age: number) => {
    if (age <= 18) return '🎓 Diploma';
    if (age <= 22) return '🎓 Università';
    if (age <= 25) return '💼 Primo lavoro';
    if (age <= 30) return '🏠 Indipendenza';
    return '🎯 Obiettivo';
  };

  // Determina traguardo principale
  const getMilestone = () => {
    if (goalType === 'university') return '🎓 Università';
    if (goalType === 'house') return '🏠 Prima Casa';
    if (goalType === 'general') return '💝 Sicurezza';
    
    // Fallback basato su età target
    if (targetAge <= 18) return '🎓 Studi';
    if (targetAge <= 25) return '🏠 Indipendenza';
    return '🎯 Obiettivo';
  };

  return (
    <div className="space-y-6">
      {/* Età corrente */}
      <AgeCounter
        label="Età attuale di tuo figlio"
        value={childAge}
        onChange={onChildAgeChange}
        min={0}
        max={Math.min(25, targetAge - 1)}
        hint={getChildAgeHint(childAge)}
        icon="👶"
      />

      {/* Età obiettivo */}
      <AgeCounter
        label="Età obiettivo"
        value={targetAge}
        onChange={onTargetAgeChange}
        min={childAge + 1}
        max={30}
        hint={getTargetAgeHint(targetAge)}
        icon="🎯"
      />

      {/* Piano Summary Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        key={`${childAge}-${targetAge}`} // Re-anima al cambio
        className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-4 border border-emerald-200"
      >
        <div className="text-center">
          <div className="flex items-center justify-center mb-2">
            <Clock className="w-5 h-5 text-emerald-600 mr-2" />
            <span className="font-semibold text-slate-800">
              Piano di {yearsToTarget} {yearsToTarget === 1 ? 'anno' : 'anni'}
            </span>
          </div>
          
          <div className="text-sm text-slate-600 mb-3">
            Da {childAge} anni a {targetAge} anni
          </div>

          <div className="flex items-center justify-center">
            <Target className="w-4 h-4 text-emerald-600 mr-2" />
            <span className="text-emerald-700 font-medium">
              {getMilestone()}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Timeline visuale semplice */}
      <div className="relative">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
          <span>Oggi</span>
          <span>Obiettivo</span>
        </div>
        
        <div className="relative h-2 bg-slate-200 rounded-full overflow-hidden">
          <motion.div
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        </div>
        
        <div className="flex items-center justify-between text-xs text-slate-600 mt-2">
          <div className="text-center">
            <div className="font-medium">{childAge} anni</div>
            <div className="text-slate-500">Partenza</div>
          </div>
          <div className="text-center">
            <div className="font-medium">{targetAge} anni</div>
            <div className="text-slate-500">Traguardo</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main Component
export const ParameterInputs: React.FC<ParameterInputsProps> = ({ simulation, onUpdate, onAgeChange }) => {
  const [selectedQuickGoal, setSelectedQuickGoal] = useState<QuickGoal | null>(null);
  const [childAge, setChildAge] = useState(2); // CAMBIATO: da 8 a 2
  const [targetAge, setTargetAge] = useState(18);
  const [goalAmount, setGoalAmount] = useState(30000);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showQuickStart, setShowQuickStart] = useState(true); // NUOVO

  // NUOVO: Handler Quick Start
  const handleQuickStart = (scenario: QuickStartScenario) => {
    // Aggiorna tutti i valori con lo scenario selezionato
    setChildAge(scenario.defaults.childAge);
    setTargetAge(scenario.defaults.targetAge);
    setGoalAmount(scenario.defaults.goalAmount);
    setSelectedQuickGoal(scenario.defaults.goalType as QuickGoal);
    
    // Calcola durata
    const yearsToTarget = Math.max(1, scenario.defaults.targetAge - scenario.defaults.childAge);
    
    // Aggiorna simulation
    onUpdate({
      ...simulation,
      name: `${scenario.title} - €${scenario.defaults.goalAmount.toLocaleString()} - Piano Famiglia`,
      monthlyAmount: scenario.defaults.monthlyAmount,
      duration: yearsToTarget,
      strategy: yearsToTarget > 15 ? 'aggressivo' : yearsToTarget > 8 ? 'moderato' : 'conservativo'
    });

    // Notifica parent
    if (onAgeChange) {
      onAgeChange(scenario.defaults.childAge, scenario.defaults.targetAge, scenario.defaults.goalAmount, scenario.defaults.goalType);
    }
    
    // Nascondi quick start e vai direttamente ai parametri avanzati
    setShowQuickStart(false);
    setShowAdvanced(true);
  };

  const quickGoals = [
    {
      id: 'university' as QuickGoal,
      title: 'Università',
      subtitle: '€30k-80k',
      description: 'Garantire gli studi universitari',
      icon: GraduationCap,
      color: 'blue',
      bgColor: 'from-blue-500 to-indigo-600',
      defaultAmount: 30000,
      defaultTargetAge: 18,
      minAmount: 20000,
      maxAmount: 100000
    },
    {
      id: 'house' as QuickGoal,
      title: 'Casa',
      subtitle: '€50k+',
      description: 'Anticipo per la prima casa',
      icon: Home,
      color: 'green',
      bgColor: 'from-green-500 to-emerald-600',
      defaultAmount: 50000,
      defaultTargetAge: 25,
      minAmount: 30000,
      maxAmount: 150000
    },
    {
      id: 'general' as QuickGoal,
      title: 'Sicurezza Generale',
      subtitle: 'Aiutami a decidere',
      description: 'Un capitale per ogni evenienza',
      icon: Heart,
      color: 'purple',
      bgColor: 'from-purple-500 to-pink-600',
      defaultAmount: 25000,
      defaultTargetAge: 18,
      minAmount: 10000,
      maxAmount: 80000
    }
  ];

  // FUNZIONE CORRETTA per calcolo esatto dell'obiettivo
  const calculateMonthlyPayment = (goal: number, years: number, expectedReturn: number, initialAmount: number = 0) => {
    const months = years * 12;
    const monthlyRate = expectedReturn / 100 / 12;
    
    // Se non c'è interesse composto
    if (monthlyRate === 0) {
      const remainingGoal = goal - initialAmount;
      return Math.max(Math.round(remainingGoal / months), 50);
    }
    
    // Calcola quanto cresce l'importo iniziale
    const initialAmountGrowth = initialAmount * Math.pow(1 + monthlyRate, months);
    const remainingGoal = Math.max(0, goal - initialAmountGrowth);
    
    // Formula per il calcolo del PAC necessario per raggiungere ESATTAMENTE l'obiettivo
    const pacFactor = (Math.pow(1 + monthlyRate, months) - 1) / monthlyRate;
    const monthlyPayment = remainingGoal / pacFactor;
    
    return Math.max(Math.round(monthlyPayment), 50);
  };

  // AGGIORNATO: Notifica il parent component quando cambiano i parametri
  useEffect(() => {
    if (onAgeChange) {
      onAgeChange(childAge, targetAge, goalAmount, selectedQuickGoal || undefined);
    }
  }, [childAge, targetAge, goalAmount, selectedQuickGoal, onAgeChange]);

  // AGGIORNATO: Calcola versamento quando cambiano i parametri del goal
  useEffect(() => {
    if (selectedQuickGoal && selectedQuickGoal !== 'custom') {
      const yearsToTarget = Math.max(1, targetAge - childAge);
      const monthlyPayment = calculateMonthlyPayment(
        goalAmount, 
        yearsToTarget, 
        simulation.expectedReturn, 
        simulation.initialAmount
      );
      
      const selectedGoalData = quickGoals.find(g => g.id === selectedQuickGoal);
      
      onUpdate({
        ...simulation,
        name: `${selectedGoalData?.title} - €${goalAmount.toLocaleString()} - Piano Famiglia`,
        duration: yearsToTarget,
        monthlyAmount: monthlyPayment,
        strategy: yearsToTarget > 15 ? 'aggressivo' : yearsToTarget > 8 ? 'moderato' : 'conservativo'
      });

      // NUOVO: Notifica il parent
      if (onAgeChange) {
        onAgeChange(childAge, targetAge, goalAmount, selectedQuickGoal);
      }
    }
  }, [selectedQuickGoal, childAge, targetAge, goalAmount, simulation.expectedReturn, simulation.initialAmount]);

  const handleQuickGoalSelect = (goalId: QuickGoal) => {
    const goal = quickGoals.find(g => g.id === goalId);
    if (!goal) return;

    setSelectedQuickGoal(goalId);
    setGoalAmount(goal.defaultAmount);
    setTargetAge(goal.defaultTargetAge);
  };

  const handleCustomSelect = () => {
    setSelectedQuickGoal('custom');
    setShowAdvanced(true);
  };

  // AGGIORNATE: Strategie con tassi di interesse
  const strategies = [
    {
      value: 'conservativo',
      label: 'Conservativo',
      description: 'Basso rischio, rendimenti stabili',
      rate: 4,
      detail: 'Obbligazioni e fondi a basso rischio (3-5% annuo)',
      icon: Shield
    },
    {
      value: 'moderato',
      label: 'Moderato',
      description: 'Equilibrio rischio-rendimento',
      rate: 6,
      detail: 'Mix equilibrato azioni/obbligazioni (5-7% annuo)',
      icon: TrendingUp
    },
    {
      value: 'aggressivo',
      label: 'Aggressivo',
      description: 'Alto potenziale, maggiore volatilità',
      rate: 8,
      detail: 'Prevalenza azionaria e mercati emergenti (7-10% annuo)',
      icon: TrendingUp
    }
  ];

  const handleStrategyChange = (strategy: PACSimulation['strategy']) => {
    const defaults = getStrategyDefaults(strategy);
    onUpdate({
      ...simulation,
      strategy,
      ...defaults
    });
  };

  // AGGIORNATO: Handler per cambio età bambino
  const handleChildAgeChange = (newAge: number) => {
    setChildAge(newAge);
    const newYears = Math.max(1, targetAge - newAge);
    const newMonthly = calculateMonthlyPayment(
      goalAmount, 
      newYears, 
      simulation.expectedReturn, 
      simulation.initialAmount
    );
    
    onUpdate({
      ...simulation,
      duration: newYears,
      monthlyAmount: newMonthly
    });

    // Notifica il parent
    if (onAgeChange) {
      onAgeChange(newAge, targetAge, goalAmount, selectedQuickGoal || undefined);
    }
  };

  // AGGIORNATO: Handler per cambio età target
  const handleTargetAgeChange = (newTargetAge: number) => {
    setTargetAge(newTargetAge);
    const newYears = Math.max(1, newTargetAge - childAge);
    const newMonthly = calculateMonthlyPayment(
      goalAmount, 
      newYears, 
      simulation.expectedReturn, 
      simulation.initialAmount
    );
    
    onUpdate({
      ...simulation,
      duration: newYears,
      monthlyAmount: newMonthly
    });

    // Notifica il parent
    if (onAgeChange) {
      onAgeChange(childAge, newTargetAge, goalAmount, selectedQuickGoal || undefined);
    }
  };

  // NUOVO: Handler per cambio obiettivo
  const handleGoalAmountChange = (newGoalAmount: number) => {
    setGoalAmount(newGoalAmount);
    const yearsToTarget = Math.max(1, targetAge - childAge);
    const newMonthly = calculateMonthlyPayment(
      newGoalAmount, 
      yearsToTarget, 
      simulation.expectedReturn, 
      simulation.initialAmount
    );
    
    onUpdate({
      ...simulation,
      monthlyAmount: newMonthly
    });

    // Notifica il parent
    if (onAgeChange) {
      onAgeChange(childAge, targetAge, newGoalAmount, selectedQuickGoal || undefined);
    }
  };

  // Se mostra Quick Start
  if (showQuickStart) {
    return (
      <QuickStartWidget
        onQuickStart={handleQuickStart}
        onSkip={() => setShowQuickStart(false)}
      />
    );
  }

  // Se non è stato selezionato nessun goal, mostra la selezione rapida
  if (!selectedQuickGoal) {
    return (
      <div className="space-y-6">
        {/* Back to Quick Start */}
        <button
          onClick={() => setShowQuickStart(true)}
          className="text-sm text-emerald-600 hover:text-emerald-800 mb-4 flex items-center"
        >
          <Zap className="w-4 h-4 mr-1" />
          ← Torna ai Profili Rapidi
        </button>

        <div>
          <h3 className="text-lg font-semibold text-slate-800 mb-2">
            Cosa vuoi garantire a tuo figlio?
          </h3>
          <p className="text-sm text-slate-600 mb-6">
            Scegli un obiettivo per iniziare velocemente
          </p>
        </div>

        {/* Quick Goal Selection */}
        <div className="space-y-3">
          {quickGoals.map((goal) => {
            const IconComponent = goal.icon;
            return (
              <motion.button
                key={goal.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleQuickGoalSelect(goal.id)}
                className={`w-full p-4 rounded-xl bg-gradient-to-r ${goal.bgColor} text-white text-left transition-all hover:shadow-lg`}
              >
                <div className="flex items-center">
                  <IconComponent className="w-8 h-8 mr-4" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-lg">{goal.title}</h4>
                    <p className="text-sm opacity-90">{goal.subtitle}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm opacity-75">Seleziona</div>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Custom Option */}
        <div className="pt-4 border-t border-slate-200">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleCustomSelect}
            className="w-full p-4 rounded-xl border-2 border-slate-300 hover:border-emerald-500 transition-all text-left"
          >
            <div className="flex items-center">
              <Settings className="w-6 h-6 text-slate-600 mr-3" />
              <div>
                <h4 className="font-semibold text-slate-800">Simulazione Personalizzata</h4>
                <p className="text-sm text-slate-600">Configura tutti i parametri manualmente</p>
              </div>
            </div>
          </motion.button>
        </div>
      </div>
    );
  }

  // Se è stata fatta una selezione, mostra il setup rapido interattivo
  if (selectedQuickGoal !== 'custom' && !showAdvanced) {
    const selectedGoalData = quickGoals.find(g => g.id === selectedQuickGoal);
    if (!selectedGoalData) return null;

    const yearsToTarget = Math.max(1, targetAge - childAge);
    const monthlyPayment = calculateMonthlyPayment(
      goalAmount, 
      yearsToTarget, 
      simulation.expectedReturn, 
      simulation.initialAmount
    );

    return (
      <div className="space-y-6">
        {/* Back to Quick Start */}
        <button
          onClick={() => {
            setShowQuickStart(true);
            setSelectedQuickGoal(null);
          }}
          className="text-sm text-emerald-600 hover:text-emerald-800 mb-4 flex items-center"
        >
          <Zap className="w-4 h-4 mr-1" />
          ← Torna ai Profili Rapidi
        </button>

        {/* Goal Header */}
        <div className={`p-4 rounded-xl bg-gradient-to-r ${selectedGoalData.bgColor} text-white`}>
          <div className="flex items-center mb-2">
            <selectedGoalData.icon className="w-6 h-6 mr-2" />
            <h3 className="font-semibold">{selectedGoalData.title}</h3>
          </div>
          <p className="text-sm opacity-90">{selectedGoalData.description}</p>
        </div>

        {/* Goal Amount - Interattivo AGGIORNATO */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Quanto vuoi garantire?
          </label>
          <div className="space-y-3">
            <div className="relative">
              <Euro className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                type="number"
                value={goalAmount}
                onChange={(e) => handleGoalAmountChange(Number(e.target.value))}
                className="w-full pl-10 pr-4 py-3 text-xl font-semibold border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                min={selectedGoalData.minAmount}
                max={selectedGoalData.maxAmount}
                step="1000"
              />
            </div>
            
            {/* Slider per modifica rapida AGGIORNATO */}
            <input
              type="range"
              min={selectedGoalData.minAmount}
              max={selectedGoalData.maxAmount}
              step="5000"
              value={goalAmount}
              onChange={(e) => handleGoalAmountChange(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-slate-500">
              <span>€{selectedGoalData.minAmount.toLocaleString()}</span>
              <span>€{selectedGoalData.maxAmount.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Ages - SOSTITUITO CON AgePlanningWidget */}
        <AgePlanningWidget
          childAge={childAge}
          targetAge={targetAge}
          onChildAgeChange={handleChildAgeChange}
          onTargetAgeChange={handleTargetAgeChange}
          goalType={selectedQuickGoal}
        />

        {/* Plan Summary - Aggiornamento Real-time */}
        <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-200">
          <h4 className="font-semibold text-slate-800 mb-3">Piano Calcolato</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Obiettivo:</span>
              <span className="font-medium">€{goalAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Tempo disponibile:</span>
              <span className="font-medium">{yearsToTarget} anni</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Versamento necessario:</span>
              <span className="font-medium text-emerald-600 text-lg">€{monthlyPayment}/mese</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={() => setShowAdvanced(true)}
            className="w-full px-4 py-3 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition-colors"
          >
            Vedi Simulazione Completa
          </button>
          
          <button
            onClick={() => {
              // RESET COMPLETO - mostra tutte e 3 le card
              setSelectedQuickGoal(null);
              setShowAdvanced(false);
              setChildAge(2);
              setTargetAge(18);
              setGoalAmount(30000);
              
              // Reset simulazione ai valori di default
              onUpdate({
                ...simulation,
                name: 'Piano per i Miei Figli',
                monthlyAmount: 250,
                duration: 16,
                strategy: 'moderato'
              });
              
              // Notifica parent del reset
              if (onAgeChange) {
                onAgeChange(2, 18, 30000, undefined);
              }
            }}
            className="w-full px-4 py-2 text-emerald-600 border border-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors"
          >
            Cambia Obiettivo
          </button>
        </div>
      </div>
    );
  }

  // Mostra i parametri avanzati
  return (
    <div className="space-y-6">
      {/* Back Button con RESET COMPLETO */}
      <button
        onClick={() => {
          // RESET COMPLETO SEMPRE - mostra tutte e 3 le card
          setSelectedQuickGoal(null);
          setShowAdvanced(false);
          setChildAge(2);
          setTargetAge(18);
          setGoalAmount(30000);
          
          // Reset simulazione ai valori di default
          onUpdate({
            ...simulation,
            name: 'Piano per i Miei Figli',
            monthlyAmount: 250,
            duration: 16,
            strategy: 'moderato'
          });
          
          // Notifica parent del reset
          if (onAgeChange) {
            onAgeChange(2, 18, 30000, undefined);
          }
        }}
        className="text-sm text-slate-600 hover:text-slate-800 mb-4"
      >
        ← Torna alle opzioni rapide
      </button>

      {/* Back to Quick Start */}
      <button
        onClick={() => setShowQuickStart(true)}
        className="text-sm text-emerald-600 hover:text-emerald-800 mb-4 flex items-center"
      >
        <Zap className="w-4 h-4 mr-1" />
        ← Torna ai Profili Rapidi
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

      {/* Strategy Selection FISSATA con INFO TASSI */}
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
                    {/* NUOVO: Info tasso */}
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
        
        {/* NUOVO: Note metodologiche */}
        <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <h4 className="text-sm font-semibold text-blue-800 mb-2">📊 Metodologia</h4>
          <div className="text-xs text-blue-700 space-y-1">
            <p><strong>Conservativo:</strong> Obbligazioni e fondi a basso rischio (3-5% annuo)</p>
            <p><strong>Moderato:</strong> Mix equilibrato azioni/obbligazioni (5-7% annuo)</p>
            <p><strong>Aggressivo:</strong> Prevalenza azionaria e mercati emergenti (7-10% annuo)</p>
            <p className="pt-1 border-t border-blue-300"><strong>Nota:</strong> I rendimenti sono stime basate su dati storici. I risultati effettivi possono variare.</p>
          </div>
        </div>
      </div>

      {/* Initial Amount */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">
          <Euro className="w-4 h-4 inline mr-1" />
          Capitale Iniziale (€)
        </label>
        <input
          type="number"
          value={simulation.initialAmount}
          onChange={(e) => onUpdate({ ...simulation, initialAmount: Number(e.target.value) })}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          min="0"
          step="100"
        />
        <p className="text-xs text-slate-500 mt-1">Quanto hai già messo da parte</p>
      </div>

      {/* Monthly Amount */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">
          <Euro className="w-4 h-4 inline mr-1" />
          Versamento Mensile (€)
        </label>
        <input
          type="number"
          value={simulation.monthlyAmount}
          onChange={(e) => onUpdate({ ...simulation, monthlyAmount: Number(e.target.value) })}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          min="50"
          step="50"
        />
        <div className="mt-2 text-xs text-slate-600">
          <div>All'anno: €{(simulation.monthlyAmount * 12).toLocaleString()}</div>
          <div>In {simulation.duration} anni: €{(simulation.monthlyAmount * 12 * simulation.duration).toLocaleString()}</div>
        </div>
      </div>

      {/* Duration */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">
          <Calendar className="w-4 h-4 inline mr-1" />
          Durata Piano (anni)
        </label>
        <div className="space-y-2">
          <input
            type="range"
            min="1"
            max="25"
            value={simulation.duration}
            onChange={(e) => onUpdate({ ...simulation, duration: Number(e.target.value) })}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-slate-600">
            <span>1 anno</span>
            <span className="font-medium text-emerald-600">{simulation.duration} anni</span>
            <span>25 anni</span>
          </div>
        </div>
      </div>

      {/* Expected Return */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">
          <TrendingUp className="w-4 h-4 inline mr-1" />
          Rendimento Atteso Annuo (%)
        </label>
        <div className="space-y-2">
          <input
            type="range"
            min="1"
            max="15"
            step="0.5"
            value={simulation.expectedReturn}
            onChange={(e) => onUpdate({ ...simulation, expectedReturn: Number(e.target.value) })}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-slate-600">
            <span>1%</span>
            <span className="font-medium text-teal-600">{simulation.expectedReturn}%</span>
            <span>15%</span>
          </div>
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
  );
};
