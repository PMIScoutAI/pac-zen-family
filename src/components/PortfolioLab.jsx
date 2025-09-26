/* 
=== AGGIORNAMENTI PORTFOLIO LAB ===

🎯 PROGRESSBAR ANIMATA:
- Barra progressiva che simula "pensiero" dell'AI
- Animazione da 0% a 100% in 2-3 secondi
- Feedback visivo coinvolgente durante attesa

📚 COLLEGAMENTO PAC-ETF SPIEGATO:
- Intro semplice che spiega il legame
- "PAC = investire poco ma spesso negli ETF"
- Linguaggio terza media con esempi concreti

🎮 TEST FINALE CON POPUP:
- Modal carino per il test di maestria
- Domande semplici a risposta multipla
- Certificato virtuale alla fine
- Condivisione risultati social-friendly

📱 UX MIGLIORATA:
- Loading states più coinvolgenti
- Micro-animazioni per engagement
- Feedback positivo costante

🚀 GAMIFICATION COMPLETA!
*/

import React, { useState, useEffect } from 'react';
import { 
  Globe, TrendingUp, Brain, BookOpen, AlertTriangle, GraduationCap, 
  Play, Target, BarChart3, Zap, Award, ChevronDown, ChevronRight,
  DollarSign, Calendar, Users, Lightbulb, Activity, Settings, Trophy, X
} from 'lucide-react';

