import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, FileText, GraduationCap, Heart, Shield, Target, Home, Star, Settings, ChevronDown, ChevronUp } from 'lucide-react';
import { ZenButton } from '../shared/ZenButton';
import { useSimulationStore } from '../../stores/simulationStore';
import { useUserStore } from '../../stores/userStore';
import { useLocalAchievementStore } from '../../stores/localAchievementStore';
import { calculatePAC } from '../../utils/pacCalculations';
import { exportToPDF } from '../../utils/pdfExport';
const CAPITAL_GAINS_TAX_RATE = 0.26;

const calculateMonthlyPayment = (
  goalAmountNet: number, // Ora è NETTO
  years: number, 
  annualReturn: number, 
  initialAmount: number = 0
) => {
  const months = years * 12;
  const monthlyRate = annualReturn / 100 / 12;
  
  if (months <= 0) return 0;
  
  // STEP 1: Stima iniziale del lordo necessario (+15%)
  let targetAmountGross = goalAmountNet * 1.15;
  let monthlyPayment = 0;
  let iterations = 0;
  const maxIterations = 15;
  
  // STEP 2: Iterazione per convergere al netto desiderato
  while (iterations < maxIterations) {
    let adjustedTarget = targetAmountGross;
    
    if (initialAmount > 0) {
      const initialContribution = initialAmount * Math.pow(1 + monthlyRate, months);
      adjustedTarget = targetAmountGross - initialContribution;
    }
    
    // Calcola rata per raggiungere il lordo
    if (monthlyRate > 0 && adjustedTarget > 0) {
      monthlyPayment = adjustedTarget * monthlyRate / (Math.pow(1 + monthlyRate, months) - 1);
    } else if (adjustedTarget > 0) {
      monthlyPayment = adjustedTarget / months;
    } else {
      monthlyPayment = 0;
      break;
    }
    
    // Simula il risultato con questa rata
    let testValueGross = initialAmount;
    if (initialAmount > 0) {
      testValueGross = initialAmount * Math.pow(1 + monthlyRate, months);
    }
    if (monthlyPayment > 0 && monthlyRate > 0) {
      const annuityValue = monthlyPayment * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
      testValueGross += annuityValue;
    } else if (monthlyPayment > 0) {
      testValueGross += monthlyPayment * months;
    }
    
    // Calcola il netto
    const totalInvested = initialAmount + (monthlyPayment * months);
    const totalGainGross = testValueGross - totalInvested;
    const taxAmount = Math.max(0, totalGainGross * CAPITAL_GAINS_TAX_RATE);
    const testValueNet = testValueGross - taxAmount;
    
    // Verifica convergenza
    const difference = testValueNet - goalAmountNet;
    const tolerance = goalAmountNet * 0.005; // 0.5%
    
    if (Math.abs(difference) < tolerance) {
      break;
    }
    
    // Aggiusta per prossima iterazione
    if (difference < 0) {
      const deficit = goalAmountNet - testValueNet;
      targetAmountGross += deficit * 1.3;
    } else {
      const surplus = testValueNet - goalAmountNet;
      targetAmountGross -= surplus * 0.8;
    }
    
    iterations++;
  }
  
  return Math.max(0, monthlyPayment);
};

const calculateTimeToGoal = (goalAmount: number, monthlyAmount: number, annualReturn: number, initialAmount: number = 0) => {
  if (monthlyAmount <= 0) return 0;
  
  const monthlyRate = annualReturn / 100 / 12;
  
  if (monthlyRate === 0) {
    return Math.max(0, (goalAmount - initialAmount) / monthlyAmount / 12);
  }
  
  const numerator = Math.log(1 + (goalAmount - initialAmount) * monthlyRate / monthlyAmount);
  const denominator = 12 * Math.log(1 + monthlyRate);
  
  return Math.max(0, numerator / denominator);
};

