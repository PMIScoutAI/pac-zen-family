import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Target, Clock, Gift, ChevronDown, ChevronUp, AlertTriangle, CheckCircle, Lightbulb } from 'lucide-react';
import { SimulationResult, PACSimulation } from '../../types/simulation.types';
import { validatePlan, calculateMonthlyPaymentForGoal, PRESET_AMOUNTS } from '../../utils/pacCalculations';

interface ResultsVisualizationProps {
  result: SimulationResult;
  simulation: PACSimulation;
  childAge?: number;
  targetAge?: number;
  goalAmount?: number;
}

export const ResultsVisualization: React.FC<ResultsVisualizationProps> = ({ 
  result, 
  simulation, 
  childAge = 8, 
  targetAge = 18,
  goalAmount = 30000 
}) => {
  const [showDetails, setShowDetails] = useState(false);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('it-IT', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  // NUOVO: Usa la funzione di validazione per verificare se il piano raggiunge l'obiettivo
  const planValidation = validatePlan(simulation, goalAmount);
  const isPresetAmount = PRESET_AMOUNTS.includes(goalAmount);

  // NUOVO: Calcola la rata suggerita se il piano non è sufficiente
  const getSuggestedPayment = () => {
    if (planValidation.isGoalMet) return null;
    
    const suggestedCalc = calculateMonthlyPaymentForGoal(
      goalAmount,
      simulation.duration,
      simulation.expectedReturn,
      simulation.initialAmount
    );
    
    return {
      monthlyPayment: Math.round(suggestedCalc.monthlyPayment),
      message: suggestedCalc.message
    };
  };

  const suggestedPayment = getSuggestedPayment();

  // Genera milestone dinamici basati su età reali del figlio
  const generateDynamicMilestones = () => {
    const milestones = [];
    const yearsToTarget = targetAge - childAge;
    
    // Milestone sempre presente: oggi
    milestones.push({
      year: 0,
      age: childAge,
      event: `Inizi il Piano - ${childAge} anni`,
      description: `Primo versamento: ${formatCurrency(simulation.monthlyAmount)}`,
      icon: '🌱',
      value: simulation.initialAmount
    });

    // Milestone intermedi dinamici basati su età target
    if (yearsToTarget >= 6) {
      const midYear = Math.floor(yearsToTarget / 2);
      const midAge = childAge + midYear;
      const midValue = result.yearlyBreakdown[midYear]?.value || 0;
      
      // Determina evento basato sull'età intermedia
      let midEvent = 'A Metà Strada';
      let midIcon = '📚';
      
      if (midAge <= 11) {
        midEvent = 'Scuola Elementare';
        midIcon = '📚';
      } else if (midAge <= 14) {
        midEvent = 'Scuola Media';
        midIcon = '📚';
      } else if (midAge <= 18) {
        midEvent = 'Liceo';
        midIcon = '🎓';
      } else if (midAge <= 22) {
        midEvent = 'Università';
        midIcon = '🎓';
      } else {
        midEvent = 'Giovane Adulto';
        midIcon = '🎯';
      }
      
      milestones.push({
        year: midYear,
        age: midAge,
        event: `${midEvent} - ${midAge} anni`,
        description: `Capitale accumulato: ${formatCurrency(midValue)}`,
        icon: midIcon,
        value: midValue
      });
    }

    // Milestone finale dinamico basato su età target
    let finalEvent = 'Obiettivo Raggiunto';
    let finalIcon = '🎯';
    
    if (targetAge <= 18) {
      finalEvent = 'Diploma e Università';
      finalIcon = '🎓';
    } else if (targetAge <= 25) {
      finalEvent = 'Indipendenza e Casa';
      finalIcon = '🏠';
    } else if (targetAge <= 30) {
      finalEvent = 'Vita Adulta';
      finalIcon = '🎯';
    }
    
    milestones.push({
      year: Math.max(1, targetAge - childAge),
      age: targetAge,
      event: `${finalEvent} - ${targetAge} anni`,
      description: `Capitale finale: ${formatCurrency(result.finalValue)}`,
      icon: finalIcon,
      value: result.finalValue
    });

    return milestones;
  };

  const milestones = generateDynamicMilestones();

  return (
    <div className="space-y-6">
      {/* Hero Result - Dinamico con validazione */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className={`bg-gradient-to-br rounded-2xl p-8 text-white text-center ${
          planValidation.isGoalMet 
            ? 'from-emerald-500 via-teal-600 to-cyan-700'
            : 'from-amber-500 via-orange-600 to-red-700'
        }`}
      >
        <div className="mb-4">
          <Gift className="w-16 h-16 mx-auto mb-4 opacity-90" />
          <h2 className="text-2xl md:text-3xl font-bold mb-2">
            {formatCurrency(result.finalValue)}
          </h2>
          <p className="text-emerald-100 text-lg">
            Per tuo figlio a {targetAge} anni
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

        {/* NUOVO: Indicatore risultato con logica migliorata */}
        <div className={`mt-6 p-4 rounded-xl ${
          planValidation.isGoalMet 
            ? 'bg-white/20' 
            : 'bg-yellow-500/20'
        }`}>
          <div className="text-sm font-medium">
            {planValidation.message}
          </div>
          
          {/* NUOVO: Suggerimento per importi preimpostati */}
          {!planValidation.isGoalMet && isPresetAmount && suggestedPayment && (
            <div className="mt-2 text-xs opacity-90">
              💡 Prova con {formatCurrency(suggestedPayment.monthlyPayment)}/mese per raggiungere esattamente {formatCurrency(goalAmount)}
            </div>
          )}
        </div>
      </motion.div>

      {/* NUOVO: Alert per obiettivi non raggiunti con azioni concrete */}
      {!planValidation.isGoalMet && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-amber-50 border border-amber-200 rounded-xl p-6"
        >
          <div className="flex items-start">
            <AlertTriangle className="w-6 h-6 text-amber-600 mr-3 mt-1 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="font-semibold text-amber-800 mb-2">
                Piano da Aggiustare
              </h3>
              <p className="text-amber-700 text-sm mb-4">
                Con il versamento attuale di {formatCurrency(simulation.monthlyAmount)}/mese, 
                accumulerai {formatCurrency(result.finalValue)} invece di {formatCurrency(goalAmount)}.
                Mancano {formatCurrency(planValidation.shortfall)}.
              </p>
              
              {suggestedPayment && (
                <div className="bg-white rounded-lg p-4 border border-amber-300">
                  <h4 className="font-medium text-amber-800 mb-2 flex items-center">
                    <Lightbulb className="w-4 h-4 mr-2" />
                    Soluzione Raccomandata
                  </h4>
                  <div className="text-sm text-amber-700">
                    <p className="mb-2">
                      <strong>Versamento consigliato:</strong> {formatCurrency(suggestedPayment.monthlyPayment)}/mese
                    </p>
                    <p className="mb-2">
                      <strong>Differenza:</strong> +{formatCurrency(suggestedPayment.monthlyPayment - simulation.monthlyAmount)}/mese
                    </p>
                    <p className="text-xs text-amber-600">
                      Così raggiungerai esattamente {formatCurrency(goalAmount)} a {targetAge} anni
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* Timeline Dinamica */}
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
            {milestones.map((milestone, index) => (
              <div key={milestone.year} className={`flex flex-col md:flex-row items-center text-center md:text-left ${
                index % 2 === 1 ? 'md:flex-row-reverse' : ''
              }`}>
                <div className={`w-20 h-20 bg-gradient-to-br ${
                  index === 0 ? 'from-emerald-500 to-teal-600' :
                  index === milestones.length - 1 ? 'from-amber-500 to-orange-600' :
                  'from-blue-500 to-indigo-600'
                } rounded-full flex items-center justify-center text-white text-2xl mb-4 md:mb-0 ${
                  index % 2 === 1 ? 'md:ml-6' : 'md:mr-6'
                } shadow-lg`}>
                  {milestone.icon}
                </div>
                <div className={index % 2 === 1 ? 'md:text-right' : ''}>
                  <h4 className="font-semibold text-slate-800 text-lg">
                    {milestone.event}
                  </h4>
                  <p className="text-slate-600">
                    {milestone.description}
                  </p>
                  {milestone.year > 0 && (
                    <p className="text-emerald-600 text-sm font-medium">
                      Anno {milestone.year} del piano
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Chart con linea obiettivo */}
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
                  name === 'invested' ? 'Versato' : 
                  name === 'value' ? 'Valore Totale' : 'Obiettivo'
                ]}
                labelFormatter={(label) => `Anno ${label} (${childAge + Number(label)} anni)`}
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
              
              {/* NUOVO: Linea obiettivo sempre visibile */}
              <Line
                type="monotone"
                dataKey={() => goalAmount}
                stroke={planValidation.isGoalMet ? "#10b981" : "#f59e0b"}
                strokeWidth={3}
                strokeDasharray="8 4"
                dot={false}
                name="goal"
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
            <div className={`w-4 h-0.5 mr-2 ${
              planValidation.isGoalMet ? 'bg-emerald-500' : 'bg-amber-500'
            }`} style={{borderStyle: 'dashed'}}></div>
            <span className="text-slate-600">Obiettivo ({formatCurrency(goalAmount)})</span>
          </div>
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
                    {/* NUOVO: Mostra gap/surplus */}
                    <div className="flex justify-between pt-2 border-t border-slate-200">
                      <span className="text-slate-600">vs Obiettivo:</span>
                      <span className={`font-medium ${
                        planValidation.isGoalMet ? 'text-emerald-600' : 'text-amber-600'
                      }`}>
                        {planValidation.isGoalMet ? '+' : ''}{formatCurrency(result.finalValue - goalAmount)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-slate-800 mb-2">Il Percorso di tuo Figlio</h4>
                  <div className="text-sm text-slate-600">
                    <p className="mb-2">
                      Versando {formatCurrency(simulation.monthlyAmount)} al mese da quando ha {childAge} anni 
                      fino a {targetAge} anni, {planValidation.isGoalMet ? 'gli garantisci' : 'accumulerai'} {formatCurrency(result.finalValue)}.
                    </p>
                    {planValidation.isGoalMet ? (
                      <p className="text-emerald-600">
                        L'interesse composto trasforma la tua costanza in opportunità concrete per il suo futuro.
                      </p>
                    ) : (
                      <p className="text-amber-600">
                        Per raggiungere {formatCurrency(goalAmount)}, considera di aumentare il versamento a {formatCurrency(suggestedPayment?.monthlyPayment || 0)}/mese.
                      </p>
                    )}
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
