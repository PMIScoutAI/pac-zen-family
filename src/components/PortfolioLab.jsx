const HistoricalSimulator = () => (
    <div className="bg-red-50 rounded-lg p-6 border border-red-200">
      <h4 className="text-lg font-semibold text-red-900 mb-4 flex items-center gap-2">
        <BookOpen className="w-5 h-5" />
        📚 Lezioni dalla Storia Finanziaria
      </h4>
      
      <p className="text-sm text-red-800 mb-4">
        Scopri cosa sarebbe successo se avessi investito prima delle grandi crisi storiche. 
        Impara l'importanza dell'orizzonte temporale! 🎓
      </p>

      <div className="grid md:grid-cols-3 gap-4 mb-4">
        {[
          { id: 'covid', name: '😷 COVID-19', period: '2020', impact: 'Crollo -34%, recupero 5 mesi' },
          { id: 'lehman', name: '🏦 Lehman Bros', period: '2008', impact: 'Crollo -57%, recupero 4 anni' },
          { id: 'dotcom', name: '💻 Dot-Com', period: '2000', impact: 'Crollo -49%, recupero 7 anni' }
        ].map((crisis) => (
          <button
            key={crisis.id}
            onClick={() => runHistoricalSimulation('SPY', crisis.id, 500)}
            className="bg-white border border-red-300 rounded-lg p-3 text-left hover:bg-red-50 transition-colors"
          >
            <div className="font-semibold text-sm">{crisis.name}</div>
            <div className="text-xs text-gray-600">{crisis.period}</div>
            <div className="text-xs text-red-600 mt-1">{crisis.impact}</div>
          </button>
        ))}
      </div>

      {activeSimulation && (
        <div className="mt-4 p-4 bg-white rounded-lg border border-red-300">
          <h5 className="font-semibold mb-2">🎯 Risultati Simulazione: {activeSimulation.crisis}</h5>
          {activeSimulation.error ? (
            <p className="text-red-600 text-sm">{activeSimulation.error}</p>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <p className="text-xs text-gray-600">Investito Totale</p>
                  <p className="font-bold text-blue-600">€{activeSimulation.totalInvested?.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Valore Finale</p>
                  <p className="font-bold text-green-600">€{activeSimulation.finalValue?.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Rendimento</p>
                  <p className={`font-bold ${activeSimulation.totalReturn >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {activeSimulation.totalReturn >= 0 ? '+' : ''}{activeSimulation.totalReturn}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Perdita Max</p>
                  <p className="font-bold text-red-600">{activeSimulation.maxDrawdown}%</p>
                </div>
              </div>
              
              {activeSimulation.lessons && (
                <div className="mt-4">
                  <h6 className="font-semibold text-sm mb-2">💡 Lezioni Apprese:</h6>
                  <ul className="text-xs space-y-1">
                    {activeSimulation.lessons.map((lesson, idx) => (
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
  );import React, { useState, useEffect } from 'react';
import { 
  Globe, TrendingUp, Brain, BookOpen, AlertTriangle, GraduationCap, 
  Play, Target, BarChart3, Zap, Award, ChevronDown, ChevronRight,
  DollarSign, Calendar, Users, Lightbulb, Activity, Settings, Trophy
} from 'lucide-react';

export const PortfolioLab = () => {
  // Gaming State
  const [userProgress, setUserProgress] = useState(0);
  const [completedSections, setCompletedSections] = useState(new Set());
  const [expandedSections, setExpandedSections] = useState(new Set(['basics']));
  const [activeSimulation, setActiveSimulation] = useState(null);

  // Interactive States
  const [riskTolerance, setRiskTolerance] = useState(5);
  const [timeHorizon, setTimeHorizon] = useState(10);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [aiExplanationLevel, setAiExplanationLevel] = useState('intermediate');
  
  // API States
  const [liveData, setLiveData] = useState({});
  const [aiInsights, setAiInsights] = useState('');
  const [isLoadingAI, setIsLoadingAI] = useState(false);

  // Gaming Data Structure
  const learningPath = [
    { id: 'basics', title: 'Fondamentali ETF', progress: 0, unlocked: true },
    { id: 'geography', title: 'Geografia Investimenti', progress: 0, unlocked: false },
    { id: 'themes', title: 'Strategie Tematiche', progress: 0, unlocked: false },
    { id: 'simulation', title: 'Simulatore Avanzato', progress: 0, unlocked: false },
    { id: 'mastery', title: 'Test Finale', progress: 0, unlocked: false }
  ];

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
    setUserProgress(prev => Math.min(prev + 20, 100));
  };

  // AI Integration tramite Vercel API unificata
  const getAIExplanation = async (topic, level = 'intermediate') => {
    setIsLoadingAI(true);
    try {
      const response = await fetch("/api/portfolio-lab?action=ai-explain", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic: topic,
          level: level
        })
      });
      
      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }
      
      const data = await response.json();
      setAiInsights(data.explanation || "Spiegazione ricevuta!");
    } catch (error) {
      console.error('AI API Error:', error);
      setAiInsights(`🤖 AI temporaneamente non disponibile. 
        
📚 **Contenuto educativo di backup disponibile!**`);
    }
    setIsLoadingAI(false);
  };

  // Market Data tramite API unificata
  const getLiveMarketData = async (symbol) => {
    try {
      const response = await fetch(`/api/portfolio-lab?action=market-data&symbol=${symbol}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        }
      });
      
      if (!response.ok) {
        throw new Error(`Market Data API Error: ${response.status}`);
      }
      
      const data = await response.json();
      setLiveData(prev => ({
        ...prev,
        [symbol]: {
          price: data.price || '€45.23',
          change: data.change || '+1.2%',
          changePercent: data.changePercent || '+1.2%',
          volume: data.volume || '2.3M',
          updated: new Date().toLocaleTimeString(),
          source: data.source || 'api'
        }
      }));
    } catch (error) {
      console.error('Market Data Error:', error);
      // Fallback con dati mock
      const mockData = {
        price: '€' + (40 + Math.random() * 20).toFixed(2),
        change: (Math.random() > 0.5 ? '+' : '-') + (Math.random() * 3).toFixed(1),
        changePercent: (Math.random() > 0.5 ? '+' : '-') + (Math.random() * 3).toFixed(1) + '%',
        volume: (1 + Math.random() * 5).toFixed(1) + 'M',
        updated: new Date().toLocaleTimeString(),
        source: 'mock'
      };
      setLiveData(prev => ({
        ...prev,
        [symbol]: mockData
      }));
    }
  };

  // Simulazione Storica tramite API
  const runHistoricalSimulation = async (etfSymbol, crisis, monthlyAmount) => {
    try {
      const response = await fetch("/api/portfolio-lab?action=historical-simulation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          etfSymbol,
          crisis,
          monthlyAmount
        })
      });
      
      if (!response.ok) throw new Error(`Simulation API Error: ${response.status}`);
      
      const data = await response.json();
      setActiveSimulation(data);
    } catch (error) {
      console.error('Simulation Error:', error);
      setActiveSimulation({
        error: 'Simulazione temporaneamente non disponibile',
        crisis: crisis,
        etfSymbol: etfSymbol
      });
    }
  };

  const ProgressBar = ({ progress }) => (
    <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
      <div 
        className="bg-gradient-to-r from-blue-500 to-green-500 h-3 rounded-full transition-all duration-500"
        style={{ width: `${progress}%` }}
      >
        <div className="h-full flex items-center justify-end pr-2">
          {progress > 10 && <span className="text-xs text-white font-bold">{progress}%</span>}
        </div>
      </div>
    </div>
  );

  const InteractiveSlider = ({ label, value, onChange, min = 0, max = 10, unit = '' }) => (
    <div className="mb-6">
      <div className="flex justify-between items-center mb-2">
        <label className="text-sm font-medium text-gray-700">{label}</label>
        <span className="text-sm font-bold text-blue-600">{value}{unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
        style={{
          background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${(value/max)*100}%, #e5e7eb ${(value/max)*100}%, #e5e7eb 100%)`
        }}
      />
      <div className="flex justify-between text-xs text-gray-500 mt-1">
        <span>Basso</span>
        <span>Medio</span>
        <span>Alto</span>
      </div>
    </div>
  );

  const SectionCard = ({ id, title, icon: Icon, children, locked = false }) => {
    const isExpanded = expandedSections.has(id);
    const isCompleted = completedSections.has(id);
    
    return (
      <div className={`bg-white rounded-xl border-2 transition-all duration-300 ${
        isExpanded ? 'border-blue-500 shadow-lg' : 'border-gray-200 hover:border-gray-300'
      } ${locked ? 'opacity-50' : ''}`}>
        <div 
          className="flex items-center justify-between p-6 cursor-pointer"
          onClick={() => !locked && toggleSection(id)}
        >
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-lg ${
              isCompleted ? 'bg-green-100 text-green-600' :
              isExpanded ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
            }`}>
              {isCompleted ? <Award className="w-6 h-6" /> : <Icon className="w-6 h-6" />}
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
              {isCompleted && <span className="text-sm text-green-600">✅ Completato!</span>}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {locked && <span className="text-sm text-gray-500">🔒 Bloccato</span>}
            {!locked && (isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />)}
          </div>
        </div>
        
        {isExpanded && !locked && (
          <div className="px-6 pb-6 border-t border-gray-100">
            <div className="pt-6">
              {children}
            </div>
          </div>
        )}
      </div>
    );
  };

  const AITutor = ({ topic }) => (
    <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg p-4 border border-purple-200">
      <div className="flex items-center gap-3 mb-3">
        <Brain className="w-5 h-5 text-purple-600" />
        <span className="font-semibold text-purple-900">AI Tutor Personale</span>
        <select 
          value={aiExplanationLevel}
          onChange={(e) => setAiExplanationLevel(e.target.value)}
          className="ml-auto text-xs border border-purple-300 rounded px-2 py-1"
        >
          <option value="beginner">👶 Principiante</option>
          <option value="intermediate">🎓 Intermedio</option>
          <option value="advanced">🚀 Avanzato</option>
        </select>
      </div>
      <button
        onClick={() => getAIExplanation(topic, aiExplanationLevel)}
        disabled={isLoadingAI}
        className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300 text-white py-2 px-4 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
      >
        {isLoadingAI ? (
          <>
            <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
            Sto pensando...
          </>
        ) : (
          <>
            <Lightbulb className="w-4 h-4" />
            Spiegami meglio!
          </>
        )}
      </button>
      {aiInsights && (
        <div className="mt-3 p-3 bg-white rounded border border-purple-200">
          <p className="text-sm text-gray-700">{aiInsights}</p>
        </div>
      )}
    </div>
  );

  const LiveSimulator = () => (
    <div className="bg-green-50 rounded-lg p-6 border border-green-200">
      <h4 className="text-lg font-semibold text-green-900 mb-4 flex items-center gap-2">
        <Activity className="w-5 h-5" />
        Simulatore Live (Alpha Vantage)
      </h4>
      
      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <InteractiveSlider 
          label="Investimento Mensile"
          value={500}
          onChange={() => {}}
          min={50}
          max={2000}
          unit="€"
        />
        <InteractiveSlider 
          label="Orizzonte Temporale"
          value={timeHorizon}
          onChange={setTimeHorizon}
          min={1}
          max={30}
          unit=" anni"
        />
      </div>

      <button
        onClick={() => getLiveMarketData('SPY')}
        className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-6 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
      >
        <Play className="w-5 h-5" />
        Avvia Simulazione Live
      </button>

      {liveData.SPY && (
        <div className="mt-4 p-4 bg-white rounded-lg border border-green-300">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-xs text-gray-600">Prezzo Attuale</p>
              <p className="text-lg font-bold text-green-600">{liveData.SPY.price}</p>
            </div>
            <div>
              <p className="text-xs text-gray-600">Variazione</p>
              <p className="text-lg font-bold text-green-600">{liveData.SPY.change}</p>
            </div>
            <div>
              <p className="text-xs text-gray-600">Aggiornato</p>
              <p className="text-xs text-gray-500">{liveData.SPY.updated}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Gaming Header */}
      <header className="bg-white shadow-sm border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-xl">
                <GraduationCap className="w-8 h-8 text-blue-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">ETF Gaming Academy</h1>
                <p className="text-gray-600">Impara investendo, giocando e scoprendo! 🎮</p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2 mb-2">
                <Award className="w-5 h-5 text-yellow-500" />
                <span className="text-sm font-medium text-gray-700">Livello: {Math.floor(userProgress/20) + 1}</span>
              </div>
              <div className="w-32">
                <ProgressBar progress={userProgress} />
              </div>
            </div>
          </div>
          
          {/* Disclaimer Gaming Style */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-amber-800">
                <strong>🎯 Modalità Educativa Attiva:</strong> Stai giocando per imparare! 
                Questo non è un consiglio finanziario, ma un simulatore didattico per comprendere gli ETF.
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        
        {/* Sezione 1: Fondamentali ETF */}
        <SectionCard id="basics" title="🎯 Fondamentali ETF" icon={Target}>
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-lg font-semibold mb-3">Cos'è un ETF?</h4>
                <p className="text-gray-700 text-sm leading-relaxed mb-4">
                  Un ETF (Exchange Traded Fund) è come un "cestino" che contiene molti investimenti diversi. 
                  Invece di comprare singole azioni, compri una piccola parte di tutto il cestino!
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <span>Diversificazione automatica</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    <span>Costi bassi (TER medio: 0.2-0.5%)</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                    <span>Trasparenza totale</span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <InteractiveSlider 
                  label="🎚️ Il tuo profilo di rischio"
                  value={riskTolerance}
                  onChange={setRiskTolerance}
                  max={10}
                />
                <AITutor topic="Profilo di rischio negli investimenti ETF" />
              </div>
            </div>
            
            <button 
              onClick={() => completeSection('basics')}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-lg font-medium transition-colors"
            >
              ✅ Ho capito i fondamentali!
            </button>
          </div>
        </SectionCard>

        {/* Sezione 2: Geografia Investimenti */}
        <SectionCard id="geography" title="🌍 Geografia degli Investimenti" icon={Globe} locked={!completedSections.has('basics')}>
          <div className="space-y-6">
            {/* Mappa Statica Interattiva */}
            <div className="bg-gray-100 rounded-xl p-8 text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-100 via-transparent to-green-100 opacity-50"></div>
              <div className="relative z-10">
                <h4 className="text-lg font-semibold mb-4">🗺️ Mappa Mondiale degli ETF</h4>
                <div className="grid grid-cols-3 gap-4 mb-6">
                  {[
                    { region: '🇺🇸 USA', color: 'bg-green-500', description: 'S&P 500, NASDAQ', etfs: '2000+ ETF' },
                    { region: '🇪🇺 Europa', color: 'bg-blue-500', description: 'STOXX 600, DAX', etfs: '800+ ETF' },
                    { region: '🌏 Emergenti', color: 'bg-orange-500', description: 'MSCI EM, Cina', etfs: '400+ ETF' }
                  ].map((item, idx) => (
                    <div 
                      key={idx}
                      className="bg-white rounded-lg p-4 hover:shadow-lg transition-shadow cursor-pointer border-2 border-transparent hover:border-blue-300"
                      onClick={() => setSelectedRegion(item.region)}
                    >
                      <div className={`w-12 h-12 ${item.color} rounded-full mx-auto mb-2`}></div>
                      <h5 className="font-semibold text-sm">{item.region}</h5>
                      <p className="text-xs text-gray-600">{item.description}</p>
                      <p className="text-xs font-medium text-blue-600">{item.etfs}</p>
                    </div>
                  ))}
                </div>
                
                {selectedRegion && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
                    <h5 className="font-semibold text-blue-900 mb-2">🔍 {selectedRegion} - Dettagli</h5>
                    <p className="text-sm text-blue-800">
                      Ogni regione ha caratteristiche uniche: volatilità, valute, regolamentazioni e opportunità diverse.
                    </p>
                    <AITutor topic={`ETF che investono in ${selectedRegion}`} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Sezione 3: Strategie Tematiche */}
        <SectionCard id="themes" title="🎨 Strategie Tematiche" icon={TrendingUp} locked={!completedSections.has('geography')}>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { theme: '💻 Tecnologia', description: 'AI, Cloud, Semiconductori', risk: 8 },
              { theme: '🌱 ESG/Sostenibilità', description: 'Ambiente, Sociale, Governance', risk: 5 },
              { theme: '🏥 Healthcare', description: 'Biotech, Farmaceutico, Innovazione', risk: 6 },
              { theme: '🏠 Real Estate', description: 'REIT, Immobiliare globale', risk: 4 }
            ].map((item, idx) => (
              <div key={idx} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <h5 className="font-semibold mb-2">{item.theme}</h5>
                <p className="text-sm text-gray-600 mb-3">{item.description}</p>
                <div className="flex items-center justify-between text-xs">
                  <span>Rischio:</span>
                  <div className="flex gap-1">
                    {[...Array(10)].map((_, i) => (
                      <div key={i} className={`w-2 h-2 rounded-full ${i < item.risk ? 'bg-red-400' : 'bg-gray-200'}`}></div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Sezione 4: Simulatore Avanzato */}
        <SectionCard id="simulation" title="🚀 Simulatore Avanzato" icon={BarChart3} locked={!completedSections.has('themes')}>
          <div className="space-y-6">
            <LiveSimulator />
            <HistoricalSimulator />
          </div>
        </SectionCard>

        {/* Sezione 5: Test Finale */}
        <SectionCard id="mastery" title="🏆 Test di Maestria" icon={Award} locked={!completedSections.has('simulation')}>
          <div className="text-center py-8">
            <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h4 className="text-xl font-bold mb-2">Diventa un ETF Master!</h4>
            <p className="text-gray-600 mb-6">Completa il quiz finale per sbloccare il certificato di completamento</p>
            <button className="bg-yellow-500 hover:bg-yellow-600 text-white py-3 px-8 rounded-lg font-bold transition-colors">
              🎯 Inizia il Test Finale
            </button>
          </div>
        </SectionCard>
      </main>

      {/* Footer Disclaimer */}
      <footer className="bg-gray-50 border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
              <div className="text-xs text-gray-700">
                <strong>Disclaimer Importante:</strong> Questo è un simulatore educativo. Non costituisce consulenza finanziaria. 
                I rendimenti passati non garantiscono risultati futuri. Consulta sempre un consulente qualificato prima di investire.
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
