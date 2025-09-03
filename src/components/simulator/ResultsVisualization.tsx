import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { TrendingUp, DollarSign, Target, Clock } from 'lucide-react';
import { SimulationResult, PACSimulation } from '../../types/simulation.types';

interface ResultsVisualizationProps {
  result: SimulationResult;
  simulation: PACSimulation;
}

export const ResultsVisualization: React.FC<ResultsVisualizationProps> = ({ result, simulation }) => {
  const [chartView, setChartView] = useState<'line' | 'bar'>('line');

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('it-IT', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const gainPercentage = ((result.totalGain / result.totalInvested) * 100);
  const monthlyGain = result.totalGain / (simulation.duration * 12);

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl p-4 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-emerald-100 text-sm">Valore Finale</p>
              <p className="text-xl font-bold">{formatCurrency(result.finalValue)}</p>
            </div>
            <Target className="w-8 h-8 text-emerald-200" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-teal-500 to-cyan-600 rounded-xl p-4 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-teal-100 text-sm">Totale Investito</p>
              <p className="text-xl font-bold">{formatCurrency(result.totalInvested)}</p>
            </div>
            <DollarSign className="w-8 h-8 text-teal-200" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl p-4 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-cyan-100 text-sm">Guadagno Totale</p>
              <p className="text-xl font-bold">{formatCurrency(result.totalGain)}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-cyan-200" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl p-4 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Rendimento</p>
              <p className="text-xl font-bold">{gainPercentage.toFixed(1)}%</p>
            </div>
            <Clock className="w-8 h-8 text-blue-200" />
          </div>
        </motion.div>
      </div>

      {/* Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100"
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-slate-800">Crescita del Patrimonio</h3>
          <div className="flex bg-slate-100 rounded-lg p-1">
            <button
              onClick={() => setChartView('line')}
              className={`px-3 py-1 rounded text-sm transition-colors ${
                chartView === 'line'
                  ? 'bg-emerald-500 text-white'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              Linea
            </button>
            <button
              onClick={() => setChartView('bar')}
              className={`px-3 py-1 rounded text-sm transition-colors ${
                chartView === 'bar'
                  ? 'bg-emerald-500 text-white'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              Barre
            </button>
          </div>
        </div>

        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            {chartView === 'line' ? (
              <LineChart data={result.yearlyBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis 
                  dataKey="year" 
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
                    name === 'invested' ? 'Investito' : name === 'value' ? 'Valore' : 'Guadagno'
                  ]}
                  labelFormatter={(label) => `Anno ${label}`}
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px'
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="invested"
                  stroke="#64748b"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={{ fill: '#64748b', strokeWidth: 2, r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ fill: '#10b981', strokeWidth: 2, r: 5 }}
                />
              </LineChart>
            ) : (
              <BarChart data={result.yearlyBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis 
                  dataKey="year" 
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
                    name === 'invested' ? 'Investito' : name === 'gain' ? 'Guadagno' : 'Valore'
                  ]}
                  labelFormatter={(label) => `Anno ${label}`}
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="invested" fill="#64748b" />
                <Bar dataKey="gain" fill="#10b981" />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Insights */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-6 border border-emerald-200"
      >
        <h3 className="text-lg font-semibold text-slate-800 mb-4">💡 Insights della Simulazione</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-slate-600">
              <strong>Potere dell'interesse composto:</strong> Il {((result.finalValue - result.totalInvested) / result.totalInvested * 100).toFixed(1)}% 
              del valore finale deriva dalla crescita composta degli investimenti.
            </p>
          </div>
          <div>
            <p className="text-slate-600">
              <strong>Guadagno mensile medio:</strong> {formatCurrency(monthlyGain)} al mese 
              oltre ai versamenti effettuati.
            </p>
          </div>
          <div>
            <p className="text-slate-600">
              <strong>Valore reale:</strong> Considerando l'inflazione del {simulation.inflationRate}%, 
              il potere d'acquisto finale sarà di circa {formatCurrency(result.finalValue / Math.pow(1 + simulation.inflationRate / 100, simulation.duration))}.
            </p>
          </div>
          <div>
            <p className="text-slate-600">
              <strong>Disciplina premiata:</strong> La costanza nei versamenti per {simulation.duration} anni 
              genera un patrimonio {((result.finalValue / result.totalInvested)).toFixed(1)}x superiore a quanto investito.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};