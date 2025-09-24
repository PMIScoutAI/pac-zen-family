import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calculator, TrendingUp, FileSpreadsheet, FileText, GraduationCap, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ParameterInputs } from './ParameterInputs';
import { ResultsVisualization } from './ResultsVisualization';
import { ScenarioComparison } from './ScenarioComparison';
import { ZenButton } from '../shared/ZenButton';
import { ZenQuote } from '../shared/ZenQuote';
import { useSimulationStore } from '../../stores/simulationStore';
import { useUserStore } from '../../stores/userStore';
import { useLocalAchievementStore } from '../../stores/localAchievementStore';
import { calculatePAC, generateScenarios } from '../../utils/pacCalculations';
import { exportToPDF } from '../../utils/pdfExport';
import { exportToCSV } from '../../utils/exportToCSV';
import { PACSimulation } from '../../types/simulation.types';

export const PACSimulator: React.FC = () => {
  const { user } = useUserStore();
  const { addSimulation, setCurrentSimulation, setCurrentResult, currentResult } = useSimulationStore();
  const { checkAchievements, updateUserStats, userStats } = useLocalAchievementStore();
  
  const [simulation, setSimulation] = useState<PACSimulation>({
    id: '',
    name: 'Piano per i Miei Figli',
    monthlyAmount: 250, // CAMBIATO: da 300 a 250
    duration: 16, // CAMBIATO: da 10 a 16 (più realistico per età 2→18)
    expectedReturn: 6,
    inflationRate: 2,
    initialAmount: 1000,
    strategy: 'moderato',
    createdAt: new Date(),
    userId: user?.id || ''
  });

  // Stati per goal-driven approach - AGGIORNATI per sync
  const [childAge, setChildAge] = useState(2); // CAMBIATO: da 8 a 2
  const [targetAge, setTargetAge] = useState(18);
  const [goalAmount, setGoalAmount] = useState(30000);
  const [selectedGoalType, setSelectedGoalType] = useState<string | null>(null);

  const [showComparison, setShowComparison] = useState(false);
  const [scenarios, setScenarios] = useState<any>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);

  // NUOVO: Callback per gestire i cambiamenti dal ParameterInputs
  const handleAgeAndGoalChange = (newChildAge: number, newTargetAge: number, newGoalAmount: number, goalType?: string) => {
    setChildAge(newChildAge);
    setTargetAge(newTargetAge);
    setGoalAmount(newGoalAmount);
    if (goalType) {
      setSelectedGoalType(goalType);
    }
  };

  // Hook per tracciare i cambiamenti nel nome della simulazione e estrarre metadati goal
  useEffect(() => {
    if (simulation.name && simulation.name !== 'Piano per i Miei Figli') {
      // Estrai informazioni goal dal nome simulazione
      if (simulation.name.includes('€')) {
        const amountMatch = simulation.name.match(/€([\d,.]+)/);
        if (amountMatch) {
          const amount = parseInt(amountMatch[1].replace(/[,.]/g, ''));
          if (amount !== goalAmount) {
            setGoalAmount(amount);
          }
        }
      }
      
      // Aggiorna età target basata su durata se diversa
      const calculatedTargetAge = childAge + simulation.duration;
      if (calculatedTargetAge !== targetAge) {
        setTargetAge(calculatedTargetAge);
      }
      
      // Identifica tipo di goal dal nome
      if (simulation.name.includes('Università') && selectedGoalType !== 'university') {
        setSelectedGoalType('university');
      } else if (simulation.name.includes('Casa') && selectedGoalType !== 'house') {
        setSelectedGoalType('house');
      } else if (simulation.name.includes('Sicurezza') && selectedGoalType !== 'general') {
        setSelectedGoalType('general');
      }
    }
  }, [simulation.name, simulation.duration]);

  useEffect(() => {
    if (simulation.monthlyAmount && simulation.duration) {
      const result = calculatePAC(simulation);
      setCurrentResult(result);
      
      if (showComparison) {
        const scenarioResults = generateScenarios(simulation);
        setScenarios(scenarioResults);
      }
    }
  }, [simulation, showComparison, setCurrentResult]);

  const handleSaveSimulation = async () => {
    if (!user) return;
    
    setIsSaving(true);
    
    try {
      // Prepara dati per il salvataggio con metadati goal
      const simulationData = {
        user_id: user.id,
        name: simulation.name,
        monthly_amount: simulation.monthlyAmount,
        duration: simulation.duration,
        expected_return: simulation.expectedReturn,
        inflation_rate: simulation.inflationRate,
        initial_amount: simulation.initialAmount,
        strategy: simulation.strategy,
        // Metadati goal-driven
        child_age: childAge,
        target_age: targetAge,
        goal_amount: goalAmount,
        goal_type: selectedGoalType
      };

      const response = await fetch('/api/simulations/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(simulationData)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Errore nel salvataggio');
      }

      // Aggiorna lo store locale
      const savedSimulation = {
        ...simulation,
        id: result.data.id,
        userId: user.id,
        createdAt: new Date(result.data.created_at)
      };
      
      addSimulation(savedSimulation);
      setCurrentSimulation(savedSimulation);
      
      // Update user stats
      const currentStats = useLocalAchievementStore.getState().userStats;
      updateUserStats({
        totalSimulations: currentStats.totalSimulations + 1,
        lastActivityDate: new Date()
      });
      
      // Check achievements specifici per family goals
      const newAchievements = checkAchievements({
        type: 'family_goal_created',
        data: {
          goalType: selectedGoalType,
          goalAmount: goalAmount,
          childAge: childAge,
          targetAge: targetAge,
          time: new Date()
        }
      });
      
      console.log('Piano famiglia salvato con successo:', result.data);
      
    } catch (error) {
      console.error('Errore nel salvataggio:', error);
      alert('Errore nel salvataggio del piano famiglia. Riprova.');
    } finally {
      setIsSaving(false);
    }
  };

  // NUOVA FUNZIONE: Export Excel invece di JSON
  const handleExportExcel = () => {
    if (!currentResult) return;
    
    setIsExportingExcel(true);
    
    try {
      const exportData = {
        simulation,
        result: currentResult,
        familyData: {
          childAge,
          targetAge,
          goalAmount,
          goalType: selectedGoalType
        },
        exportDate: new Date().toISOString()
      };
      
const result = exportToCSV(exportData); // Rimuovi await
      
      if (result.success) {
        checkAchievements({
          type: 'export',
          data: {
            exportType: 'excel',
            goalType: selectedGoalType,
            time: new Date()
          }
        });
        
        // Feedback visivo di successo
        console.log('Piano famiglia esportato in Excel:', result.fileName);
      } else {
        alert('Errore durante l\'esportazione: ' + result.error);
      }
    } catch (error) {
      console.error('Errore export Excel:', error);
      alert('Errore durante l\'esportazione Excel. Riprova più tardi.');
    } finally {
      setIsExportingExcel(false);
    }
  };

  const handleExportPDF = async () => {
    if (!currentResult) return;
    
    try {
      setIsExporting(true);
      
      // Estendi l'export PDF con informazioni family
      const pdfData = {
        simulation,
        result: currentResult,
        familyData: {
          childAge,
          targetAge,
          goalAmount,
          goalType: selectedGoalType
        }
      };
      
      await exportToPDF(pdfData.simulation, pdfData.result);
      
      checkAchievements({
        type: 'export',
        data: {
          exportType: 'pdf',
          goalType: selectedGoalType,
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
          Scopri quanto mettere da parte oggi per garantire università, casa e opportunità ai tuoi figli.
        </p>
        <p className="text-slate-500 max-w-xl mx-auto text-sm">
          Ogni piccolo versamento costante diventa una grande opportunità per il loro domani.
        </p>

        {/* Goal Summary - Appare quando è stato selezionato un obiettivo */}
        {selectedGoalType && goalAmount && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-6 max-w-md mx-auto"
          >
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
              <div className="flex items-center justify-center mb-2">
                {selectedGoalType === 'university' && <GraduationCap className="w-5 h-5 text-emerald-600 mr-2" />}
                {selectedGoalType === 'house' && <span className="text-emerald-600 mr-2">🏠</span>}
                {selectedGoalType === 'general' && <Heart className="w-5 h-5 text-emerald-600 mr-2" />}
                <span className="font-medium text-emerald-800">
                  Obiettivo: {goalAmount.toLocaleString()}€ per tuo figlio a {targetAge} anni
                </span>
              </div>
              <p className="text-xs text-emerald-600">
                Piano calcolato automaticamente per raggiungerlo
              </p>
            </div>
          </motion.div>
        )}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Parameters */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-1"
        >
          <div className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100">
            <div className="flex items-center mb-6">
              <GraduationCap className="w-6 h-6 text-emerald-600 mr-2" />
              <h2 className="text-xl font-semibold text-slate-800">Obiettivi Familiari</h2>
            </div>
            
            {/* ParameterInputs con callback aggiornato */}
            <ParameterInputs
              simulation={simulation}
              onUpdate={setSimulation}
              onAgeChange={handleAgeAndGoalChange}
            />
            
            <div className="mt-6 space-y-3">
              <ZenButton
                onClick={handleSaveSimulation}
                variant="primary"
                className="w-full"
                disabled={!user || isSaving}
              >
                {isSaving ? 'Salvataggio...' : 'Salva Piano Famiglia'}
              </ZenButton>
              
              <div className="flex space-x-2">
                <ZenButton
                  onClick={() => setShowComparison(!showComparison)}
                  variant="outline"
                  className="flex-1"
                >
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Confronta Scenari
                </ZenButton>
                
                <div className="flex space-x-1">
                  <ZenButton
                    onClick={handleExportPDF}
                    variant="outline"
                    disabled={!currentResult || isExporting}
                    className="px-3"
                    title="Esporta Piano Famiglia PDF"
                  >
                    <FileText className="w-4 h-4" />
                  </ZenButton>
                  
                  <ZenButton
                    onClick={handleExportExcel}
                    variant="outline"
                    disabled={!currentResult || isExportingExcel}
                    className="px-3"
                    title="Esporta Piano Famiglia Excel"
                  >
                    {isExportingExcel ? (
                      <div className="w-4 h-4 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent"></div>
                    ) : (
                      <FileSpreadsheet className="w-4 h-4" />
                    )}
                  </ZenButton>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Results */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2"
        >
          {currentResult ? (
            <ResultsVisualization 
              result={currentResult} 
              simulation={simulation}
              childAge={childAge}
              targetAge={targetAge}
              goalAmount={goalAmount}
            />
          ) : (
            <div className="bg-white rounded-xl p-8 shadow-lg border border-emerald-100 text-center">
              <div className="text-slate-400 mb-4">
                <GraduationCap className="w-16 h-16 mx-auto" />
              </div>
              <h3 className="text-lg font-semibold text-slate-700 mb-2">
                Inizia a Pianificare
              </h3>
              <p className="text-slate-600">
                Seleziona un obiettivo per i tuoi figli e scopri il piano personalizzato
              </p>
              <div className="mt-4 text-sm text-slate-500 space-y-1">
                <p>🎓 Università: €30k-80k</p>
                <p>🏠 Prima Casa: €50k+</p>
                <p>💝 Sicurezza Generale: personalizzabile</p>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Scenario Comparison */}
      {showComparison && scenarios && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <ScenarioComparison scenarios={scenarios} />
        </motion.div>
      )}

      {/* Educational Note con Focus Famiglia */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200"
      >
        <h3 className="text-lg font-semibold text-slate-800 mb-3 flex items-center">
          <span className="mr-2">💡</span>
          Perché un Piano Famiglia Fa la Differenza
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-slate-600">
          <div>
            <strong className="text-slate-700">Iniziare Presto:</strong> Più giovane è tuo figlio, 
            più tempo ha il capitale per crescere. Anche 50€ al mese possono diventare un patrimonio significativo.
          </div>
          <div>
            <strong className="text-slate-700">Obiettivi Realistici:</strong> Sapere esattamente 
            quanto serve per università o casa ti permette di pianificare con precisione invece di sperare.
          </div>
          <div>
            <strong className="text-slate-700">Tranquillità Familiare:</strong> Un piano chiaro 
            riduce l'ansia per il futuro e ti fa sentire un genitore responsabile e previdente.
          </div>
        </div>
      </motion.div>
    </div>
  );
};
