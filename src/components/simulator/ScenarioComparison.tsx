import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, Minus, ChevronDown, ChevronUp, AlertTriangle, CheckCircle } from 'lucide-react';
import { ScenarioComparison as ScenarioComparisonType } from '../../types/simulation.types';

interface ScenarioComparisonProps {
  scenarios: ScenarioComparisonType;
}

export const ScenarioComparison: React.FC<ScenarioComparisonProps> = ({ scenarios }) => {
  const [showDetails, setShowDetails] = useState(false);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('it-IT', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  // Preparazione dati semplificata
  const scenarioData = [
    {
      name: 'Difficile',
      valore: scenarios.pessimistic.finalValue,
      icon: TrendingDown,
      color: '#ef4444',
      bgColor: 'from-red-50 to-orange-50',
      borderColor: 'border-red-200'
    },
    {
      name: 'Realistico',
      valore: scenarios.realistic.finalValue,
      icon: Minus,
      color: '#10b981',
      bgColor: 'from-emerald-50 to-teal-50',
      borderColor: 'border-emerald-200'
    },
    {
      name: 'Favorevole',
      valore: scenarios.optimistic.finalValue,
      icon: TrendingUp,
      color: '#3b82f6',
      bgColor: 'from-blue-50 to-indigo-50',
      borderColor: 'border-blue-200'
    }
  ];

  // Determina il risultato più probabile (scenario realistico)
  const realisticValue = scenarios.realistic.finalValue;
  const estimatedGoal = 30000; // Università come benchmark
  const isLikelyToSucceed = realisticValue >= estimatedGoal;

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100">
      {/* Header semplificato */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6"
      >
        <h3 className="text-xl font-semibold text-slate-800 mb-2">
          E se il mercato va diversamente?
        </h3>
        <p className="text-slate-600 text-sm">
          Il tuo piano funziona in tutti gli scenari di mercato
        </p>
      </motion.div>

      {/* Risultato principale */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className={`mb-6 p-4 rounded-xl ${isLikelyToSucceed 
          ? 'bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200' 
          : 'bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200'
        }`}
      >
        <div className="flex items-center justify-center mb-2">
          {isLikelyToSucceed ? (
            <CheckCircle className="w-6 h-6 text-emerald-600 mr-2" />
          ) : (
            <AlertTriangle className="w-6 h-6 text-amber-600 mr-2" />
          )}
          <h4 className="font-semibold text-slate-800">Scenario più Probabile</h4>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-slate-800 mb-1">
            {formatCurrency(realisticValue)}
          </div>
          <div className={`text-sm ${isLikelyToSucceed ? 'text-emerald-600' : 'text-amber-600'}`}>
            {isLikelyToSucceed 
              ? 'Obiettivo raggiungibile con tranquillità'
              : 'Considera di aumentare leggermente il versamento'
            }
          </div>
        </div>
      </motion.div>

      {/* Scenario Cards Semplificate */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {scenarioData.map((scenario, index) => {
          const IconComponent = scenario.icon;
          const isMiddle = index === 1;
          
          return (
            <motion.div
              key={scenario.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              className={`p-4 rounded-lg bg-gradient-to-br ${scenario.bgColor} border ${scenario.borderColor} ${
                isMiddle ? 'ring-2 ring-emerald-300' : ''
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-slate-800">{scenario.name}</h4>
                <IconComponent className="w-5 h-5" style={{ color: scenario.color }} />
              </div>
              
              <div className="text-xl font-bold text-slate-800 mb-1">
                {formatCurrency(scenario.valore)}
              </div>
              
              <div className="text-xs text-slate-600">
                {index === 0 && 'Mercato difficile (-2%)'}
                {index === 1 && 'Il tuo piano base'}
                {index === 2 && 'Mercato favorevole (+2%)'}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Toggle per dettagli */}
      <button
        onClick={() => setShowDetails(!showDetails)}
        className="w-full p-3 text-center text-slate-600 hover:text-slate-800 transition-colors border-t border-slate-200"
      >
        <div className="flex items-center justify-center">
          <span className="text-sm font-medium mr-2">
            {showDetails ? 'Nascondi dettagli' : 'Vedi analisi completa'}
          </span>
          {showDetails ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </div>
      </button>

      {/* Dettagli espandibili */}
      {showDetails && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-4 pt-4 border-t border-slate-200"
        >
          {/* Chart comparativo */}
          <div className="mb-6">
            <h4 className="font-semibold text-slate-800 mb-4 text-center">
              Confronto Visivo
            </h4>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={scenarioData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="name"
                    stroke="#64748b"
                    tick={{ fill: '#64748b', fontSize: 12 }}
                  />
                  <YAxis
                    stroke="#64748b"
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    tickFormatter={(value) => `€${(value / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    formatter={(value: number) => [formatCurrency(value), 'Valore Finale']}
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '14px'
                    }}
                  />
                  <Bar 
                    dataKey="valore" 
                    fill="#10b981"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Insights semplificati */}
          <div className="bg-slate-50 rounded-lg p-4">
            <h4 className="font-semibold text-slate-800 mb-3">Cosa Significa per Te</h4>
            <div className="space-y-3 text-sm">
              <div className="flex items-start">
                <div className="w-2 h-2 bg-emerald-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                <p className="text-slate-600">
                  <strong>Protezione:</strong> Anche nel caso peggiore, il tuo piano PAC mantiene e fa crescere i risparmi.
                </p>
              </div>
              <div className="flex items-start">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                <p className="text-slate-600">
                  <strong>Potenziale:</strong> Con mercati favorevoli, potresti superare l'obiettivo di {formatCurrency(scenarios.optimistic.finalValue - estimatedGoal)}.
                </p>
              </div>
              <div className="flex items-start">
                <div className="w-2 h-2 bg-amber-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                <p className="text-slate-600">
                  <strong>Tranquillità:</strong> La costanza nei versamenti riduce l'impatto della volatilità del mercato.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};