export const PortfolioLab = () => {
  // Stati esistenti mantenuti
  const [userProgress, setUserProgress] = useState(0);
  const [completedSections, setCompletedSections] = useState(new Set());
  const [expandedSections, setExpandedSections] = useState(new Set(['intro']));
  const [activeSimulation, setActiveSimulation] = useState(null);
  const [riskTolerance, setRiskTolerance] = useState(5);
  const [timeHorizon, setTimeHorizon] = useState(10);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [liveData, setLiveData] = useState({});
  
  // Stati AI migliorati
  const [aiExplanations, setAiExplanations] = useState(new Map());
  const [loadingAI, setLoadingAI] = useState(new Set());
  const [aiProgress, setAiProgress] = useState(new Map());
  
  // Stati test finale
  const [showTestModal, setShowTestModal] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [testScore, setTestScore] = useState(0);
  const [testCompleted, setTestCompleted] = useState(false);

  const toggleSection = (sectionId) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  const completeSection = (sectionId) => {
    const newCompleted = new Set(completedSections);
    newCompleted.add(sectionId);
    setCompletedSections(newCompleted);
    setUserProgress(prev => Math.min(prev + 16, 80)); // Massimo 80% senza test finale
  };

  // Test finale con domande
  const testQuestions = [
    {
      question: "Cos'è un ETF?",
      options: [
        "Un tipo di conto bancario",
        "Un cestino con tanti investimenti diversi",
        "Una criptovaluta",
        "Un prestito"
      ],
      correct: 1
    },
    {
      question: "Cosa significa diversificare?",
      options: [
        "Comprare solo azioni Apple",
        "Investire tutto in un posto",
        "Non mettere tutte le uova nello stesso cestino",
        "Vendere tutto velocemente"
      ],
      correct: 2
    },
    {
      question: "Cos'è un PAC?",
      options: [
        "Un Piano di Accumulo Capitale - investire poco ma spesso",
        "Una banca italiana",
        "Un tipo di ETF rischioso",
        "Un conto corrente speciale"
      ],
      correct: 0
    },
    {
      question: "Gli ETF USA investono principalmente in:",
      options: [
        "Aziende cinesi",
        "Oro e argento",
        "Aziende americane come Apple e Microsoft",
        "Case e appartamenti"
      ],
      correct: 2
    },
    {
      question: "Cosa succede durante una crisi finanziaria?",
      options: [
        "I mercati scendono per sempre",
        "I mercati scendono ma poi si riprendono sempre",
        "Solo gli ETF perdono valore",
        "Bisogna vendere tutto subito"
      ],
      correct: 1
    }
  ];

  const handleTestAnswer = (selectedAnswer) => {
    if (selectedAnswer === testQuestions[currentQuestion].correct) {
      setTestScore(prev => prev + 1);
    }
    
    if (currentQuestion < testQuestions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      setTestCompleted(true);
      // Completa il progresso al 100%
      setUserProgress(100);
    }
  };

  const resetTest = () => {
    setCurrentQuestion(0);
    setTestScore(0);
    setTestCompleted(false);
    setShowTestModal(false);
  };

  // AI migliorata con progress bar animata
  const getAIExplanation = async (topic, buttonId) => {
    if (aiExplanations.has(buttonId)) {
      return; // Già abbiamo la spiegazione
    }

    setLoadingAI(prev => new Set(prev).add(buttonId));
    setAiProgress(prev => new Map(prev).set(buttonId, 0));
    
    // Simula progress bar animata
    const progressInterval = setInterval(() => {
      setAiProgress(prev => {
        const current = prev.get(buttonId) || 0;
        const newProgress = Math.min(current + Math.random() * 15 + 5, 95);
        return new Map(prev).set(buttonId, newProgress);
      });
    }, 200);
    
    try {
      const response = await fetch("/api/portfolio-lab?action=ai-explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, level: 'beginner' })
      });
      
      if (!response.ok) throw new Error(`API Error: ${response.status}`);
      
      const data = await response.json();
      
      // Completa la progress bar
      clearInterval(progressInterval);
      setAiProgress(prev => new Map(prev).set(buttonId, 100));
      
      setTimeout(() => {
        const newExplanations = new Map(aiExplanations);
        newExplanations.set(buttonId, data.explanation);
        setAiExplanations(newExplanations);
        
        setLoadingAI(prev => {
          const newSet = new Set(prev);
          newSet.delete(buttonId);
          return newSet;
        });
        
        setAiProgress(prev => {
          const newMap = new Map(prev);
          newMap.delete(buttonId);
          return newMap;
        });
      }, 500);
      
    } catch (error) {
      console.error('AI Error:', error);
      clearInterval(progressInterval);
      
      const newExplanations = new Map(aiExplanations);
      newExplanations.set(buttonId, '❌ Spiegazione non disponibile al momento. Riprova più tardi!');
      setAiExplanations(newExplanations);
      
      setLoadingAI(prev => {
        const newSet = new Set(prev);
        newSet.delete(buttonId);
        return newSet;
      });
      
      setAiProgress(prev => {
        const newMap = new Map(prev);
        newMap.delete(buttonId);
        return newMap;
      });
    }
  };

  // Market Data semplificato
  const getLiveMarketData = async (symbol) => {
    try {
      const response = await fetch(`/api/portfolio-lab?action=market-data&symbol=${symbol}`);
      if (!response.ok) throw new Error(`Market Error: ${response.status}`);
      
      const data = await response.json();
      setLiveData(prev => ({ ...prev, [symbol]: data }));
    } catch (error) {
      console.error('Market Error:', error);
      // Dati di esempio se l'API non funziona
      setLiveData(prev => ({
        ...prev,
        [symbol]: {
          price: '€' + (40 + Math.random() * 20).toFixed(2),
          change: (Math.random() > 0.5 ? '+' : '-') + (Math.random() * 3).toFixed(1) + '%',
          updated: new Date().toLocaleTimeString()
        }
      }));
    }
  };

  // Simulazione storica semplificata
  const runHistoricalSimulation = async (etfSymbol, crisis, monthlyAmount) => {
    try {
      const response = await fetch("/api/portfolio-lab?action=historical-simulation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ etfSymbol, crisis, monthlyAmount })
      });
      
      if (!response.ok) throw new Error(`Simulation Error: ${response.status}`);
      const data = await response.json();
      setActiveSimulation(data);
    } catch (error) {
      console.error('Simulation Error:', error);
      setActiveSimulation({
        error: 'Simulazione non disponibile',
        crisis: crisis
      });
    }
  };

  // Componenti UI semplificati per mobile

  const ProgressBar = ({ progress }) => (
    <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
      <div 
        className="bg-green-500 h-2 rounded-full transition-all duration-500"
        style={{ width: `${progress}%` }}
      />
    </div>
  );

  const SimpleSlider = ({ label, value, onChange, min = 0, max = 10, unit = '' }) => (
    <div className="mb-4">
      <div className="flex justify-between mb-1">
        <span className="text-sm text-gray-700">{label}</span>
        <span className="text-sm font-bold text-green-600">{value}{unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
      />
      <div className="flex justify-between text-xs text-gray-500 mt-1">
        <span>Poco</span>
        <span>Medio</span>
        <span>Tanto</span>
      </div>
    </div>
  );

  const AIButton = ({ topic, buttonId, children }) => {
    const isLoading = loadingAI.has(buttonId);
    const hasExplanation = aiExplanations.has(buttonId);
    const progress = aiProgress.get(buttonId) || 0;
    
    return (
      <div>
        <button
          onClick={() => getAIExplanation(topic, buttonId)}
          disabled={isLoading}
          className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300 text-white py-2 px-4 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 mb-3"
        >
          {isLoading ? (
            <div className="flex items-center gap-2 w-full">
              <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
              <div className="flex-1">
                <div className="text-xs mb-1">Sto pensando...</div>
                <div className="w-full bg-purple-400 rounded-full h-1.5">
                  <div 
                    className="bg-white h-1.5 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ) : (
            <>
              <Lightbulb className="w-4 h-4" />
              Spiegami meglio!
            </>
          )}
        </button>
        
        {hasExplanation && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4">
            <div 
              className="text-sm text-gray-700 leading-relaxed"
              dangerouslySetInnerHTML={{ 
                __html: aiExplanations.get(buttonId)
                  .replace(/🎯 \*\*(.*?)\*\*/g, '<div class="font-bold text-green-700 mb-2">🎯 $1</div>')
                  .replace(/📊 \*\*(.*?)\*\*/g, '<div class="font-semibold text-gray-700 mt-3 mb-1">📊 $1</div>')
                  .replace(/💡 \*\*(.*?)\*\*/g, '<div class="font-semibold text-yellow-600 mt-3 mb-1">💡 $1</div>')
                  .replace(/⚠️ \*\*(.*?)\*\*/g, '<div class="font-semibold text-red-600 mt-3 mb-1">⚠️ $1</div>')
                  .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                  .replace(/\n/g, '<br/>')
              }}
            />
          </div>
        )}
        {children}
      </div>
    );
  };

  const SectionCard = ({ id, title, icon: Icon, children, locked = false }) => {
    const isExpanded = expandedSections.has(id);
    const isCompleted = completedSections.has(id);
    
    return (
      <div className={`bg-white rounded-lg border-2 transition-all duration-300 mb-4 ${
        isExpanded ? 'border-green-500 shadow-md' : 'border-gray-200'
      } ${locked ? 'opacity-50' : ''}`}>
        <div 
          className="flex items-center justify-between p-4 cursor-pointer"
          onClick={() => !locked && toggleSection(id)}
        >
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${
              isCompleted ? 'bg-green-100 text-green-600' :
              isExpanded ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
            }`}>
              {isCompleted ? <Award className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
              {isCompleted && <span className="text-sm text-green-600">✅ Completato!</span>}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {locked && <span className="text-sm text-gray-500">🔒</span>}
            {!locked && (isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />)}
          </div>
        </div>
        
        {isExpanded && !locked && (
          <div className="px-4 pb-4 border-t border-gray-100">
            <div className="pt-4">
              {children}
            </div>
          </div>
        )}
      </div>
    );
  };

  const HistoricalSimulator = () => (
    <div className="bg-red-50 rounded-lg p-4 border border-red-200">
      <h4 className="text-lg font-semibold text-red-900 mb-3 flex items-center gap-2">
        <BookOpen className="w-5 h-5" />
        📚 Impara dalla Storia
      </h4>
      
      <p className="text-sm text-red-800 mb-4">
        Scopri cosa succedeva se investivi prima delle grandi crisi. 
        Vedrai che alla fine i mercati si riprendono sempre! 📈
      </p>

      <div className="space-y-2 mb-4">
        {[
          { id: 'covid', name: '😷 COVID-19 (2020)', impact: 'Crollo -34%, ripresa in 5 mesi' },
          { id: 'lehman', name: '🏦 Crisi 2008', impact: 'Crollo -57%, ripresa in 4 anni' },
          { id: 'dotcom', name: '💻 Bolla Internet (2000)', impact: 'Crollo -49%, ripresa in 7 anni' }
        ].map((crisis) => (
          <button
            key={crisis.id}
            onClick={() => runHistoricalSimulation('SPY', crisis.id, 500)}
            className="w-full bg-white border border-red-300 rounded-lg p-3 text-left hover:bg-red-50 transition-colors"
          >
            <div className="font-semibold text-sm">{crisis.name}</div>
            <div className="text-xs text-red-600 mt-1">{crisis.impact}</div>
          </button>
        ))}
      </div>

      {activeSimulation && (
        <div className="mt-4 p-3 bg-white rounded-lg border border-red-300">
          <h5 className="font-semibold mb-2">🎯 Risultati: {activeSimulation.crisis}</h5>
          {activeSimulation.error ? (
            <p className="text-red-600 text-sm">{activeSimulation.error}</p>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-4 text-center text-sm">
                <div>
                  <p className="text-xs text-gray-600">Investito</p>
                  <p className="font-bold text-blue-600">€{activeSimulation.totalInvested?.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Valore Finale</p>
                  <p className="font-bold text-green-600">€{activeSimulation.finalValue?.toLocaleString()}</p>
                </div>
              </div>
              
              {activeSimulation.lessons && (
                <div className="mt-3">
                  <h6 className="font-semibold text-sm mb-1">💡 Cosa abbiamo imparato:</h6>
                  <ul className="text-xs space-y-1">
                    {activeSimulation.lessons.slice(0, 2).map((lesson, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-green-500">•</span>
                        <span>{lesson}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header semplificato per mobile */}
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <GraduationCap className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">ETF Gaming Academy</h1>
                <p className="text-sm text-gray-600">Impara investendo, giocando e scoprendo! 🎮</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-medium text-gray-700 mb-1">
                Livello {Math.floor(userProgress/20) + 1}
              </div>
              <div className="w-20">
                <ProgressBar progress={userProgress} />
              </div>
            </div>
          </div>
          
          {/* Disclaimer semplificato */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div className="text-xs text-yellow-800">
                <strong>Modalità Educativa Attiva:</strong> Stai giocando per imparare! 
                Questo non è un consiglio finanziario, ma un simulatore didattico per comprendere gli ETF.
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-4 space-y-4">
        
        {/* NUOVA SEZIONE INTRO: Collegamento PAC-ETF */}
        <SectionCard id="intro" title="Come funziona PAC + ETF" icon={Target}>
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-green-100 to-blue-100 rounded-lg p-4">
              <h4 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <span>🎯</span> Cosa c'entra PAC con gli ETF?
              </h4>
              <div className="space-y-3 text-sm">
                <div className="bg-white rounded-lg p-3 border-l-4 border-green-500">
                  <p><strong>PAC</strong> = Piano di Accumulo del Capitale</p>
                  <p className="text-gray-600">Investire poco ma spesso (es. 100€ al mese) invece di tutto insieme</p>
                </div>
                <div className="bg-white rounded-lg p-3 border-l-4 border-blue-500">
                  <p><strong>ETF</strong> = Il "cestino" dove metti i soldi</p>
                  <p className="text-gray-600">Contiene tante aziende diverse, così se una va male, le altre ti proteggono</p>
                </div>
                <div className="bg-white rounded-lg p-3 border-l-4 border-purple-500">
                  <p><strong>PAC + ETF insieme</strong> = La combo perfetta!</p>
                  <p className="text-gray-600">Come mettere 50€ al mese nel salvadanaio, ma il salvadanaio cresce da solo! 🚀</p>
                </div>
              </div>
            </div>
            
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-3">
                <strong>Esempio pratico:</strong> Invece di comprare 1200€ di ETF tutto insieme, 
                compri 100€ al mese per un anno. Se i prezzi scendono, compri di più. Se salgono, compri di meno. Alla fine hai una media!
              </p>
            </div>
            
            <AIButton topic="Piano di Accumulo del Capitale con ETF - come funziona" buttonId="pac-etf-intro">
              <button 
                onClick={() => completeSection('intro')}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-medium transition-colors"
              >
                ✅ Ho capito il collegamento!
              </button>
            </AIButton>
          </div>
        </SectionCard>

        {/* Sezione 1: Fondamentali ETF */}
        <SectionCard id="basics" title="Fondamentali ETF" icon={Target} locked={!completedSections.has('intro')}>
          <div className="space-y-4">
            <div>
              <h4 className="text-lg font-semibold mb-2">Cos'è un ETF?</h4>
              <p className="text-sm text-gray-700 leading-relaxed mb-3">
                Un ETF è come un "cestino della spesa" pieno di investimenti diversi. 
                Invece di comprare una sola azione (tipo solo mele), compri tutto il cestino 
                (mele, pere, banane...). Così se una va male, le altre ti proteggono! 🍎🍐🍌
              </p>
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  <span>Diversificazione automatica (non metti tutto in un posto)</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <span>Costi bassi (paghi poco per gestirli)</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                  <span>Trasparenza totale (sai sempre cosa compri)</span>
                </div>
              </div>
            </div>
            
            <SimpleSlider 
              label="🎚️ Quanto rischio vuoi prendere?"
              value={riskTolerance}
              onChange={setRiskTolerance}
              max={10}
            />
            
            <AIButton topic="Profilo di rischio negli investimenti ETF" buttonId="risk-profile">
              <button 
                onClick={() => completeSection('basics')}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-medium transition-colors"
              >
                ✅ Ho capito i fondamentali!
              </button>
            </AIButton>
          </div>
        </SectionCard>

        {/* Sezione 2: Geografia Investimenti */}
        <SectionCard id="geography" title="Geografia degli Investimenti" icon={Globe} locked={!completedSections.has('basics')}>
          <div className="space-y-4">
            <div className="bg-gray-100 rounded-lg p-4">
              <h4 className="text-lg font-semibold mb-3">🗺️ Dove nel mondo investire?</h4>
              <p className="text-sm text-gray-700 mb-4">
                Nel mondo ci sono mercati diversi. È come scegliere in quale città aprire un negozio!
              </p>
              
              <div className="grid grid-cols-1 gap-3">
                {[
                  { region: '🇺🇸 USA', description: 'Apple, Microsoft, Google...', etfs: '2000+ ETF', color: 'border-green-400' },
                  { region: '🇪🇺 Europa', description: 'Aziende europee', etfs: '800+ ETF', color: 'border-blue-400' },
                  { region: '🌍 Emergenti', description: 'Paesi in crescita', etfs: '400+ ETF', color: 'border-orange-400' }
                ].map((item, idx) => (
                  <div 
                    key={idx}
                    className={`bg-white rounded-lg p-3 border-2 ${item.color} hover:shadow-md transition-shadow cursor-pointer`}
                    onClick={() => setSelectedRegion(item.region)}
                  >
                    <h5 className="font-semibold text-sm">{item.region}</h5>
                    <p className="text-xs text-gray-600">{item.description}</p>
                    <p className="text-xs font-medium text-blue-600">{item.etfs}</p>
                  </div>
                ))}
              </div>
              
              {selectedRegion && (
                <div className="mt-4">
                  <AIButton topic={`ETF che investono in ${selectedRegion}`} buttonId={`region-${selectedRegion}`} />
                </div>
              )}
            </div>
            
            <button 
              onClick={() => completeSection('geography')}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-medium transition-colors"
            >
              ✅ Ho capito la geografia!
            </button>
          </div>
        </SectionCard>

        {/* Sezione 3: Strategie Tematiche */}
        <SectionCard id="themes" title="Strategie Tematiche" icon={TrendingUp} locked={!completedSections.has('geography')}>
          <div className="space-y-4">
            <p className="text-sm text-gray-700">
              Puoi investire in "temi" specifici. È come scegliere un argomento che ti piace!
            </p>
            
            <div className="grid grid-cols-1 gap-3">
              {[
                { theme: '🤖 Intelligenza Artificiale', description: 'Robot e computer intelligenti', risk: 8 },
                { theme: '🌱 Ambiente', description: 'Energia pulita e sostenibilità', risk: 5 },
                { theme: '🥇 Oro', description: 'Oro come bene rifugio', risk: 4 },
                { theme: '🏥 Sanità', description: 'Medicine e ospedali', risk: 6 }
              ].map((item, idx) => (
                <div key={idx} className="bg-white border border-gray-200 rounded-lg p-3">
                  <div className="flex justify-between items-start mb-2">
                    <h5 className="font-semibold text-sm">{item.theme}</h5>
                    <div className="flex gap-1">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className={`w-2 h-2 rounded-full ${i < Math.ceil(item.risk/3) ? 'bg-red-400' : 'bg-gray-200'}`}></div>
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-gray-600">{item.description}</p>
                </div>
              ))}
            </div>
            
            <AIButton topic="ETF tematici e settoriali - come scegliere" buttonId="themes">
              <button 
                onClick={() => completeSection('themes')}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-medium transition-colors"
              >
                ✅ Ho capito i temi!
              </button>
            </AIButton>
          </div>
        </SectionCard>

        {/* Sezione 4: Simulatore */}
        <SectionCard id="simulation" title="Simulatore Avanzato" icon={BarChart3} locked={!completedSections.has('themes')}>
          <div className="space-y-4">
            <HistoricalSimulator />
            
            <button 
              onClick={() => completeSection('simulation')}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-medium transition-colors"
            >
              ✅ Ho capito le simulazioni!
            </button>
          </div>
        </SectionCard>imenti ETF" buttonId="risk-profile">
              <button 
                onClick={() => completeSection('basics')}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-medium transition-colors"
              >
                ✅ Ho capito i fondamentali!
              </button>
            </AIButton>
          </div>
        </SectionCard>imenti ETF" buttonId="risk-profile">
              <button 
                onClick={() => completeSection('basics')}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-medium transition-colors"
              >
                ✅ Ho capito i fondamentali!
              </button>
            </AIButton>
          </div>
        </SectionCard>

        {/* Sezione 2: Geografia Investimenti */}
        <SectionCard id="geography" title="Geografia degli Investimenti" icon={Globe} locked={!completedSections.has('basics')}>
          <div className="space-y-4">
            <div className="bg-gray-100 rounded-lg p-4">
              <h4 className="text-lg font-semibold mb-3">🗺️ Dove nel mondo investire?</h4>
              <p className="text-sm text-gray-700 mb-4">
                Nel mondo ci sono mercati diversi. È come scegliere in quale città aprire un negozio!
              </p>
              
              <div className="grid grid-cols-1 gap-3">
                {[
                  { region: '🇺🇸 USA', description: 'Apple, Microsoft, Google...', etfs: '2000+ ETF', color: 'border-green-400' },
                  { region: '🇪🇺 Europa', description: 'Aziende europee', etfs: '800+ ETF', color: 'border-blue-400' },
                  { region: '🌍 Emergenti', description: 'Paesi in crescita', etfs: '400+ ETF', color: 'border-orange-400' }
                ].map((item, idx) => (
                  <div 
                    key={idx}
                    className={`bg-white rounded-lg p-3 border-2 ${item.color} hover:shadow-md transition-shadow cursor-pointer`}
                    onClick={() => setSelectedRegion(item.region)}
                  >
                    <h5 className="font-semibold text-sm">{item.region}</h5>
                    <p className="text-xs text-gray-600">{item.description}</p>
                    <p className="text-xs font-medium text-blue-600">{item.etfs}</p>
                  </div>
                ))}
              </div>
              
              {selectedRegion && (
                <div className="mt-4">
                  <AIButton topic={`ETF che investono in ${selectedRegion}`} buttonId={`region-${selectedRegion}`} />
                </div>
              )}
            </div>
            
            <button 
              onClick={() => completeSection('geography')}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-medium transition-colors"
            >
              ✅ Ho capito la geografia!
            </button>
          </div>
        </SectionCard>

        {/* Sezione 3: Strategie Tematiche */}
        <SectionCard id="themes" title="Strategie Tematiche" icon={TrendingUp} locked={!completedSections.has('geography')}>
          <div className="space-y-4">
            <p className="text-sm text-gray-700">
              Puoi investire in "temi" specifici. È come scegliere un argomento che ti piace!
            </p>
            
            <div className="grid grid-cols-1 gap-3">
              {[
                { theme: '🤖 Intelligenza Artificiale', description: 'Robot e computer intelligenti', risk: 8 },
                { theme: '🌱 Ambiente', description: 'Energia pulita e sostenibilità', risk: 5 },
                { theme: '🥇 Oro', description: 'Oro come bene rifugio', risk: 4 },
                { theme: '🏥 Sanità', description: 'Medicine e ospedali', risk: 6 }
              ].map((item, idx) => (
                <div key={idx} className="bg-white border border-gray-200 rounded-lg p-3">
                  <div className="flex justify-between items-start mb-2">
                    <h5 className="font-semibold text-sm">{item.theme}</h5>
                    <div className="flex gap-1">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className={`w-2 h-2 rounded-full ${i < Math.ceil(item.risk/3) ? 'bg-red-400' : 'bg-gray-200'}`}></div>
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-gray-600">{item.description}</p>
                </div>
              ))}
            </div>
            
            <AIButton topic="ETF tematici e settoriali - come scegliere" buttonId="themes">
              <button 
                onClick={() => completeSection('themes')}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-medium transition-colors"
              >
                ✅ Ho capito i temi!
              </button>
            </AIButton>
          </div>
        </SectionCard>

        {/* Sezione 4: Simulatore */}
        <SectionCard id="simulation" title="Simulatore Avanzato" icon={BarChart3} locked={!completedSections.has('themes')}>
          <div className="space-y-4">
            <HistoricalSimulator />
            
            <button 
              onClick={() => completeSection('simulation')}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-medium transition-colors"
            >
              ✅ Ho capito le simulazioni!
            </button>
          </div>
        </SectionCard>

        {/* Sezione 5: Test Finale con Modal */}
        <SectionCard id="mastery" title="Test di Maestria" icon={Award} locked={!completedSections.has('simulation')}>
          <div className="text-center py-6">
            <Trophy className="w-12 h-12 text-yellow-500 mx-auto mb-3" />
            <h4 className="text-lg font-bold mb-2">Diventa un ETF Master!</h4>
            <p className="text-sm text-gray-600 mb-4">
              Rispondi a 5 domande semplici per ottenere il tuo certificato!
            </p>
            <button 
              onClick={() => setShowTestModal(true)}
              className="bg-yellow-500 hover:bg-yellow-600 text-white py-3 px-6 rounded-lg font-bold transition-colors"
            >
              🎯 Inizia il Test!
            </button>
          </div>
        </SectionCard>
      </main>

      {/* Modal Test Finale */}
      {showTestModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[80vh] overflow-hidden shadow-2xl">
            {!testCompleted ? (
              <>
                {/* Header del test */}
                <div className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-bold">Test ETF Master</h2>
                      <p className="text-sm opacity-90">
                        Domanda {currentQuestion + 1} di {testQuestions.length}
                      </p>
                    </div>
                    <button
                      onClick={() => setShowTestModal(false)}
                      className="text-white hover:text-gray-200 transition-colors"
                    >
                      <X size={24} />
                    </button>
                  </div>
                  {/* Progress bar del test */}
                  <div className="w-full bg-yellow-400 bg-opacity-30 rounded-full h-2 mt-3">
                    <div 
                      className="bg-white h-2 rounded-full transition-all duration-500"
                      style={{ width: `${((currentQuestion + 1) / testQuestions.length) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Contenuto domanda */}
                <div className="p-6">
                  <h3 className="text-lg font-semibold mb-4 text-gray-800">
                    {testQuestions[currentQuestion].question}
                  </h3>
                  
                  <div className="space-y-3">
                    {testQuestions[currentQuestion].options.map((option, index) => (
                      <button
                        key={index}
                        onClick={() => handleTestAnswer(index)}
                        className="w-full text-left p-3 rounded-lg border-2 border-gray-200 hover:border-yellow-400 hover:bg-yellow-50 transition-all duration-200"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-6 h-6 rounded-full border-2 border-gray-300 flex items-center justify-center text-sm font-bold">
                            {String.fromCharCode(65 + index)}
                          </div>
                          <span className="text-sm">{option}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              /* Risultati del test */
              <div className="text-center p-6">
                <div className="mb-6">
                  {testScore >= 4 ? (
                    <>
                      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Trophy className="w-10 h-10 text-yellow-500" />
                      </div>
                      <h2 className="text-2xl font-bold text-green-600 mb-2">
                        🎉 Complimenti!
                      </h2>
                      <p className="text-gray-600 mb-4">
                        Hai superato il test con {testScore}/5 risposte corrette!
                        Sei ufficialmente un <strong>ETF Master</strong>! 🏆
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <BookOpen className="w-10 h-10 text-orange-500" />
                      </div>
                      <h2 className="text-2xl font-bold text-orange-600 mb-2">
                        Quasi ci siamo! 💪
                      </h2>
                      <p className="text-gray-600 mb-4">
                        Hai fatto {testScore}/5 risposte corrette.
                        Rileggi le sezioni e riprova!
                      </p>
                    </>
                  )}
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={resetTest}
                    className="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-3 px-4 rounded-lg font-medium transition-colors"
                  >
                    Riprova Test
                  </button>
                  <button
                    onClick={() => {
                      setShowTestModal(false);
                      if (testScore >= 4) {
                        setUserProgress(100);
                        completeSection('mastery');
                      }
                    }}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-medium transition-colors"
                  >
                    Continua
                  </button>
                </div>

                {testScore >= 4 && (
                  <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-xs text-green-700">
                      🎓 <strong>Certificato ETF Master sbloccato!</strong><br/>
                      Ora conosci le basi per investire con i PAC negli ETF in modo consapevole.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer semplificato */}
      <footer className="bg-white border-t mt-6">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-gray-700">
                <strong>Disclaimer:</strong> Questo è un simulatore educativo. 
                Non è un consiglio finanziario. Chiedi sempre a un esperto prima di investire soldi veri.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
