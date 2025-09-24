import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, FileText, GraduationCap, Heart, Shield, Target } from 'lucide-react';
import { ZenButton } from '../shared/ZenButton';
import { useSimulationStore } from '../../stores/simulationStore';
import { useUserStore } from '../../stores/userStore';
import { useLocalAchievementStore } from '../../stores/localAchievementStore';
import { calculatePAC } from '../../utils/pacCalculations';
import { exportToPDF } from '../../utils/pdfExport';

// Simplified calculation function
const calculateMonthlyPayment = (goalAmount: number, years: number, annualReturn: number, initialAmount: number = 0) => {
  const monthlyRate = annualReturn / 100 / 12;
  const numberOfMonths = years * 12;
  
  if (monthlyRate === 0) {
    return Math.max(0, (goalAmount - initialAmount) / numberOfMonths);
  }
  
  const futureValueOfInitial = initialAmount * Math.pow(1 + monthlyRate, numberOfMonths);
  const remainingAmount = Math.max(0, goalAmount - futureValueOfInitial);
  const annuityFactor = (Math.pow(1 + monthlyRate, numberOfMonths) - 1) / monthlyRate;
  
  return annuityFactor > 0 ? remainingAmount / annuityFactor : 0;
};

const calculateTimeToGoal = (goalAmount: number, monthlyAmount: number, annualReturn: number, initialAmount: number = 0) => {
  if (monthlyAmount <= 0) return 0;
  
  const monthlyRate = annualReturn / 100 / 12;
  
  if (monthlyRate === 0) {
    return Math.max(0, (goalAmount - initialAmount) / monthlyAmount / 12);
  }
  
  // Using financial formula to calculate time needed
  const numerator = Math.log(1 + (goalAmount - initialAmount) * monthlyRate / monthlyAmount);
  const denominator = 12 * Math.log(1 + monthlyRate);
  
  return Math.max(0, numerator / denominator);
};

