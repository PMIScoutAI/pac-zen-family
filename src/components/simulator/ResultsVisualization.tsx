import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { TrendingUp, DollarSign, Target, Clock, GraduationCap, Calendar, Baby, Gift } from 'lucide-react';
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

  // Calcola milestone familiari (assumendo età iniziale di 8 anni per demo)
  const currentChildAge = 8;
  const milestones = [
    { age: 14, event: 'Scuola Media', icon: '📚', year: 6 },
    { age: 18, event: 'Diploma', icon: '🎓', year: 10 },
    { age: 21, event: 'Laurea Triennale', icon: '🎓', year: 13 },
    { age: 25, event: 'Indipendenza', icon: '🏠', year: 17 }
  ].filter(m => m.year <= simulation.duration);

  // Calcola inflazione sui costi
  const inflationAdjustedValue = result.finalValue / Math.pow(1 + simulation.inflationRate / 100, simulation.duration);
  const futureGoalCost = 30000 * Math.pow(1 + simulation.inflationRate / 100, simulation.duration); // Es. università

  return (
    <div className="space-y-6">
      {/* Key Metrics - Family Oriented */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl p-4 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-emerald-100 text-sm">Capitale per tuo Figlio</p>
              <p className="text-xl font-bold">{formatCurrency(result.finalValue)}</p>
            </div>
            <Gift className="w-8 h-8 text-emerald-200" />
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
              <p className="text-teal-100 text-sm">Totale Versato</p>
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
              <p className="text-cyan-100 text-sm">Crescita Extra</p>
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
              <p className="text-blue-100 text-sm">Anni al Traguardo</p>
              <p className="text-xl font-bold">{simulation.duration}</p>
            </div>
            <Clock className="w-8 h-8 text-blue-200" />
          </div>
        </motion.div>
      </div>

      {/* Timeline Familiare */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100"
      >
        <h3 className="text-xl font-semibold text-slate-800 mb-6 flex items-center">
          <Calendar className="w-6 h-6 text-emerald-600 mr-2" />
          Timeline del Futuro di tuo Figlio
        </h3>
        
        <div className="relative">
          {/* Timeline Line */}
          <div className="absolute left-8 top-8 bottom-8 w-0.5 bg-emerald-200"></div>
          
          <div className="space-y-6">
            {/* Milestone Oggi */}
            <div className="flex items-start">
              <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-sm relative z-10">
                OGGI
              </div>
              <div className="ml-4 pt-2">
                <h4 className="font-semibold text-slate-800">Inizi il Piano Famiglia</h4>
                <p className="text-slate-600 text-sm">
                  Tuo figlio ha {currentChildAge} anni • Capitale iniziale: {formatCurrency(simulation.initialAmount)}
                </p>
              </div>
            </div>

            {/* Milestone Intermedi */}
            {milestones.map((milestone, index) => (
              <div key={milestone.age} className="flex items-start">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-2xl relative z-10">
                  {milestone.icon}
                </div>
                <div className="ml-4 pt-2">
                  <h4 className="font-semibold text-slate-800">
                    {milestone.event} - {milestone.age} anni
                  </h4>
                  <p className="text-slate-600 text-sm">
                    Anno {milestone.year} • Capitale accumulato: {formatCurrency(result.yearlyBreakdown[milestone.year - 1]?.value || 0)}
                  </p>
                </div>
              </div>
            ))}

            {/* Milestone Finale */}
            <div className="flex items-start">
              <div className="w-16 h-16 bg-gradient-to-br from-gold-500 to-yellow-600 rounded-full flex items-center justify-center text-2xl relative z-10">
                🎯
              </div>
              <div className="ml-4 pt-2">
                <h4 className="font-semibold text-slate-800">
                  Obiettivo Raggiunto - {currentChildAge + simulation.duration} anni
                </h4>
                <p className="text-slate-600 text-sm">
                  Anno {simulation.duration} • Capitale finale: {formatCurrency(result.finalValue)}
                </p>
                <p className="text-emerald-600 text-sm font-medium">
                  Il futuro di tuo figlio è al sicuro!
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Confronto Costi Reali */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100"
      >
        <h3 className="text-xl font-semibold text-slate-800 mb-6">💰 Costi Reali vs. Piano</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
            <h4 className="font-semibold text-slate-800 mb-2">Università Oggi</h4>
            <p className="text-2xl font-bold text-orange-600">€30.000</p>
            <p className="text-sm text-slate-600">Costo attuale triennale + magistrale</p>
          </div>
          
          <div className="bg-red-50 rounded-lg p-4 border border-red-200">
            <h4 className="font-semibold text-slate-800 mb-2">Università tra {simulation.duration} anni</h4>
            <p className="text-2xl font-bold text-red-600">{formatCurrency(futureGoalCost)}</p>
            <p className="text-sm text-slate-600">
              Con inflazione {simulation.inflationRate}% annua
            </p>
          </div>
        </div>

        <div className="mt-4 p-4 bg-emerald-50 rounded-lg border border-emerald-200">
          <h4 className="font-semibold text-emerald-800 mb-2">Il Tuo Piano</h4>
          <p className="text-2xl font-bold text-emerald-600">{formatCurrency(result.finalValue)}</p>
          <p className="text-sm text-slate-600">
            {result.finalValue >= futureGoalCost 
              ? `✅ Copre l'obiettivo con ${formatCurrency(result.finalValue - futureGoalCost)} di margine!`
              : `⚠️ Mancano ${formatCurrency(futureGoalCost - result.finalValue)} per coprire completamente l'obiettivo`
            }
          </p>
        </div>
      </motion.div>

      {/* Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100"
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-slate-800">Crescita del Patrimonio nel Tempo</h3>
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
                    name === 'invested' ? 'Versato' : name === 'value' ? 'Valore Totale' : 'Crescita'
                  ]}
                  labelFormatter={(label) => `Anno ${label} (Figlio avrà ${currentChildAge + Number(label)} anni)`}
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
                    name === 'invested' ? 'Versato' : name === 'gain' ? 'Crescita' : 'Valore'
                  ]}
                  labelFormatter={(label) => `Anno ${label} (Figlio avrà ${currentChildAge + Number(label)} anni)`}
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

      {/* Insights Familiari */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-6 border border-emerald-200"
      >
        <h3 className="text-lg font-semibold text-slate-800 mb-4">🏆 Il Tuo Piano in Numeri</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-slate-600">
              <strong>Versamento mensile:</strong> Solo {formatCurrency(simulation.monthlyAmount)} al mese 
              per {simulation.duration} anni costruisce il futuro di tuo figlio.
            </p>
          </div>
          <div>
            <p className="text-slate-600">
              <strong>Crescita del tempo:</strong> L'interesse composto farà crescere i tuoi risparmi 
              di {formatCurrency(monthlyGain)} extra ogni mese in media.
            </p>
          </div>
          <div>
            <p className="text-slate-600">
              <strong>Potere d'acquisto:</strong> Considerando l'inflazione, 
              avrai un potere d'acquisto di {formatCurrency(inflationAdjustedValue)} in euro di oggi.
            </p>
          </div>
          <div>
            <p className="text-slate-600">
              <strong>Risultato finale:</strong> La tua costanza trasforma {formatCurrency(result.totalInvested)} 
              in {formatCurrency(result.finalValue)} - {((result.finalValue / result.totalInvested)).toFixed(1)}x il capitale iniziale!
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
