import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Target, Clock, Gift, ChevronDown, ChevronUp, Info } from 'lucide-react';
import { SimulationResult, PACSimulation } from '../../types/simulation.types';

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

  // Calcola la differenza con l'obiettivo (ora entrambi NETTI)
  const goalDifference = result.finalValue - goalAmount;
  const isVeryClose = Math.abs(goalDifference) <= (goalAmount * 0.02); // Entro 2%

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
      {/* Hero Result - NETTO */}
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
            Per tuo figlio a {targetAge} anni
          </p>
          <p className="text-emerald-200 text-sm mt-2">
            💰 Importo netto disponibile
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

        {/* Messaggio sempre positivo */}
        <div className="mt-6 p-4 rounded-xl bg-white/20">
          <div className="text-sm font-medium">
            {goalDifference >= 0 ? (
              goalDifference > (goalAmount * 0.05) ? 
                `✅ Obiettivo ${formatCurrency(goalAmount)} raggiunto con ${formatCurrency(goalDifference)} di margine!` :
                `✅ Obiettivo ${formatCurrency(goalAmount)} raggiunto con precisione!`
            ) : (
              `🎯 Piano ottimizzato per ${formatCurrency(goalAmount)}`
            )}
          </div>
        </div>
      </motion.div>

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
          Come Cresce il Capitale (Valori Netti)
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
                  name === 'value' ? 'Valore Netto' : 'Obiettivo'
                ]}
                labelFormatter={(label) => `Anno ${label} (${childAge + Number(label)} anni)`}
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
              
              {/* Linea obiettivo */}
              <Line
                type="monotone"
                dataKey={() => goalAmount}
                stroke="#10b981"
                strokeWidth={2}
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
            <div className="w-4 h-0.5 bg-emerald-500 mr-2" style={{borderStyle: 'dashed'}}></div>
            <span className="text-slate-600">Obiettivo ({formatCurrency(goalAmount)})</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-0.5 bg-slate-500 mr-2" style={{borderStyle: 'dashed'}}></div>
            <span className="text-slate-600">Versato</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-1 bg-emerald-500 mr-2"></div>
            <span className="text-slate-600">Valore Netto</span>
          </div>
        </div>
      </motion.div>

      {/* Dettagli Espandibili - CON BREAKDOWN FISCALE */}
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
              Dettagli del Piano e Breakdown Fiscale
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
              
              {/* Colonna 1: Breakdown Fiscale */}
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-slate-800 mb-3 flex items-center">
                    <Info className="w-4 h-4 mr-2 text-blue-600" />
                    Breakdown Fiscale Completo
                  </h4>
                  <div className="space-y-2 text-sm bg-slate-50 p-4 rounded-lg">
                    <div className="flex justify-between pb-2 border-b border-slate-200">
                      <span className="text-slate-600">Valore finale lordo:</span>
                      <span className="font-medium">{formatCurrency(result.finalValueGross)}</span>
                    </div>
                    <div className="flex justify-between pb-2 border-b border-slate-200">
                      <span className="text-slate-600">Totale versato:</span>
                      <span className="font-medium">{formatCurrency(result.totalInvested)}</span>
                    </div>
                    <div className="flex justify-between pb-2 border-b border-slate-200">
                      <span className="text-slate-600">Guadagno lordo:</span>
                      <span className="font-medium text-blue-600">{formatCurrency(result.totalGainGross)}</span>
                    </div>
                    <div className="flex justify-between pb-2 border-b border-slate-200">
                      <span className="text-slate-600">Tasse (26% sul guadagno):</span>
                      <span className="font-medium text-orange-600">-{formatCurrency(result.taxAmount)}</span>
                    </div>
                    <div className="flex justify-between pt-2 bg-emerald-50 -mx-4 px-4 py-2 rounded">
                      <span className="text-slate-800 font-semibold">Netto disponibile:</span>
                      <span className="font-bold text-emerald-600">{formatCurrency(result.finalValue)}</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    ℹ️ Le tasse si pagano solo sul guadagno, non sull'intero importo
                  </p>
                </div>
              </div>

              {/* Colonna 2: Il Percorso */}
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-slate-800 mb-3">Riepilogo Investimento</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Guadagno netto:</span>
                      <span className="font-medium text-emerald-600">{formatCurrency(result.totalGain)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Rendimento netto:</span>
                      <span className="font-medium">{((result.totalGain / result.totalInvested) * 100).toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-slate-200">
                      <span className="text-slate-600">vs Obiettivo:</span>
                      <span className="font-medium text-emerald-600">
                        {goalDifference >= 0 ? '+' : ''}{formatCurrency(goalDifference)}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-slate-800 mb-2">Il Percorso di tuo Figlio</h4>
                  <div className="text-sm text-slate-600">
                    <p className="mb-2">
                      Versando {formatCurrency(simulation.monthlyAmount)} al mese da quando ha {childAge} anni 
                      fino a {targetAge} anni, accumulerai {formatCurrency(result.finalValue)} netti.
                    </p>
                    <p className="text-emerald-600">
                      L'interesse composto trasforma la tua costanza in opportunità concrete per il suo futuro.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* DISCLAIMER FISCALE */}
            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-xs text-slate-700 leading-relaxed">
                <strong className="text-blue-800">ℹ️ Nota fiscale:</strong> I valori mostrati sono calcolati al netto 
                della tassazione italiana sulle plusvalenze da investimenti finanziari (26% 
                sul capital gain). Le tasse si applicano solo sulla differenza tra valore 
                finale e capitale investito, non sull'intero importo. Questa è una stima 
                indicativa basata sulla normativa fiscale italiana vigente; per consulenza fiscale personalizzata 
                rivolgiti a un commercialista o consulente fiscale.
              </p>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};
