import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  Target, 
  TrendingUp, 
  Settings, 
  GraduationCap, 
  Home, 
  Heart,
  Euro,
  Calendar,
  Shield,
  ChevronRight,
  Star
} from 'lucide-react';

// Local type definition
interface PACSimulation {
  name: string;
  initialAmount: number;
  monthlyAmount: number;
  duration: number;
  expectedReturn: number;
  inflationRate: number;
  strategy: 'conservativo' | 'moderato' | 'aggressivo';
}

// Helper function con tassazione
const CAPITAL_GAINS_TAX_RATE = 0.26;

const calculateMonthlyPaymentForGoal = (
  goalAmountNet: number, // NETTO dopo tasse
  durationInYears: number,
  annualReturn: number,
  initialAmount: number
): { monthlyPayment: number } => {
  const months = durationInYears * 12;
  const monthlyRate = annualReturn / 100 / 12;

  if (months <= 0) return { monthlyPayment: 0 };
  
  let targetAmountGross = goalAmountNet * 1.15;
  let monthlyPayment = 0;
  let iterations = 0;
  const maxIterations = 15;
  
  while (iterations < maxIterations) {
    let adjustedTarget = targetAmountGross;
    
    if (initialAmount > 0) {
      const initialContribution = initialAmount * Math.pow(1 + monthlyRate, months);
      adjustedTarget = targetAmountGross - initialContribution;
    }
    
    if (monthlyRate > 0 && adjustedTarget > 0) {
      monthlyPayment = adjustedTarget * monthlyRate / (Math.pow(1 + monthlyRate, months) - 1);
    } else if (adjustedTarget > 0) {
      monthlyPayment = adjustedTarget / months;
    } else {
      monthlyPayment = 0;
      break;
    }
    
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
    
    const totalInvested = initialAmount + (monthlyPayment * months);
    const totalGainGross = testValueGross - totalInvested;
    const taxAmount = Math.max(0, totalGainGross * CAPITAL_GAINS_TAX_RATE);
    const testValueNet = testValueGross - taxAmount;
    
    const difference = testValueNet - goalAmountNet;
    const tolerance = goalAmountNet * 0.005;
    
    if (Math.abs(difference) < tolerance) break;
    
    if (difference < 0) {
      targetAmountGross += (goalAmountNet - testValueNet) * 1.3;
    } else {
      targetAmountGross -= (testValueNet - goalAmountNet) * 0.8;
    }
    
    iterations++;
  }
  
  return { monthlyPayment: Math.max(0, monthlyPayment) };
};

// CSS for WheelPicker
const pickerStyles = `
  .picker-container {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
  .picker-container::-webkit-scrollbar {
    display: none;
  }
`;

// WheelPicker Component (for Mobile)
const WheelPicker = ({ min, max, value, onChange, label, unit }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const scrollTimeout = useRef<number | null>(null);
  const ITEM_HEIGHT = 40;
  const CONTAINER_HEIGHT = 160;
  const PADDING = (CONTAINER_HEIGHT - ITEM_HEIGHT) / 2;

  const numbers = Array.from({ length: Math.max(0, max - min + 1) }, (_, i) => min + i);

  useEffect(() => {
    if (scrollRef.current) {
      const initialIndex = numbers.indexOf(value);
      if (initialIndex !== -1) {
        scrollRef.current.scrollTop = initialIndex * ITEM_HEIGHT;
      }
    }
  }, [value, numbers]);

  const handleScroll = () => {
    if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
    
    scrollTimeout.current = window.setTimeout(() => {
      if (scrollRef.current) {
        const scrollTop = scrollRef.current.scrollTop;
        const index = Math.round(scrollTop / ITEM_HEIGHT);
        const newValue = numbers[index];
        
        scrollRef.current.scrollTo({ top: index * ITEM_HEIGHT, behavior: 'smooth' });

        if (newValue !== undefined && newValue !== value) {
          onChange(newValue);
        }
      }
    }, 150);
  };

  return (
    <div className="flex flex-col items-center space-y-2">
      <label className="block text-sm font-medium text-slate-700">{label}</label>
      <div className="relative" style={{ height: `${CONTAINER_HEIGHT}px`, width: '100px' }}>
        <div ref={scrollRef} onScroll={handleScroll} className="picker-container h-full w-full overflow-y-scroll">
          <div style={{ height: `${PADDING}px` }}></div>
          {numbers.map((num) => (
            <div key={num} className="flex items-center justify-center text-2xl text-slate-500" style={{ height: `${ITEM_HEIGHT}px` }}>
              {num}
            </div>
          ))}
          <div style={{ height: `${PADDING}px` }}></div>
        </div>
        <div className="absolute inset-0 pointer-events-none" style={{ background: `linear-gradient(to bottom, rgba(240, 249, 255, 1) 0%, rgba(240, 249, 255, 0) 40%, rgba(240, 249, 255, 0) 60%, rgba(240, 249, 255, 1) 100%)` }}></div>
        <div className="absolute top-1/2 left-0 right-0 pointer-events-none" style={{ height: `${ITEM_HEIGHT}px`, marginTop: `-${ITEM_HEIGHT / 2}px`, borderTop: '2px solid #34d399', borderBottom: '2px solid #34d399' }}></div>
        <div className="absolute top-1/2 right-3 text-sm text-slate-500 pointer-events-none" style={{ marginTop: '-8px'}}>{unit}</div>
      </div>
    </div>
  );
};

