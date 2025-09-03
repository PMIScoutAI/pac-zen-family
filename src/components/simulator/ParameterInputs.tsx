import React from 'react';
import { motion } from 'framer-motion';
import { Euro, Calendar, TrendingUp, Shield } from 'lucide-react';
import { PACSimulation } from '../../types/simulation.types';
import { getStrategyDefaults } from '../../utils/pacCalculations';

interface ParameterInputsProps {
  simulation: PACSimulation;
  onUpdate: (simulation: PACSimulation) => void;
}

export const ParameterInputs: React.FC<ParameterInputsProps> = ({ simulation, onUpdate }) => {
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
      color: 'orange',
      icon: TrendingUp
    }
  ];

  return (
    <div className="space-y-6">
      {/* Simulation Name */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">
          Nome Simulazione
        </label>
        <input
          type="text"
          value={simulation.name}
          onChange={(e) => onUpdate({ ...simulation, name: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          placeholder="Es. Pensione Serena"
        />
      </div>

      {/* Strategy Selection */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-3">
          Strategia di Investimento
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
        <p className="text-xs text-slate-500 mt-1">Importo con cui inizi l'investimento</p>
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
          <div>Annuale: €{(simulation.monthlyAmount * 12).toLocaleString()}</div>
          <div>In {simulation.duration} anni: €{(simulation.monthlyAmount * 12 * simulation.duration).toLocaleString()}</div>
        </div>
      </div>

      {/* Duration */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">
          <Calendar className="w-4 h-4 inline mr-1" />
          Durata Investimento (anni)
        </label>
        <div className="space-y-2">
          <input
            type="range"
            min="1"
            max="40"
            value={simulation.duration}
            onChange={(e) => onUpdate({ ...simulation, duration: Number(e.target.value) })}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-slate-600">
            <span>1 anno</span>
            <span className="font-medium text-emerald-600">{simulation.duration} anni</span>
            <span>40 anni</span>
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
          Considera l'erosione del potere d'acquisto nel tempo
        </p>
      </div>
    </div>
  );
};