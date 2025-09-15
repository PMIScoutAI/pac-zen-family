import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Euro, Calendar, TrendingUp, Shield, GraduationCap, Home, Heart, Settings } from 'lucide-react';
import { PACSimulation } from '../../types/simulation.types';
import { getStrategyDefaults } from '../../utils/pacCalculations';

interface ParameterInputsProps {
  simulation: PACSimulation;
  onUpdate: (simulation: PACSimulation) => void;
}

type QuickGoal = 'university' | 'house' | 'general' | 'custom';

export const ParameterInputs: React.FC<ParameterInputsProps> = ({ simulation, onUpdate }) => {
  const [selectedQuickGoal, setSelectedQuickGoal] = useState<QuickGoal | null>(null);
  const [childAge, setChildAge] = useState(8);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const quickGoals = [
    {
      id: 'university' as QuickGoal,
      title: 'Università',
      subtitle: '€30k-80k',
      description: 'Garantire gli studi universitari',
      icon: GraduationCap,
      color: 'blue',
      bgColor: 'from-blue-500 to-indigo-600',
      targets: [
        { name: 'Università Italia', amount: 30000 },
        { name: 'Università Estero', amount: 80000 }
      ]
    },
    {
      id: 'house' as QuickGoal,
      title: 'Casa',
      subtitle: '€50k+',
      description: 'Anticipo per la prima casa',
      icon: Home,
      color: 'green',
      bgColor: 'from-green-500 to-emerald-600',
      targets: [
        { name: 'Anticipo Casa', amount: 50000 }
      ]
    },
    {
      id: 'general' as QuickGoal,
      title: 'Sicurezza Generale',
      subtitle: 'Aiutami a decidere',
      description: 'Un capitale per ogni evenienza',
      icon: Heart,
      color: 'purple',
      bgColor: 'from-purple-500 to-pink-600',
      targets: [
        { name: 'Cuscinetto Famiglia', amount: 25000 }
      ]
    }
  ];

  const handleQuickGoalSelect = (goalId: QuickGoal) => {
    setSelectedQuickGoal(goalId);
    
    const goal = quickGoals.find(g => g.id === goalId);
    if (!goal) return;

    const targetAge = goalId === 'house' ? 25 : 18;
    const yearsToTarget = targetAge - childAge;
    const targetAmount = goal.targets[0].amount;
    const monthsToTarget = yearsToTarget * 12;
    const suggestedMonthly = Math.round(targetAmount / monthsToTarget);

    onUpdate({
      ...simulation,
      name: `${goal.targets[0].name} - Piano Famiglia`,
      duration: yearsToTarget,
      monthlyAmount: Math.max(suggestedMonthly, 50),
      strategy: yearsToTarget > 15 ? 'aggressivo' : yearsToTarget > 8 ? 'moderato' : 'conservativo'
    });
  };

  const handleCustomSelect = () => {
    setSelectedQuickGoal('custom');
    setShowAdvanced(true);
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

  const handleStrategyChange = (strategy: PACSimulation['strategy']) => {
    const defaults = getStrategyDefaults(strategy);
    onUpdate({
      ...simulation,
      strategy,
      ...defaults
    });
  };

  // Se non è stato selezionato nessun goal, mostra la selezione rapida
  if (!selectedQuickGoal) {
    return (
      <div className="space-y-6">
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

  // Se è stata fatta una selezione, mostra il setup rapido
  if (selectedQuickGoal !== 'custom' && !showAdvanced) {
    const selectedGoalData = quickGoals.find(g => g.id === selectedQuickGoal);
    if (!selectedGoalData) return null;

    const targetAge = selectedQuickGoal === 'house' ? 25 : 18;
    const yearsToTarget = Math.max(1, targetAge - childAge);
    const targetAmount = selectedGoalData.targets[0].amount;
    const suggestedMonthly = Math.round(targetAmount / (yearsToTarget * 12));

    return (
      <div className="space-y-6">
        {/* Goal Header */}
        <div className={`p-4 rounded-xl bg-gradient-to-r ${selectedGoalData.bgColor} text-white`}>
          <div className="flex items-center mb-2">
            <selectedGoalData.icon className="w-6 h-6 mr-2" />
            <h3 className="font-semibold">{selectedGoalData.targets[0].name}</h3>
          </div>
          <p className="text-sm opacity-90">{selectedGoalData.description}</p>
        </div>

        {/* Child Age */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Età attuale di tuo figlio
          </label>
          <input
            type="number"
            min="0"
            max="17"
            value={childAge}
            onChange={(e) => {
              const newAge = Number(e.target.value);
              setChildAge(newAge);
              const newYears = Math.max(1, targetAge - newAge);
              const newMonthly = Math.round(targetAmount / (newYears * 12));
              onUpdate({
                ...simulation,
                duration: newYears,
                monthlyAmount: Math.max(newMonthly, 50)
              });
            }}
            className="w-24 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <span className="text-sm text-slate-500 ml-2">anni</span>
        </div>

        {/* Plan Summary */}
        <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-200">
          <h4 className="font-semibold text-slate-800 mb-3">Piano Suggerito</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Obiettivo:</span>
              <span className="font-medium">{targetAmount.toLocaleString()} €</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Tempo disponibile:</span>
              <span className="font-medium">{yearsToTarget} anni</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Versamento mensile:</span>
              <span className="font-medium text-emerald-600">{Math.max(suggestedMonthly, 50)} €/mese</span>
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
            onClick={() => setSelectedQuickGoal(null)}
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
      {/* Back Button */}
      <button
        onClick={() => {
          if (selectedQuickGoal === 'custom') {
            setSelectedQuickGoal(null);
            setShowAdvanced(false);
          } else {
            setShowAdvanced(false);
          }
        }}
        className="text-sm text-slate-600 hover:text-slate-800 mb-4"
      >
        ← Torna alle opzioni rapide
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