interface ParameterInputsProps {
  simulation: PACSimulation;
  onUpdate: (simulation: PACSimulation) => void;
  onAgeChange?: (childAge: number, targetAge: number, goalAmount: number, goalType?: string) => void;
}

export const ParameterInputs: React.FC<ParameterInputsProps> = ({ 
  simulation, 
  onUpdate, 
  onAgeChange 
}) => {
  // States
  const [isMobile, setIsMobile] = useState(false);
  const [showQuickStart, setShowQuickStart] = useState(true);
  const [selectedQuickGoal, setSelectedQuickGoal] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [childAge, setChildAge] = useState(2);
  const [targetAge, setTargetAge] = useState(18);
  const [goalAmount, setGoalAmount] = useState(30000);
  const [tempChildAge, setTempChildAge] = useState(childAge);
  const [tempTargetAge, setTempTargetAge] = useState(targetAge);

  useEffect(() => {
    const styleTag = document.createElement("style");
    styleTag.innerHTML = pickerStyles;
    document.head.appendChild(styleTag);

    const checkScreenSize = () => setIsMobile(window.innerWidth < 768);
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);

    return () => {
      document.head.removeChild(styleTag);
      window.removeEventListener('resize', checkScreenSize);
    };
  }, []);

  useEffect(() => setTempChildAge(childAge), [childAge]);
  useEffect(() => setTempTargetAge(targetAge), [targetAge]);

  // Data
  const getPresetGoals = () => {
    const duration = Math.max(1, targetAge - childAge);
    const expectedReturn = 6;
    
    const goals = [
        { id: 'university', title: 'Università Pubblica', amount: 30000, icon: GraduationCap, description: 'Tasse universitarie + spese di vita per 5 anni', color: 'from-blue-500 to-indigo-600', popular: true },
        { id: 'university_premium', title: 'Università Privata', amount: 50000, icon: Star, description: 'Università privata o master all\'estero', color: 'from-purple-500 to-pink-600', popular: true },
        { id: 'house_deposit', title: 'Prima Casa', amount: 75000, icon: Home, description: 'Anticipo per acquisto prima casa', color: 'from-emerald-500 to-teal-600', popular: false },
        { id: 'security_fund', title: 'Fondo Sicurezza', amount: 100000, icon: Shield, description: 'Capitale di sicurezza per il futuro', color: 'from-amber-500 to-orange-600', popular: false }
    ];

    return goals.map(goal => {
      const paymentCalc = calculateMonthlyPaymentForGoal(goal.amount, duration, expectedReturn, simulation.initialAmount);
      return { ...goal, monthlyPayment: Math.round(paymentCalc.monthlyPayment), duration };
    });
  };

  const presetGoals = getPresetGoals();

  const strategies = [
    { value: 'conservativo', label: 'Conservativo', description: 'Sicurezza prima di tutto', rate: '4', icon: Shield },
    { value: 'moderato', label: 'Moderato', description: 'Equilibrio rischio-rendimento', rate: '6', icon: Target },
    { value: 'aggressivo', label: 'Aggressivo', description: 'Massimizza la crescita', rate: '8', icon: TrendingUp }
  ];
  
  // Event Handlers
  const handleChildAgeChange = (newAge: number) => {
    setChildAge(newAge);
    const newTargetAge = Math.max(newAge + 1, targetAge);
    if(newTargetAge !== targetAge) setTargetAge(newTargetAge);
    
    const newDuration = Math.max(1, newTargetAge - newAge);
    recalculatePlan(goalAmount, newDuration, simulation.expectedReturn, simulation.initialAmount);
    if (onAgeChange) onAgeChange(newAge, newTargetAge, goalAmount, selectedQuickGoal || undefined);
  };

  const handleTargetAgeChange = (newAge: number) => {
    setTargetAge(newAge);
    const newDuration = Math.max(1, newAge - childAge);
    recalculatePlan(goalAmount, newDuration, simulation.expectedReturn, simulation.initialAmount);
    if (onAgeChange) onAgeChange(childAge, newAge, goalAmount, selectedQuickGoal || undefined);
  };
  
  const handleGoalAmountChange = (newAmount: number) => {
    setGoalAmount(newAmount);
    const duration = Math.max(1, targetAge - childAge);
    
    // SEMPRE ricalcola la rata mensile quando cambia l'obiettivo
    const paymentCalc = calculateMonthlyPaymentForGoal(newAmount, duration, simulation.expectedReturn, simulation.initialAmount);
    const roundedPayment = Math.max(50, Math.round(paymentCalc.monthlyPayment / 5) * 5); // Minimo €50/mese
    
    // Aggiorna la simulazione con la nuova rata calcolata
    onUpdate({ 
      ...simulation, 
      monthlyAmount: roundedPayment, 
      duration: duration
    });
    
    if (onAgeChange) onAgeChange(childAge, targetAge, newAmount, selectedQuickGoal || undefined);
  };

  const handleStrategyChange = (strategy: PACSimulation['strategy']) => {
    const returnRates = { 'conservativo': 4, 'moderato': 6, 'aggressivo': 8 };
    const newExpectedReturn = returnRates[strategy];
    const duration = Math.max(1, targetAge - childAge);
    recalculatePlan(goalAmount, duration, newExpectedReturn, simulation.initialAmount, strategy);
  };

  const handlePresetGoalSelect = (goal: any) => {
    setSelectedQuickGoal(goal.id);
    setGoalAmount(goal.amount);
    const duration = Math.max(1, targetAge - childAge);
    const paymentCalc = calculateMonthlyPaymentForGoal(goal.amount, duration, simulation.expectedReturn, simulation.initialAmount);
    const updatedSimulation = { ...simulation, name: `${goal.title} - €${goal.amount.toLocaleString()}`, monthlyAmount: Math.round(paymentCalc.monthlyPayment), duration };
    onUpdate(updatedSimulation);
    if (onAgeChange) onAgeChange(childAge, targetAge, goal.amount, goal.id);
    setShowAdvanced(true);
  };

  const recalculatePlan = (currentGoalAmount, duration, expectedReturn, initialAmount, strategy = simulation.strategy) => {
    // SEMPRE ricalcola se c'è un goal amount (anche senza selectedQuickGoal)
    if (currentGoalAmount > 0) {
      const paymentCalc = calculateMonthlyPaymentForGoal(currentGoalAmount, duration, expectedReturn, initialAmount);
      const roundedPayment = Math.max(50, Math.round(paymentCalc.monthlyPayment / 5) * 5);
      onUpdate({ 
        ...simulation, 
        monthlyAmount: roundedPayment, 
        duration, 
        expectedReturn, 
        strategy 
      });
    } else {
      onUpdate({ ...simulation, duration, expectedReturn, strategy });
    }
  };

  const handleManualMonthlyAmountChange = (newAmount: number) => {
    setSelectedQuickGoal(null);
    onUpdate({ ...simulation, monthlyAmount: newAmount });
    if (onAgeChange) onAgeChange(childAge, targetAge, goalAmount, undefined);
  };

  // Render Logic
  const renderAgeInputs = (isAdvanced = false) => {
    if (isMobile) {
      return (
        <div className={`flex justify-center items-start gap-4 ${isAdvanced ? 'mb-4' : ''}`}>
           <WheelPicker label={isAdvanced ? "👶 Età Attuale Figlio/a" : "Età attuale"} min={0} max={25} value={childAge} onChange={handleChildAgeChange} unit="anni" />
           <WheelPicker label={isAdvanced ? "🎯 Età Obiettivo" : "Età obiettivo"} min={childAge + 1} max={30} value={targetAge} onChange={handleTargetAgeChange} unit="anni" />
        </div>
      );
    }

    return (
      <div className={`grid grid-cols-2 gap-4 ${isAdvanced ? 'w-full' : ''}`}>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">{isAdvanced ? "👶 Età Attuale Figlio/a" : "Età attuale"}</label>
          <input type="number" value={tempChildAge} onChange={(e) => setTempChildAge(Number(e.target.value))} onBlur={() => handleChildAgeChange(tempChildAge)} onKeyDown={(e) => { if(e.key === 'Enter') handleChildAgeChange(tempChildAge) }} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"/>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">{isAdvanced ? "🎯 Età Obiettivo" : "Età obiettivo"}</label>
          <input type="number" value={tempTargetAge} onChange={(e) => setTempTargetAge(Number(e.target.value))} onBlur={() => handleTargetAgeChange(tempTargetAge)} onKeyDown={(e) => { if(e.key === 'Enter') handleTargetAgeChange(tempTargetAge) }} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" min={childAge + 1}/>
        </div>
      </div>
    );
  };

  if (showQuickStart && !showAdvanced) {
    return (
      <div className="space-y-6">
        <div className="text-center mb-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-2">Per Cosa Vuoi Risparmiare?</h3>
          <p className="text-sm text-slate-600">Scegli un obiettivo e calcoleremo automaticamente il piano perfetto</p>
        </div>

        <div className="bg-blue-50 rounded-xl p-4 border border-blue-200 mb-6">
          <h4 className="font-semibold text-slate-800 mb-3 text-center">👶 Prima, parlami di tuo figlio/a</h4>
          {renderAgeInputs()}
          <div className="text-center mt-3 text-sm text-slate-600">
            Hai <strong>{Math.max(1, targetAge - childAge)} anni</strong> per raggiungere l'obiettivo
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {presetGoals.map((goal) => {
            const IconComponent = goal.icon;
            return (
              <motion.div key={goal.id} whileHover={{ scale: 1.02 }} className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedQuickGoal === goal.id ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 hover:border-slate-300 hover:shadow-lg'}`} onClick={() => handlePresetGoalSelect(goal)}>
                {goal.popular && <div className="absolute -top-2 -right-2 bg-amber-500 text-white text-xs px-2 py-1 rounded-full font-medium">Popolare</div>}
                <div className={`w-12 h-12 bg-gradient-to-br ${goal.color} rounded-lg flex items-center justify-center mb-3`}><IconComponent className="w-6 h-6 text-white" /></div>
                <h3 className="font-semibold text-slate-800 mb-1">{goal.title}</h3>
                <p className="text-2xl font-bold text-slate-800 mb-2">€{goal.amount.toLocaleString()}</p>
                <p className="text-sm text-slate-600 mb-3">{goal.description}</p>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-lg font-bold text-emerald-600">€{goal.monthlyPayment}/mese</div>
                    <div className="text-xs text-slate-500">per {goal.duration} anni</div>
                  </div>
                  <div className="text-xs text-slate-500">Piano calcolato</div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400 absolute top-4 right-4" />
              </motion.div>
            );
          })}
        </div>

        <motion.div whileHover={{ scale: 1.02 }} className="p-4 rounded-xl border-2 border-dashed border-slate-300 hover:border-slate-400 cursor-pointer transition-all text-center" onClick={() => { setShowAdvanced(true); setSelectedQuickGoal('custom'); }}>
          <Settings className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <h3 className="font-semibold text-slate-800 mb-1">Obiettivo Personalizzato</h3>
          <p className="text-sm text-slate-600">Configura manualmente tutti i parametri</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button onClick={() => { setSelectedQuickGoal(null); setShowAdvanced(false); setShowQuickStart(true); setChildAge(2); setTargetAge(18); setGoalAmount(30000); onUpdate({ ...simulation, name: 'Piano per i Miei Figli', monthlyAmount: 250, duration: 16, strategy: 'moderato', expectedReturn: 6 }); if (onAgeChange) { onAgeChange(2, 18, 30000, undefined); } }} className="text-sm text-slate-600 hover:text-slate-800 mb-4 flex items-center">
        <ChevronRight className="w-4 h-4 mr-1 rotate-180" />
        Torna alle opzioni rapide
      </button>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">Nome Piano</label>
        <input type="text" value={simulation.name} onChange={(e) => onUpdate({ ...simulation, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500" placeholder="Es. Università Marco - Piano Famiglia" />
      </div>

      <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center"><Heart className="w-5 h-5 text-emerald-600 mr-2" />Obiettivo Famiglia</h3>
        
        {renderAgeInputs(true)}

        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-700 mb-2">💰 Importo Obiettivo</label>
          <div className="relative">
            <Euro className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input type="number" value={goalAmount} onChange={(e) => handleGoalAmountChange(Number(e.target.value))} className="w-full pl-10 pr-4 py-3 text-lg font-semibold border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" min="5000" max="200000" step="1000" />
          </div>
          <div className="mt-2">
            <input type="range" min="5000" max="100000" step="5000" value={Math.min(goalAmount, 100000)} onChange={(e) => handleGoalAmountChange(Number(e.target.value))} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer" />
            <div className="flex justify-between text-xs text-slate-500 mt-1"><span>€5k</span><span>€50k</span><span>€100k+</span></div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-3 border border-emerald-300">
          <div className="text-sm font-medium text-slate-800 mb-2">📋 Piano Calcolato Automaticamente</div>
          <div className="grid grid-cols-3 gap-4 text-xs">
            <div className="text-center"><div className="text-slate-600">Durata</div><div className="font-bold text-emerald-600">{Math.max(1, targetAge - childAge)} anni</div></div>
            <div className="text-center"><div className="text-slate-600">Obiettivo</div><div className="font-bold text-blue-600">€{goalAmount.toLocaleString()}</div></div>
            <div className="text-center"><div className="text-slate-600">Rata Calcolata</div><div className="font-bold text-slate-800">€{simulation.monthlyAmount}/mese</div></div>
          </div>
          <div className="text-xs text-emerald-600 text-center mt-2">✅ La rata è calcolata per raggiungere esattamente l'obiettivo</div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-3">Approccio di Investimento</label>
        <div className="space-y-2">
          {strategies.map((strategy) => {
            const IconComponent = strategy.icon;
            const isSelected = simulation.strategy === strategy.value;
            return (
              <motion.div key={strategy.value} whileHover={{ scale: 1.02 }} className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${isSelected ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 hover:border-slate-300'}`} onClick={() => handleStrategyChange(strategy.value as PACSimulation['strategy'])}>
                <div className="flex items-center">
                  <IconComponent className={`w-5 h-5 mr-3 ${isSelected ? 'text-emerald-600' : 'text-slate-600'}`} />
                  <div className="flex-1"><div className="font-medium text-slate-800">{strategy.label}</div><div className="text-sm text-slate-600">{strategy.description}</div><div className="text-xs text-slate-500 mt-1">Rendimento stimato: ~{strategy.rate}% annuo</div></div>
                  <div className={`w-4 h-4 rounded-full border-2 transition-all ${isSelected ? 'border-emerald-500 bg-emerald-500' : 'border-slate-300'}`} />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {!isMobile && (
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center"><Settings className="w-5 h-5 text-slate-600 mr-2" />Parametri Tecnici</h3>
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-2"><Euro className="w-4 h-4 inline mr-1" />Capitale Iniziale (€)</label>
            <input type="number" value={simulation.initialAmount} onChange={(e) => { const newInitial = Number(e.target.value); recalculatePlan(goalAmount, Math.max(1, targetAge - childAge), simulation.expectedReturn, newInitial); onUpdate({...simulation, initialAmount: newInitial}) }} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500" min="0" step="100" />
            <p className="text-xs text-slate-500 mt-1">Quanto hai già messo da parte</p>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-2"><Euro className="w-4 h-4 inline mr-1" />Versamento Mensile (€)</label>
            {selectedQuickGoal && selectedQuickGoal !== 'custom' ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                <div className="text-2xl font-bold text-emerald-600 text-center">€{simulation.monthlyAmount}</div>
                <div className="text-sm text-emerald-600 text-center mb-2">Calcolato automaticamente per il tuo obiettivo</div>
                <button 
                  onClick={() => setSelectedQuickGoal('custom')}
                  className="text-xs text-slate-600 underline hover:text-slate-800 w-full text-center"
                >
                  Modifica manualmente
                </button>
              </div>
            ) : (
              <input 
                type="number" 
                value={simulation.monthlyAmount} 
                onChange={(e) => handleManualMonthlyAmountChange(Number(e.target.value))} 
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500" 
                min="50" 
                step="50" 
              />
            )}
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-2"><Calendar className="w-4 h-4 inline mr-1" />Durata Piano (anni)</label>
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3"><div className="text-center"><div className="text-2xl font-bold text-emerald-600">{Math.max(1, targetAge - childAge)} anni</div><div className="text-sm text-slate-600">Da {childAge} anni a {targetAge} anni</div></div></div>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-2"><TrendingUp className="w-4 h-4 inline mr-1" />Rendimento Atteso Annuo (%)</label>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center"><div className="text-2xl font-bold text-blue-600">{simulation.expectedReturn}%</div><div className="text-sm text-blue-600">Strategia {simulation.strategy}</div></div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Tasso di Inflazione (%)</label>
            <div className="space-y-2">
              <input type="range" min="0" max="5" step="0.1" value={simulation.inflationRate} onChange={(e) => onUpdate({ ...simulation, inflationRate: Number(e.target.value) })} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer" />
              <div className="flex justify-between text-xs text-slate-600"><span>0%</span><span className="font-medium text-orange-600">{simulation.inflationRate}%</span><span>5%</span></div>
            </div>
            <p className="text-xs text-slate-500 mt-1">Considera l'aumento dei costi nel tempo</p>
          </div>
        </div>
      )}
    </div>
  );
};
