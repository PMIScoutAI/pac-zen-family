// AGGIUNGERE questo codice all'inizio di ParameterInputs.tsx

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Euro, Calendar, TrendingUp, Shield, GraduationCap, Home, Heart, Settings, Minus, Plus, Clock, Target, Zap } from 'lucide-react';
import { PACSimulation } from '../../types/simulation.types';
import { getStrategyDefaults } from '../../utils/pacCalculations';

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

// MODIFICARE: ParameterInputs component - aggiungere state per Quick Start
export const ParameterInputs: React.FC<ParameterInputsProps> = ({ simulation, onUpdate, onAgeChange }) => {
  const [selectedQuickGoal, setSelectedQuickGoal] = useState<QuickGoal | null>(null);
  const [childAge, setChildAge] = useState(2); // CAMBIATO: da 8 a 2 anni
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
      childAge: scenario.defaults.childAge,
      targetAge: scenario.defaults.targetAge,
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

  // Se mostra Quick Start
  if (showQuickStart) {
    return (
      <QuickStartWidget
        onQuickStart={handleQuickStart}
        onSkip={() => setShowQuickStart(false)}
      />
    );
  }

  // Resto del codice ParameterInputs RIMANE UGUALE
  // ... tutto il codice esistente per quick goals, advanced params, etc.

  // AGGIUNGERE solo questo bottone in cima alla sezione advanced:
  const backToQuickStartButton = (
    <button
      onClick={() => {
        setShowQuickStart(true);
        setSelectedQuickGoal(null);
        setShowAdvanced(false);
        // Reset ai nuovi default
        setChildAge(2);
        setTargetAge(18);
        setGoalAmount(30000);
      }}
      className="text-sm text-emerald-600 hover:text-emerald-800 mb-4 flex items-center"
    >
      <Zap className="w-4 h-4 mr-1" />
      ← Torna ai Profili Rapidi
    </button>
  );

  // Il resto del tuo codice esistente rimane identico...
  // Solo aggiungi {backToQuickStartButton} prima del primo input quando showAdvanced=true
}