export const PACSimulator: React.FC = () => {
  // Tutti gli hooks sempre nello stesso ordine
  const { user } = useUserStore();
  const { addSimulation, setCurrentSimulation, setCurrentResult, currentResult } = useSimulationStore();
  const { checkAchievements, updateUserStats } = useLocalAchievementStore();
  
  // Core state
  const [goalAmount, setGoalAmount] = useState(30000);
  const [childAge, setChildAge] = useState(2);
  const [targetAge, setTargetAge] = useState(18);
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
  
  // Advanced settings (hidden by default)
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [strategy, setStrategy] = useState<'conservativo' | 'moderato' | 'aggressivo'>('moderato');
  const [initialAmount, setInitialAmount] = useState(1000);
  const [customMonthlyAmount, setCustomMonthlyAmount] = useState<number | null>(null);
  
  const [isExporting, setIsExporting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Preset goals - spostati fuori dal componente per evitare ricreazione
  const presetGoals = useMemo(() => [
    { 
      id: 'university', 
      title: 'Università Pubblica', 
      amount: 30000, 
      icon: GraduationCap, 
      description: '5 anni di università pubblica',
      color: 'from-blue-500 to-indigo-600',
      popular: true
    },
    { 
      id: 'university_premium', 
      title: 'Università Privata', 
      amount: 50000, 
      icon: Star, 
      description: 'Università privata o estero',
      color: 'from-purple-500 to-pink-600',
      popular: true
    },
    { 
      id: 'house', 
      title: 'Prima Casa', 
      amount: 75000, 
      icon: Home, 
      description: 'Anticipo per prima casa',
      color: 'from-emerald-500 to-teal-600',
      popular: false
    },
    { 
      id: 'security', 
      title: 'Fondo Sicurezza', 
      amount: 100000, 
      icon: Shield, 
      description: 'Capitale di sicurezza',
      color: 'from-amber-500 to-orange-600',
      popular: false
    }
  ], []);

  const strategies = useMemo(() => [
    { value: 'conservativo', label: 'Conservativo', rate: 4, icon: Shield, color: 'blue' },
    { value: 'moderato', label: 'Moderato', rate: 6, icon: Target, color: 'emerald' },
    { value: 'aggressivo', label: 'Aggressivo', rate: 8, icon: TrendingUp, color: 'orange' }
  ], []);

  // Memoizziamo i calcoli per evitare ricalcoli inutili
  const calculations = useMemo(() => {
    const currentStrategy = strategies.find(s => s.value === strategy)!;
    const yearsAvailable = Math.max(1, targetAge - childAge);
    const requiredMonthlyAmount = calculateMonthlyPayment(goalAmount, yearsAvailable, currentStrategy.rate, initialAmount);
    
    const usingCustomAmount = customMonthlyAmount !== null && customMonthlyAmount > 0;
    const actualMonthlyAmount = usingCustomAmount ? customMonthlyAmount : requiredMonthlyAmount;
    const actualYearsNeeded = usingCustomAmount ? 
      calculateTimeToGoal(goalAmount, customMonthlyAmount, currentStrategy.rate, initialAmount) : 
      yearsAvailable;
    const actualTargetAge = childAge + actualYearsNeeded;

    return {
      currentStrategy,
      yearsAvailable,
      requiredMonthlyAmount,
      usingCustomAmount,
      actualMonthlyAmount,
      actualYearsNeeded,
      actualTargetAge
    };
  }, [goalAmount, childAge, targetAge, strategy, initialAmount, customMonthlyAmount, strategies]);

  // Memoizziamo la simulazione
  const simulation = useMemo(() => ({
    id: '',
    name: selectedPreset ? presetGoals.find(p => p.id === selectedPreset)?.title || 'Piano Personalizzato' : 'Piano Personalizzato',
    monthlyAmount: Math.round(calculations.actualMonthlyAmount),
    duration: Math.round(calculations.actualYearsNeeded),
    expectedReturn: calculations.currentStrategy.rate,
    inflationRate: 2,
    initialAmount: initialAmount,
    strategy: strategy,
    createdAt: new Date(),
    userId: user?.id || ''
  }), [selectedPreset, presetGoals, calculations, initialAmount, strategy, user?.id]);

  // useEffect per il calcolo del risultato
  useEffect(() => {
    try {
      const result = calculatePAC(simulation);
      setCurrentResult(result);
    } catch (error) {
      console.error('Errore nel calcolo PAC:', error);
      // Impostiamo un risultato di default per evitare crash
      setCurrentResult({
        finalValue: simulation.monthlyAmount * simulation.duration * 12,
        totalInvested: simulation.monthlyAmount * simulation.duration * 12 + simulation.initialAmount,
        totalGain: 0,
        finalValueGross: 0,
        totalGainGross: 0,
        taxAmount: 0,
        taxRate: 0.26,
        yearlyBreakdown: [],
        realReturn: 0,
        monthlyBreakdown: []
      });
    }
  }, [simulation, setCurrentResult]);

  const handlePresetSelect = (preset: typeof presetGoals[0]) => {
    setSelectedPreset(preset.id);
    setGoalAmount(preset.amount);
    setTargetAge(18); // Default to 18 for university goals
  };

  const handleSaveSimulation = async () => {
    if (!user) return;
    setIsSaving(true);
    
    try {
      const simulationData = {
        user_id: user.id,
        name: simulation.name,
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

      checkAchievements({
        type: 'family_goal_created',
        data: { 
          goalType: selectedPreset || 'custom', 
          goalAmount, 
          childAge, 
          targetAge: Math.round(calculations.actualTargetAge), 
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
    } catch (error) {
      console.error('Errore export PDF:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header minimalista */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center mb-4">
            <Heart className="w-8 h-8 text-emerald-600 mr-3" />
            <h1 className="text-3xl md:text-4xl font-bold text-slate-800">
              Pianifica il Futuro dei Tuoi Figli
            </h1>
          </div>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Scegli un obiettivo e scopri subito quanto mettere da parte ogni mese
          </p>
        </motion.div>

        {/* Step 1: Scelta rapida obiettivi */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h2 className="text-xl font-semibold text-slate-800 text-center mb-6">
            Scegli il tuo obiettivo:
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {presetGoals.map((goal) => {
              const IconComponent = goal.icon;
              const isSelected = selectedPreset === goal.id;
              return (
                <motion.button
                  key={goal.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handlePresetSelect(goal)}
                  className={`relative p-6 rounded-2xl border-2 transition-all text-left ${
                    isSelected 
                      ? 'border-emerald-500 bg-emerald-50 shadow-lg' 
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-md'
                  }`}
                >
                  {goal.popular && (
                    <div className="absolute -top-2 -right-2 bg-amber-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                      Popolare
                    </div>
                  )}
                  <div className={`w-12 h-12 bg-gradient-to-br ${goal.color} rounded-xl flex items-center justify-center mb-4`}>
                    <IconComponent className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-bold text-slate-800 mb-2">{goal.title}</h3>
                  <div className="text-2xl font-bold text-slate-800 mb-2">
                    €{goal.amount.toLocaleString()}
                  </div>
                  <p className="text-sm text-slate-600">{goal.description}</p>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Step 2: Input base (età) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-8 shadow-lg mb-8"
        >
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold text-slate-800 mb-2">
              Definiamo i tempi
            </h3>
            <p className="text-slate-600">Età attuale e quando serviranno i soldi</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
            <div className="text-center">
              <label className="block text-sm font-medium text-slate-700 mb-3">Età attuale</label>
              <div className="relative">
                <input
                  type="range"
                  min="0"
                  max="17"
                  value={childAge}
                  onChange={(e) => setChildAge(Number(e.target.value))}
                  className="w-full h-3 bg-slate-200 rounded-lg appearance-none cursor-pointer slider-thumb"
                />
                <div className="text-3xl font-bold text-emerald-600 mt-3">{childAge} anni</div>
              </div>
            </div>

            <div className="text-center">
              <div className="text-lg font-semibold text-slate-600 mb-2">Tempo disponibile</div>
              <div className="text-4xl font-bold text-blue-600">{calculations.yearsAvailable}</div>
              <div className="text-sm text-slate-500">anni per risparmiare</div>
            </div>

            <div className="text-center">
              <label className="block text-sm font-medium text-slate-700 mb-3">Età obiettivo</label>
              <div className="relative">
                <input
                  type="range"
                  min={childAge + 1}
                  max="30"
                  value={targetAge}
                  onChange={(e) => setTargetAge(Number(e.target.value))}
                  className="w-full h-3 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="text-3xl font-bold text-emerald-600 mt-3">{targetAge} anni</div>
              </div>
            </div>
          </div>

          {/* Importo personalizzato */}
          <div className="mt-8 text-center">
            <label className="block text-sm font-medium text-slate-700 mb-3">
              O scegli un importo personalizzato:
            </label>
            <div className="flex items-center justify-center space-x-4">
              <span className="text-2xl font-bold text-slate-600">€</span>
              <input
                type="number"
                value={goalAmount}
                onChange={(e) => {
                  setGoalAmount(Number(e.target.value));
                  setSelectedPreset(null);
                }}
                className="text-center text-3xl font-bold border-b-2 border-emerald-500 bg-transparent focus:outline-none focus:border-emerald-600 w-32"
                min="5000"
                max="200000"
                step="5000"
              />
            </div>
          </div>
        </motion.div>

        {/* Step 3: Risultato principale */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-8 md:p-12 text-white text-center mb-8"
        >
          <div className="mb-6">
            <div className="text-5xl md:text-6xl font-bold mb-2">
              €{Math.round(calculations.actualMonthlyAmount)}<span className="text-2xl">/mese</span>
            </div>
            <div className="text-xl text-emerald-100">
              per {Math.round(calculations.actualYearsNeeded)} anni
            </div>
          </div>
          
          <div className="text-2xl font-semibold mb-4">
            = €{goalAmount.toLocaleString()} quando ne avrai bisogno (a {Math.round(calculations.actualTargetAge)} anni)
          </div>

          {calculations.usingCustomAmount && calculations.actualTargetAge > targetAge + 2 && (
            <div className="bg-white/20 rounded-xl p-4 text-sm">
              💡 Con €{Math.round(calculations.requiredMonthlyAmount)}/mese li avresti a {targetAge} anni
            </div>
          )}
        </motion.div>

        {/* Personalizzazioni avanzate (collassabili) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg overflow-hidden"
        >
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="w-full p-6 text-left flex items-center justify-between hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-center">
              <Settings className="w-5 h-5 text-slate-600 mr-3" />
              <span className="font-semibold text-slate-800">Personalizza il piano</span>
            </div>
            {showAdvanced ? (
              <ChevronUp className="w-5 h-5 text-slate-600" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-600" />
            )}
          </button>

          <AnimatePresence>
            {showAdvanced && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="border-t border-slate-200"
              >
                <div className="p-6 space-y-8">
                  
                  {/* Strategia */}
                  <div>
                    <h4 className="font-semibold text-slate-800 mb-4">Strategia di investimento</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {strategies.map((strat) => {
                        const IconComponent = strat.icon;
                        const isSelected = strategy === strat.value;
                        return (
                          <button
                            key={strat.value}
                            onClick={() => setStrategy(strat.value as any)}
                            className={`p-4 rounded-xl border-2 transition-all flex items-center ${
                              isSelected 
                                ? 'border-emerald-500 bg-emerald-50' 
                                : 'border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <IconComponent className={`w-5 h-5 mr-3 ${isSelected ? 'text-emerald-600' : 'text-slate-600'}`} />
                            <div className="text-left">
                              <div className="font-medium text-slate-800">{strat.label}</div>
                              <div className="text-sm text-slate-600">{strat.rate}% annuo</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Capitale iniziale */}
                  <div>
                    <label className="block font-semibold text-slate-800 mb-3">
                      Capitale iniziale (quanto hai già)
                    </label>
                    <div className="flex items-center space-x-4">
                      <span className="text-lg font-semibold text-slate-600">€</span>
                      <input
                        type="number"
                        value={initialAmount}
                        onChange={(e) => setInitialAmount(Number(e.target.value))}
                        className="flex-1 px-4 py-3 text-lg border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        min="0"
                        step="100"
                      />
                    </div>
                  </div>

                  {/* Rata personalizzata */}
                  <div>
                    <label className="block font-semibold text-slate-800 mb-3">
                      Versamento mensile personalizzato
                    </label>
                    <div className="flex items-center space-x-4">
                      <span className="text-lg font-semibold text-slate-600">€</span>
                      <input
                        type="number"
                        value={customMonthlyAmount || ''}
                        onChange={(e) => setCustomMonthlyAmount(e.target.value ? Number(e.target.value) : null)}
                        placeholder={`Automatico: €${Math.round(calculations.requiredMonthlyAmount)}`}
                        className="flex-1 px-4 py-3 text-lg border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        min="50"
                        step="50"
                      />
                    </div>
                    {calculations.usingCustomAmount && (
                      <div className="mt-3 p-3 bg-blue-50 rounded-lg text-sm text-blue-800">
                        Con €{customMonthlyAmount}/mese raggiungi l'obiettivo in {Math.round(calculations.actualYearsNeeded)} anni 
                        (all'età di {Math.round(calculations.actualTargetAge)} anni)
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Azioni */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 flex flex-col sm:flex-row gap-4 justify-center"
        >
          <ZenButton
            onClick={handleSaveSimulation}
            variant="primary"
            className="px-8 py-3 text-lg"
            disabled={!user || isSaving}
          >
            {isSaving ? 'Salvataggio...' : 'Salva Piano Famiglia'}
          </ZenButton>
          
          <ZenButton
            onClick={handleExportPDF}
            variant="outline"
            disabled={!currentResult || isExporting}
            className="px-8 py-3 text-lg"
          >
            <FileText className="w-5 h-5 mr-2" />
            {isExporting ? 'Esportando...' : 'Esporta PDF'}
          </ZenButton>
        </motion.div>

        {/* Risultati dettagliati - MODIFICATO CON TASSAZIONE */}
        {currentResult && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-12 bg-white rounded-2xl p-8 shadow-lg"
          >
            <h3 className="text-2xl font-bold text-slate-800 mb-6 text-center">Il tuo piano nel dettaglio</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
              <div className="text-center p-4 bg-emerald-50 rounded-xl">
                <div className="text-2xl font-bold text-emerald-600 mb-1">
                  €{currentResult.finalValue.toLocaleString()}
                </div>
                <div className="text-sm text-slate-600">Valore finale netto</div>
              </div>
              <div className="text-center p-4 bg-slate-50 rounded-xl">
                <div className="text-2xl font-bold text-slate-800 mb-1">
                  €{currentResult.totalInvested.toLocaleString()}
                </div>
                <div className="text-sm text-slate-600">Totale versato</div>
              </div>
              <div className="text-center p-4 bg-emerald-50 rounded-xl">
                <div className="text-2xl font-bold text-emerald-600 mb-1">
                  +€{currentResult.totalGain.toLocaleString()}
                </div>
                <div className="text-sm text-slate-600">Guadagno netto</div>
              </div>
              <div className="text-center p-4 bg-emerald-50 rounded-xl">
                <div className="text-2xl font-bold text-emerald-600 mb-1">
                  {((currentResult.totalGain / currentResult.totalInvested) * 100).toFixed(0)}%
                </div>
                <div className="text-sm text-slate-600">Rendimento netto</div>
              </div>
            </div>

{/* Breakdown fiscale semplificato */}
<div className="bg-slate-50 rounded-xl p-6 mb-6">
  <h4 className="font-semibold text-slate-800 mb-4 text-center">📊 Breakdown Fiscale</h4>
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
    <div className="text-center p-3 bg-white rounded-lg">
      <div className="text-slate-600 mb-1">Valore Lordo</div>
      <div className="font-bold text-slate-800">€{(currentResult.finalValueGross || 0).toLocaleString()}</div>
    </div>
    <div className="text-center p-3 bg-white rounded-lg">
      <div className="text-slate-600 mb-1">Tasse (26%)</div>
      <div className="font-bold text-orange-600">-€{(currentResult.taxAmount || 0).toLocaleString()}</div>
    </div>
    <div className="text-center p-3 bg-emerald-100 rounded-lg border-2 border-emerald-300">
      <div className="text-emerald-700 mb-1">Netto Disponibile</div>
      <div className="font-bold text-emerald-600 text-lg">€{currentResult.finalValue.toLocaleString()}</div>
    </div>
  </div>
  <p className="text-xs text-slate-500 text-center mt-3">
    Le tasse (26%) si applicano solo sul guadagno (€{(currentResult.totalGainGross || 0).toLocaleString()}), non sull'intero importo
  </p>
</div>

        <div className="text-center text-slate-600">
              <p className="mb-2">
                Investendo <strong>€{Math.round(calculations.actualMonthlyAmount)} al mese</strong> con strategia <strong>{calculations.currentStrategy.label}</strong> 
                ({calculations.currentStrategy.rate}% annuo), in {Math.round(calculations.actualYearsNeeded)} anni avrai <strong>€{currentResult.finalValue.toLocaleString()} netti</strong> 
                disponibili per il tuo obiettivo.
              </p>
              <p className="text-sm">
                L'interesse composto trasforma €{currentResult.totalInvested.toLocaleString()} versati 
                in €{currentResult.finalValue.toLocaleString()} netti (€{(currentResult.finalValueGross || 0).toLocaleString()} lordi - €{(currentResult.taxAmount || 0).toLocaleString()} tasse).
              </p>
            </div>

            {/* Disclaimer fiscale */}
            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-xs text-slate-700 leading-relaxed">
                <strong className="text-blue-800">ℹ️ Nota fiscale:</strong> I valori mostrati sono al netto della tassazione italiana 
                sulle plusvalenze (26% sul capital gain). Questa è una stima indicativa; consulta un commercialista per la tua situazione specifica.
              </p>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
