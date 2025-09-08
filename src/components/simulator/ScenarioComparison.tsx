import React from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { ScenarioComparison as ScenarioComparisonType } from '../../types/simulation.types';

interface ScenarioComparisonProps {
  scenarios: ScenarioComparisonType;
}

export const ScenarioComparison: React.FC<ScenarioComparisonProps> = ({ scenarios }) => {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('it-IT', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const scenarioData = [
    {
      name: 'Pessimistico',
      valore: scenarios.pessimistic.finalValue,
      investito: scenarios.pessimistic.totalInvested,
      guadagno: scenarios.pessimistic.totalGain,
      icon: TrendingDown,
      color: '#ef4444',
      bgColor: 'from-red-500 to-red-600'
    },
    {
      name: 'Realistico',
      valore: scenarios.realistic.finalValue,
      investito: scenarios.realistic.totalInvested,
      guadagno: scenarios.realistic.totalGain,
      icon: Minus,
      color: '#10b981',
      bgColor: 'from-emerald-500 to-teal-600'
    },
    {
      name: 'Ottimistico',
      valore: scenarios.optimistic.finalValue,
      investito: scenarios.optimistic.totalInvested,
      guadagno: scenarios.optimistic.totalGain,
      icon: TrendingUp,
      color: '#3b82f6',
      bgColor: 'from-blue-500 to-indigo-600'
    }
  ];

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h3 className="text-xl font-semibold text-slate-800 mb-2">
          Confronto Scenari di Mercato
        </h3>
        <p className="text-slate-600 text-sm mb-4">
          Vediamo cosa succederebbe ai tuoi investimenti in 3 situazioni diverse di mercato
        </p>
        
        {/* Spiegazione Semplice */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 mb-6 border border-blue-200">
          <h4 className="font-semibold text-slate-800 mb-3 flex items-center">
            💡 Come Funzionano i 3 Scenari
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
            <div className="flex items-start space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full mt-1 flex-shrink-0"></div>
              <div>
                <p className="font-medium text-slate-700">Pessimistico</p>
                <p className="text-slate-600">Mercato difficile: -2% dal tuo rendimento</p>
              </div>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-3 h-3 bg-emerald-500 rounded-full mt-1 flex-shrink-0"></div>
              <div>
                <p className="font-medium text-slate-700">Realistico</p>
                <p className="text-slate-600">La tua simulazione originale</p>
              </div>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full mt-1 flex-shrink-0"></div>
              <div>
                <p className="font-medium text-slate-700">Ottimistico</p>
                <p className="text-slate-600">Mercato favorevole: +2% dal tuo rendimento</p>
              </div>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-blue-200">
            <p className="text-xs text-slate-600 italic">
              🎯 <strong>Perché è utile:</strong> Ti prepara mentalmente a diverse possibilità e mostra che il PAC funziona sempre!
            </p>
          </div>
        </div>
      </motion.div>

      {/* Scenario Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {scenarioData.map((scenario, index) => {
          const IconComponent = scenario.icon;
          return (
            <motion.div
              key={scenario.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`bg-gradient-to-br ${scenario.bgColor} rounded-xl p-4 text-white`}
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold">{scenario.name}</h4>
                <IconComponent className="w-5 h-5" />
              </div>
              
              <div className="space-y-2">
                <div>
                  <p className="text-xs opacity-80">Valore Finale</p>
                  <p className="text-lg font-bold">{formatCurrency(scenario.valore)}</p>
                </div>
                <div>
                  <p className="text-xs opacity-80">Guadagno</p>
                  <p className="text-sm font-medium">{formatCurrency(scenario.guadagno)}</p>
                </div>
                <div>
                  <p className="text-xs opacity-80">Rendimento</p>
                  <p className="text-sm font-medium">
                    {((scenario.guadagno / scenario.investito) * 100).toFixed(1)}%
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Comparison Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="h-64"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={scenarioData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis 
              dataKey="name"
              stroke="#64748b"
              tick={{ fill: '#64748b' }}
            />
            <YAxis
              stroke="#64748b"
              tick={{ fill: '#64748b' }}
              tickFormatter={(value) => `€${(value / 1000).toFixed(0)}k`}
            />
            <Tooltip
              formatter={(value: number, name: string) => [
                formatCurrency(value),
                name === 'investito' ? 'Investito' : name === 'valore' ? 'Valore Finale' : 'Guadagno'
              ]}
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e2e8f0',
                borderRadius: '8px'
              }}
            />
            <Legend />
            <Bar dataKey="investito" fill="#64748b" name="Investito" />
            <Bar dataKey="guadagno" fill="#10b981" name="Guadagno" />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Analysis */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="mt-6 bg-slate-50 rounded-lg p-4"
      >
        <h4 className="font-semibold text-slate-800 mb-2">📊 Analisi Comparativa</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-600">
          <div>
            <strong>Range di variazione:</strong> La differenza tra scenario ottimistico e pessimistico 
            è di {formatCurrency(scenarios.optimistic.finalValue - scenarios.pessimistic.finalValue)}, 
            evidenziando l'importanza della diversificazione.
          </div>
          <div>
            <strong>Protezione dal ribasso:</strong> Anche nello scenario pessimistico, 
            il piano PAC garantisce comunque una crescita del patrimonio grazie alla disciplina dell'investimento costante.
          </div>
        </div>
      </motion.div>
    </div>
  );
};