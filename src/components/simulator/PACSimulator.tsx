import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calculator, TrendingUp, Download, FileText, GraduationCap, Heart } from 'lucide-react';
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
import { PACSimulation } from '../../types/simulation.types';

export const PACSimulator: React.FC = () => {
  const { user } = useUserStore();
  const { addSimulation, setCurrentSimulation, setCurrentResult, currentResult } = useSimulationStore();
  const { checkAchievements, updateUserStats, userStats } = useLocalAchievementStore();
  
  const [simulation, setSimulation] = useState<PACSimulation>({
    id: '',
    name: 'Piano per i Miei Figli',
    monthlyAmount: 300,
    duration: 20,
    expectedReturn: 6,
    inflationRate: 2,
    initialAmount: 1000,
    strategy: 'moderato',
    createdAt: new Date(),
    userId: user?.id || ''
  });

  const [showComparison, setShowComparison] = useState(false);
  const [scenarios, setScenarios] = useState<any>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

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
      // Chiama l'API per salvare su Supabase
      const response = await fetch('/api/simulations/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: user.id,
          name: simulation.name,
          monthly_amount: simulation.monthlyAmount,
          duration: simulation.duration,
          expected_return: simulation.expectedReturn,
          inflation_rate: simulation.inflationRate,
          initial_amount: simulation.initialAmount,
          strategy: simulation.strategy
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Errore nel salvataggio');
      }

      // Aggiorna lo store locale con i dati salvati
      const savedSimulation = {
        ...simulation,
        id: result.data.id, // Usa l'ID generato da Supabase
        userId: user.id,
        createdAt: new Date(result.data.created_at)
      };
      
      addSimulation(savedSimulation);
      setCurrentSimulation(savedSimulation);
      
      // Update user stats and check achievements
      const currentStats = useLocalAchievementStore.getState().userStats;
      updateUserStats({
        totalSimulations: currentStats.totalSimulations + 1,
        lastActivityDate: new Date()
      });
      
      // Check for achievements
      const newAchievements = checkAchievements({
        type: 'simulation_created',
        data: {
          duration: simulation.duration,
          strategy: simulation.strategy,
          time: new Date()
        }
      });
      
      // Check for strategy-specific achievements
      console.log('Simulation achievements checked:', newAchievements);
      
      const strategyAchievements = checkAchievements({
        type: 'strategy_used',
        data: {
          strategy: simulation.strategy,
          time: new Date()
        }
      });
      
      console.log('Strategy achievements checked:', strategyAchievements);
      console.log('Simulazione salvata su Supabase:', result.data);
      
    } catch (error) {
      console.error('Errore nel salvataggio:', error);
      // Qui potresti aggiungere un toast di errore
      alert('Errore nel salvataggio della simulazione. Riprova.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExport = () => {
    if (!currentResult) return;
    
    const data = {
      simulation,
      result: currentResult,
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `piano-famiglia-${simulation.name.replace(/\s+/g, '-').toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    // Check for export achievement
    checkAchievements({
      type: 'export',
      data: {
        exportType: 'json',
        time: new Date()
      }
    });
  };

  const handleExportPDF = async () => {
    if (!currentResult) return;
    
    try {
      setIsExporting(true);
      await exportToPDF(simulation, currentResult);
      
      // Check for export achievement
      checkAchievements({
        type: 'export',
        data: {
          exportType: 'pdf',
          time: new Date()
        }
      });
    } catch (error) {
      console.error('Errore export PDF:', error);
      // Qui potresti aggiungere un toast di errore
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
            
            <ParameterInputs
              simulation={simulation}
              onUpdate={setSimulation}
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
                    onClick={handleExport}
                    variant="outline"
                    disabled={!currentResult}
                    className="px-3"
                    title="Scarica Dati Simulazione"
                  >
                    <Download className="w-4 h-4" />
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
            <ResultsVisualization result={currentResult} simulation={simulation} />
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

      {/* Educational Note */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200"
      >
        <h3 className="text-lg font-semibold text-slate-800 mb-3 flex items-center">
          <span className="mr-2">💡</span>
          Perché Iniziare Presto Fa la Differenza
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-slate-600">
          <div>
            <strong className="text-slate-700">Tempo = Alleato:</strong> Più anni hai a disposizione, 
            meno devi versare ogni mese per raggiungere lo stesso obiettivo.
          </div>
          <div>
            <strong className="text-slate-700">Interesse Composto:</strong> I guadagni generano altri guadagni, 
            creando un effetto "palla di neve" che accelera nel tempo.
          </div>
          <div>
            <strong className="text-slate-700">Flessibilità:</strong> Un piano a lungo termine ti permette 
            di adattarti ai cambiamenti della vita familiare.
          </div>
        </div>
      </motion.div>
    </div>
  );
};
