import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Euro, Calendar, TrendingUp, Shield, GraduationCap, Home, Plane, Baby, Heart } from 'lucide-react';
import { PACSimulation } from '../../types/simulation.types';
import { getStrategyDefaults } from '../../utils/pacCalculations';

interface ParameterInputsProps {
  simulation: PACSimulation;
  onUpdate: (simulation: PACSimulation) => void;
}

interface FamilyGoal {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  targetAmount: number;
  suggestedYears: number;
  color: string;
  bgColor: string;
}

export const ParameterInputs: React.FC<ParameterInputsProps> = ({ simulation, onUpdate }) => {
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);
  const [childAge, setChildAge] = useState(8);

  const familyGoals: FamilyGoal[] = [
    {
      id: 'university_it',
      name: 'Università Italia',
      description: 'Laurea triennale + magistrale in Italia',
      icon: GraduationCap,
      targetAmount: 30000,
      suggestedYears: 18, // Età target
      color: 'blue',
      bgColor: 'from-blue-50 to-indigo-50'
    },
    {
      id: 'university_abroad',
      name: 'Università Estero',
      description: 'Studi universitari in Europa o USA',
      icon: GraduationCap,
      targetAmount: 80000,
      suggestedYears: 18,
      color: 'purple',
      bgColor: 'from-purple-50 to-indigo-50'
    },
    {
      id: 'house_deposit',
      name: 'Prima Casa',
      description: 'Anticipo per mutuo prima casa',
      icon: Home,
      targetAmount: 50000,
      suggestedYears: 25,
      color: 'green',
      bgColor: 'from-green-50 to-emerald-50'
    },
    {
      id: 'study_abroad',
      name: 'Anno all\'Estero',
      description: 'Erasmus, master o esperienze formative',
      icon: Plane,
      targetAmount: 15000,
      suggestedYears: 20,
      color: 'orange',
      bgColor: 'from-orange-50 to-amber-50'
    },
    {
      id: 'safety_net',
      name: 'Cuscinetto Sicurezza',
      description: 'Capitale disponibile a 18 anni',
      icon: Heart,
      targetAmount: 25000,
      suggestedYears: 18,
      color: 'rose',
      bgColor: 'from-rose-50 to-pink-50'
    }
  ];

  const handleGoalSelection = (goal: FamilyGoal) => {
    setSelectedGoal(goal.id);
    
    const yearsToTarget = goal.suggestedYears - childAge;
    const monthsToTarget = yearsToTarget * 12;
    const suggestedMonthly = Math.round(goal.targetAmount / monthsToTarget);

    // Auto-popola i campi della simulazione
    onUpdate({
      ...simulation,
      name: `${goal.name} - Piano Famiglia`,
      duration: yearsToTarget,
      monthlyAmount: Math.max(suggestedMonthly, 50), // Minimo 50€
      // Suggerisci strategia basata su durata
      strategy: yearsToTarget > 15 ? 'aggressivo' : yearsToTarget > 8 ? 'moderato' : 'conservativo'
    });
  };

  const handleStrategyChange = (strategy: PACSimulation['strategy']) => {
    const defaults = getStrategyDefaults(strategy);
    onUpdate({
      ...simulation,
      strategy,
      ...defaults
    });
  };

  const strategies = [
    {
      value: 'conservativo',
      label: 'Conservativo',
      description: 'Basso rischio, rendimenti stabili',
      color: 'emerald',
      icon: Shield
    },
    {
      value: 'moderato',
      label: 'Moderato',
      description: 'Equilibrio rischio-rendimento',
      color: 'teal',
      icon: TrendingUp
    },
    {
      value: 'aggressivo',
      label: 'Aggressivo',
      description: 'Alto potenziale, maggiore volatilità',
      color: 'red',
      icon: TrendingUp
    }
  ];

  return (
    <div className="space-y-6">
      {/* Family Goal Selector */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-3">
          <Baby className="w-4 h-4 inline mr-1" />
          Obiettivo per tuo figlio
        </label>
        
        {/* Child Age Input */}
        <div className="mb-4 p-3 bg-slate-50 rounded-lg">
          <label className="block text-xs font-medium text-slate-600 mb-2">
            Età attuale del bambino
          </label>
          <input
            type="number"
            min="0"
            max="17"
            value={childAge}
            onChange={(e) => setChildAge(Number(e.target.value))}
            className="w-20 px-2 py-1 border border-slate-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
          <span className="text-xs text-slate-500 ml-2">anni</span>
        </div>

        <div className="space-y-3">
          {familyGoals.map((goal) => {
            const IconComponent = goal.icon;
            const yearsToTarget = goal.suggestedYears - childAge;
            const isViable = yearsToTarget > 0;
            
            return (
              <motion.div
                key={goal.id}
                whileHover={{ scale: isViable ? 1.02 : 1 }}
                className={`p-4 rounded-lg border-2 transition-all ${
                  selectedGoal === goal.id
                    ? `border-${goal.color}-500 bg-gradient-to-r ${goal.bgColor}`
                    : isViable
                    ? `border-slate-200 hover:border-${goal.color}-300 cursor-pointer`
                    : 'border-slate-200 opacity-50 cursor-not-allowed'
                }`}
                onClick={() => isViable && handleGoalSelection(goal)}
              >
                <div className="flex items-start">
                  <IconComponent className={`w-6 h-6 text-${goal.color}-600 mr-3 mt-1`} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-semibold text-slate-800">{goal.name}</h3>
                      <span className="text-sm font-medium text-slate-600">
                        €{goal.targetAmount.toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 mb-2">{goal.description}</p>
                    {isViable ? (
                      <div className="text-xs text-slate-500">
                        Obiettivo in {yearsToTarget} anni • ~€{Math.round(goal.targetAmount / (yearsToTarget * 12))}/mese
                      </div>
                    ) : (
                      <div className="text-xs text-red-500">
                        Il bambino è troppo grande per questo obiettivo
                      </div>
                    )}
                  </div>
                  <div className={`w-4 h-4 rounded-full border-2 mt-1 ${
                    selectedGoal === goal.id
                      ? `border-${goal.color}-500 bg-${goal.color}-500`
                      : 'border-slate-300'
                  }`} />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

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

      {/* Strategy Selection */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-3">
          Approccio di Investimento
        </label>
        <div className="space-y-2">
          {strategies.map((strategy) => {
            const IconComponent = strategy.icon;
            return (
              <motion.div
                key={strategy.value}
                whileHover={{ scale: 1.02 }}
                className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                  simulation.strategy === strategy.value
                    ? `border-${strategy.color}-500 bg-${strategy.color}-50`
                    : 'border-slate-200 hover:border-slate-300'
                }`}
                onClick={() => handleStrategyChange(strategy.value as PACSimulation['strategy'])}
              >
                <div className="flex items-center">
                  <IconComponent className={`w-5 h-5 text-${strategy.color}-600 mr-3`} />
                  <div className="flex-1">
                    <div className="font-medium text-slate-800">{strategy.label}</div>
                    <div className="text-sm text-slate-600">{strategy.description}</div>
                  </div>
                  <div className={`w-4 h-4 rounded-full border-2 ${
                    simulation.strategy === strategy.value
                      ? `border-${strategy.color}-500 bg-${strategy.color}-500`
                      : 'border-slate-300'
                  }`} />
                </div>
              </motion.div>
            );
          })}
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
        <p className="text-xs text-slate-500 mt-1">
          Fino a quando il bambino avrà {childAge + simulation.duration} anni
        </p>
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