export const PACSimulator: React.FC = () => {
  const { user } = useUserStore();
  const { addSimulation, setCurrentSimulation, setCurrentResult, currentResult } = useSimulationStore();
  const { checkAchievements, updateUserStats } = useLocalAchievementStore();
  
  // Core inputs
  const [goalAmount, setGoalAmount] = useState(30000);
  const [childAge, setChildAge] = useState(2);
  const [targetAge, setTargetAge] = useState(18);
  
  // Personalization
  const [strategy, setStrategy] = useState<'conservativo' | 'moderato' | 'aggressivo'>('moderato');
  const [initialAmount, setInitialAmount] = useState(1000);
  const [customMonthlyAmount, setCustomMonthlyAmount] = useState<number | null>(null);
  
  const [isExporting, setIsExporting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const strategies = [
    { value: 'conservativo', label: 'Conservativo', rate: 4, icon: Shield, color: 'blue' },
    { value: 'moderato', label: 'Moderato', rate: 6, icon: Target, color: 'emerald' },
    { value: 'aggressivo', label: 'Aggressivo', rate: 8, icon: TrendingUp, color: 'orange' }
  ];

  const currentStrategy = strategies.find(s => s.value === strategy)!;
  
  // Calculations
  const yearsAvailable = Math.max(1, targetAge - childAge);
  const requiredMonthlyAmount = calculateMonthlyPayment(goalAmount, yearsAvailable, currentStrategy.rate, initialAmount);
  
  // Hybrid logic: if user sets custom amount, show alternative scenario
  const usingCustomAmount = customMonthlyAmount !== null;
  const actualMonthlyAmount = usingCustomAmount ? customMonthlyAmount! : requiredMonthlyAmount;
  const actualYearsNeeded = usingCustomAmount ? 
    calculateTimeToGoal(goalAmount, customMonthlyAmount!, currentStrategy.rate, initialAmount) : 
    yearsAvailable;
  const actualTargetAge = childAge + actualYearsNeeded;

  // Generate simulation for results
  const simulation = {
    id: '',
    name: 'Piano Famiglia Semplificato',
    monthlyAmount: Math.round(actualMonthlyAmount),
    duration: Math.round(actualYearsNeeded),
    expectedReturn: currentStrategy.rate,
    inflationRate: 2,
    initialAmount: initialAmount,
    strategy: strategy,
    createdAt: new Date(),
    userId: user?.id || ''
  };

  useEffect(() => {
    const result = calculatePAC(simulation);
    setCurrentResult(result);
  }, [simulation]);

  const handleSaveSimulation = async () => {
    if (!user) return;
    
    setIsSaving(true);
    
    try {
      const simulationData = {
        user_id: user.id,
        name: `Obiettivo €${goalAmount.toLocaleString()} - ${strategy}`,
        monthly_amount: simulation.monthlyAmount,
        duration: simulation.duration,
        expected_return: simulation.expectedReturn,
        inflation_rate: simulation.inflationRate,
        initial_amount: simulation.initialAmount,
        strategy: simulation.strategy
      };

      const response = await fetch('/api/simulations/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(simulationData)
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Errore nel salvataggio');

      const savedSimulation = {
        ...simulation,
        id: result.data.id,
        userId: user.id,
        createdAt: new Date(result.data.created_at)
      };
      
      addSimulation(savedSimulation);
      setCurrentSimulation(savedSimulation);
      
      const currentStats = useLocalAchievementStore.getState().userStats;
      updateUserStats({
        totalSimulations: currentStats.totalSimulations + 1,
        lastActivityDate: new Date()
      });
      
      checkAchievements({
        type: 'family_goal_created',
        data: {
          goalType: 'custom',
          goalAmount: goalAmount,
          childAge: childAge,
          targetAge: Math.round(actualTargetAge),
          time: new Date()
        }
      });
      
    } catch (error) {
      console.error('Errore nel salvataggio:', error);
      alert('Errore nel salvataggio del piano famiglia. Riprova.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportPDF = async () => {
    if (!currentResult) return;
    
    try {
      setIsExporting(true);
      await exportToPDF(simulation, currentResult);
      
      checkAchievements({
        type: 'export',
        data: {
          exportType: 'pdf',
          goalType: 'custom',
          time: new Date()
        }
      });
    } catch (error) {
      console.error('Errore export PDF:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="flex items-center justify-center mb-4">
          <Heart className="w-8 h-8 text-emerald-600 mr-3" />
          <h1 className="text-3xl font-bold text-slate-800">
            Pianifica il Futuro dei Tuoi Figli
          </h1>
        </div>
        <p className="text-slate-600 max-w-2xl mx-auto mb-4">
          Inserisci il tuo obiettivo e scopri subito quanto mettere da parte ogni mese.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Panel */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-1"
        >
          <div className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100">
            <h2 className="text-xl font-semibold text-slate-800 mb-6 flex items-center">
              <GraduationCap className="w-6 h-6 text-emerald-600 mr-2" />
              Il Tuo Obiettivo
            </h2>
            
            {/* Core Inputs */}
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  💰 Quanto vuoi per tuo figlio?
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500">€</span>
                  <input
                    type="number"
                    value={goalAmount}
                    onChange={(e) => setGoalAmount(Number(e.target.value))}
                    className="w-full pl-8 pr-4 py-3 text-xl font-bold border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    min="5000"
                    max="200000"
                    step="5000"
                  />
                </div>
                <input
                  type="range"
                  min="5000"
                  max="100000"
                  step="5000"
                  value={Math.min(goalAmount, 100000)}
                  onChange={(e) => setGoalAmount(Number(e.target.value))}
                  className="w-full mt-2 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">👶 Età ora</label>
                  <input
                    type="number"
                    value={childAge}
                    onChange={(e) => setChildAge(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                    min="0"
                    max="25"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">🎯 Età obiettivo</label>
                  <input
                    type="number"
                    value={targetAge}
                    onChange={(e) => setTargetAge(Math.max(childAge + 1, Number(e.target.value)))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                    min={childAge + 1}
                    max="30"
                  />
                </div>
              </div>
            </div>

            {/* Personalization */}
            <div className="mt-8 pt-6 border-t border-slate-200">
              <h3 className="text-lg font-semibold text-slate-800 mb-4">🎛️ Personalizza</h3>
              
              {/* Strategy */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-700 mb-3">Strategia di investimento</label>
                <div className="space-y-2">
                  {strategies.map((strat) => {
                    const IconComponent = strat.icon;
                    const isSelected = strategy === strat.value;
                    return (
                      <button
                        key={strat.value}
                        onClick={() => setStrategy(strat.value as any)}
                        className={`w-full p-3 rounded-lg border-2 transition-all flex items-center text-left ${
                          isSelected 
                            ? `border-${strat.color}-500 bg-${strat.color}-50` 
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <IconComponent className={`w-5 h-5 mr-3 ${isSelected ? `text-${strat.color}-600` : 'text-slate-600'}`} />
                        <div className="flex-1">
                          <div className="font-medium text-slate-800">{strat.label}</div>
                          <div className="text-sm text-slate-600">{strat.rate}% annuo</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Initial Amount */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  💰 Capitale iniziale (€)
                </label>
                <input
                  type="number"
                  value={initialAmount}
                  onChange={(e) => setInitialAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  min="0"
                  step="100"
                />
              </div>

              {/* Custom Monthly Amount */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  📅 Versamento mensile personalizzato (opzionale)
                </label>
                <input
                  type="number"
                  value={customMonthlyAmount || ''}
                  onChange={(e) => setCustomMonthlyAmount(e.target.value ? Number(e.target.value) : null)}
                  placeholder={`Automatico: €${Math.round(requiredMonthlyAmount)}`}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  min="50"
                  step="50"
                />
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <ZenButton
                onClick={handleSaveSimulation}
                variant="primary"
                className="w-full"
                disabled={!user || isSaving}
              >
                {isSaving ? 'Salvataggio...' : 'Salva Piano Famiglia'}
              </ZenButton>
              
              <ZenButton
                onClick={handleExportPDF}
                variant="outline"
                disabled={!currentResult || isExporting}
                className="w-full"
                title="Esporta Piano Famiglia PDF"
              >
                <FileText className="w-4 h-4 mr-2" />
                {isExporting ? 'Esportando...' : 'Esporta PDF'}
              </ZenButton>
            </div>
          </div>
        </motion.div>

        {/* Results Panel */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2"
        >
          {/* Main Result */}
          <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-8 text-white mb-6">
            <div className="text-center">
              <div className="text-4xl font-bold mb-2">
                €{Math.round(actualMonthlyAmount)}/mese
              </div>
              <div className="text-emerald-100 text-lg mb-4">
                per {Math.round(actualYearsNeeded)} anni
              </div>
              <div className="text-2xl font-semibold">
                = €{goalAmount.toLocaleString()} quando tuo figlio ha {Math.round(actualTargetAge)} anni
              </div>
            </div>
          </div>

          {/* Hybrid Feedback */}
          {usingCustomAmount && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-6">
              <h3 className="font-semibold text-blue-800 mb-3">💡 Confronto scenari:</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Con la tua rata (€{customMonthlyAmount}/mese):</span>
                  <span className="font-medium">Obiettivo a {Math.round(actualTargetAge)} anni</span>
                </div>
                <div className="flex justify-between">
                  <span>Per averli a {targetAge} anni:</span>
                  <span className="font-medium">€{Math.round(requiredMonthlyAmount)}/mese</span>
                </div>
              </div>
            </div>
          )}

          {/* Results Visualization */}
          {currentResult && (
            <div className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100">
              <h3 className="text-xl font-semibold text-slate-800 mb-4">📊 Il tuo piano nel dettaglio</h3>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="text-center p-4 bg-slate-50 rounded-lg">
                  <div className="text-2xl font-bold text-slate-800">
                    €{currentResult.finalValue.toLocaleString()}
                  </div>
                  <div className="text-sm text-slate-600">Valore finale</div>
                </div>
                <div className="text-center p-4 bg-slate-50 rounded-lg">
                  <div className="text-2xl font-bold text-slate-800">
                    €{currentResult.totalInvested.toLocaleString()}
                  </div>
                  <div className="text-sm text-slate-600">Totale versato</div>
                </div>
                <div className="text-center p-4 bg-slate-50 rounded-lg">
                  <div className="text-2xl font-bold text-emerald-600">
                    €{currentResult.totalGain.toLocaleString()}
                  </div>
                  <div className="text-sm text-slate-600">Guadagno</div>
                </div>
                <div className="text-center p-4 bg-slate-50 rounded-lg">
                  <div className="text-2xl font-bold text-emerald-600">
                    {((currentResult.totalGain / currentResult.totalInvested) * 100).toFixed(0)}%
                  </div>
                  <div className="text-sm text-slate-600">Rendimento</div>
                </div>
              </div>

              <div className="text-center text-sm text-slate-600">
                <p className="mb-2">
                  <strong>Il potere dell'interesse composto:</strong> versando costantemente €{Math.round(actualMonthlyAmount)} al mese, 
                  il tuo investimento crescerà fino a €{currentResult.finalValue.toLocaleString()} in {Math.round(actualYearsNeeded)} anni.
                </p>
                <p>
                  Strategia: <strong>{currentStrategy.label}</strong> ({currentStrategy.rate}% annuo)
                </p>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};
