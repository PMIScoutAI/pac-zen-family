import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Target, Clock, Gift, ChevronDown, ChevronUp } from 'lucide-react';
import { SimulationResult, PACSimulation } from '../../types/simulation.types';

interface ResultsVisualizationProps {
  result: SimulationResult;
  simulation: PACSimulation;
}

export const ResultsVisualization: React.FC<ResultsVisualizationProps> = ({ result, simulation }) => {
  const [showDetails, setShowDetails] = useState(false);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('it-IT', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  // Calcola milestone semplificati
  const currentChildAge = 8;
  const finalAge = currentChildAge + simulation.duration;
  const midPointYear = Math.floor(simulation.duration / 2);
  const midPointAge = currentChildAge + midPointYear;
  const midPointValue = result.yearlyBreakdown[midPointYear]?.value || 0;

  // Determina se il piano è sufficiente (assumendo obiettivo università)
  const estimatedGoal = 30000;
  const isGoalMet = result.finalValue >= estimatedGoal;
  const surplus = result.finalValue - estimatedGoal;

  return (
    <div className="space-y-6">
      {/* Hero Result */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-700 rounded-2xl p-8 text-white text-center"
      >
        <div className="mb-4">
          <Gift className="w-16 h-16 mx-auto mb-4 opacity-90" />
          <h2 className="text-2xl md:text-3xl font-bold mb-2">
            {formatCurrency(result.finalValue)}
          </h2>
          <p className="text-emerald-100 text-lg">
            Il regalo per il futuro di tuo figlio
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-6">
          <div className="text-center">
            <div className="text-xl font-bold">{formatCurrency(simulation.monthlyAmount)}</div>
            <div className="text-emerald-200 text-sm">al mese</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-bold">{simulation.duration} anni</div>
            <div className="text-emerald-200 text-sm">di impegno</div>
          </div>
        </div>

        {/* Success Indicator */}
        <div className={`mt-6 p-4 rounded-xl ${isGoalMet ? 'bg-white/20' : 'bg-yellow-500/20'}`}>
          <div className="text-sm font-medium">
            {isGoalMet 
              ? `✅ Obiettivo raggiunto con ${formatCurrency(surplus)} di margine!`
              : `⚠️ Considera di aumentare il versamento mensile`
            }
          </div>
        </div>
      </motion.div>

      {/* Timeline Semplificata */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100"
      >
        <h3 className="text-xl font-semibold text-slate-800 mb-6 text-center">
          Il Viaggio di tuo Figlio
        </h3>
        
        <div className="relative">
          {/* Timeline Line */}
          <div className="absolute left-1/2 transform -translate-x-0.5 top-8 bottom-8 w-0.5 bg-emerald-200 hidden md:block"></div>
          
          <div className="space-y-8 md:space-y-12">
            {/* Oggi */}
            <div className="flex flex-col md:flex-row items-center text-center md:text-left">
              <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold mb-4 md:mb-0 md:mr-6">
                OGGI
              </div>
              <div>
                <h4 className="font-semibold text-slate-800 text-lg">
                  Inizi il Piano - {currentChildAge} anni
                </h4>
                <p className="text-slate-600">
                  Primo versamento: {formatCurrency(simulation.monthlyAmount)}
                </p>
              </div>
            </div>

            {/* Metà percorso */}
            <div className="flex flex-col md:flex-row items-center text-center md:text-left md:flex-row-reverse">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-2xl mb-4 md:mb-0 md:ml-6">
                📚
              </div>
              <div>
                <h4 className="font-semibold text-slate-800 text-lg">
                  A Metà Strada - {midPointAge} anni
                </h4>
                <p className="text-slate-600">
                  Capitale accumulato: {formatCurrency(midPointValue)}
                </p>
              </div>
            </div>

            {/* Obiettivo */}
            <div className="flex flex-col md:flex-row items-center text-center md:text-left">
              <div className="w-20 h-20 bg-gradient-to-br from-amber-500 to-orange-600 rounded-full flex items-center justify-center text-white text-2xl mb-4 md:mb-0 md:mr-6">
                🎯
              </div>
              <div>
                <h4 className="font-semibold text-slate-800 text-lg">
                  Obiettivo Raggiunto - {finalAge} anni
                </h4>
                <p className="text-slate-600">
                  Capitale finale: {formatCurrency(result.finalValue)}
                </p>
                <p className="text-emerald-600 font-medium">
                  Pronto per l'università!
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Chart Semplificato */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100"
      >
        <h3 className="text-xl font-semibold text-slate-800 mb-6 text-center">
          Come Cresce il Capitale
        </h3>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={result.yearlyBreakdown}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis 
                dataKey="year" 
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 12 }}
              />
              <YAxis 
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickFormatter={(value) => `€${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(value: number, name: string) => [
                  formatCurrency(value),
                  name === 'invested' ? 'Versato' : 'Valore Totale'
                ]}
                labelFormatter={(label) => `Anno ${label}`}
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
              <Line
                type="monotone"
                dataKey="invested"
                stroke="#64748b"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
                name="invested"
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#10b981"
                strokeWidth={4}
                dot={false}
                name="value"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 flex justify-center space-x-6 text-sm">
          <div className="flex items-center">
            <div className="w-4 h-0.5 bg-slate-500 mr-2" style={{borderStyle: 'dashed'}}></div>
            <span className="text-slate-600">Versato</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-1 bg-emerald-500 mr-2"></div>
            <span className="text-slate-600">Valore Totale</span>
          </div>
        </div>
      </motion.div>

      {/* Dettagli Espandibili */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-white rounded-xl shadow-lg border border-emerald-100"
      >
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="w-full p-6 text-left focus:outline-none"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-800">
              Dettagli del Piano
            </h3>
            {showDetails ? (
              <ChevronUp className="w-5 h-5 text-slate-600" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-600" />
            )}
          </div>
        </button>

        {showDetails && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-6 pb-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-200">
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-slate-800 mb-2">Riepilogo Investimento</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Totale versato:</span>
                      <span className="font-medium">{formatCurrency(result.totalInvested)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Crescita extra:</span>
                      <span className="font-medium text-emerald-600">{formatCurrency(result.totalGain)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Rendimento totale:</span>
                      <span className="font-medium">{((result.totalGain / result.totalInvested) * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-slate-800 mb-2">Potere del Tempo</h4>
                  <div className="text-sm text-slate-600">
                    <p className="mb-2">
                      Versando solo {formatCurrency(simulation.monthlyAmount)} al mese per {simulation.duration} anni, 
                      accumuli un capitale {((result.finalValue / result.totalInvested)).toFixed(1)}x superiore a quanto versato.
                    </p>
                    <p>
                      L'interesse composto fa crescere i tuoi risparmi anche mentre dormi!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};
