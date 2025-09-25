import React, { useState } from 'react';
import { Globe, TrendingUp, Brain, ArrowLeft, Play, DollarSign, Calendar, Target } from 'lucide-react';
import { usePortfolio } from '../hooks/usePortfolio.js';

export const PortfolioLab = () => {
  const {
    currentView,
    selectedRegion,
    selectedSector,
    selectedETF,
    etfData,
    whatIfResults,
    aiInsights,
    loadingETF,
    loadingWhatIf,
    loadingAI,
    error,
    monthlyAmount,
    selectedCrisis,
    
    // Methods
    selectRegion,
    selectSector,
    loadETFData,
    runWhatIfSimulation,
    analyzeETFWithAI,
    getAvailableETFs,
    getAvailableCrises,
    setCurrentView,
    updateSettings,
    clearError,
    reset
  } = usePortfolio();

  const [localMonthlyAmount, setLocalMonthlyAmount] = useState(monthlyAmount);

  // ================== RENDER METHODS ==================

  /**
   * Mappa Mondiale Interattiva
   */
  const renderWorldMap = () => {
    const regions = [
      { key: 'global', name: '🌍 Mondo', color: 'bg-blue-500' },
      { key: 'usa', name: '🇺🇸 USA', color: 'bg-green-500' },
      { key: 'europe', name: '🇪🇺 Europa', color: 'bg-purple-500' },
    ];

    const sectors = [
      { key: 'technology', name: '💻 Tecnologia', color: 'bg-cyan-500' },
      { key: 'green', name: '🌱 Green Energy', color: 'bg-emerald-500' },
      { key: 'realestate', name: '🏠 Real Estate', color: 'bg-orange-500' },
    ];

    return (
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            🌍 Esplora dove investire
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Scegli una regione geografica o un settore per scoprire gli ETF disponibili 
            e le loro caratteristiche.
          </p>
        </div>

        {/* Regioni Geografiche */}
        <div>
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Globe className="w-5 h-5" />
            Regioni Geografiche
          </h3>
          <div className="grid md:grid-cols-3 gap-4">
            {regions.map((region) => {
              const etfs = getAvailableETFs(region.key);
              const isSelected = selectedRegion === region.key;
              
              return (
                <button
                  key={region.key}
                  onClick={() => selectRegion(region.key)}
                  disabled={loadingETF}
                  className={`
                    p-6 rounded-xl border-2 transition-all duration-200 text-left
                    ${isSelected 
                      ? 'border-blue-500 bg-blue-50 shadow-lg' 
                      : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                    }
                    ${loadingETF ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                  `}
                >
                  <div className={`w-12 h-12 rounded-lg ${region.color} flex items-center justify-center mb-3`}>
                    <Globe className="w-6 h-6 text-white" />
                  </div>
                  <h4 className="font-semibold text-lg mb-2">{region.name}</h4>
                  <p className="text-sm text-gray-600 mb-3">
                    {etfs.length} ETF disponibili
                  </p>
                  
                  {isSelected && (
                    <div className="mt-4 space-y-2">
                      {etfs.slice(0, 3).map((etf) => (
                        <div key={etf.symbol} className="text-xs bg-white p-2 rounded">
                          <span className="font-mono font-semibold">{etf.symbol}</span>
                          <span className="text-gray-600 ml-2">{etf.name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Settori */}
        <div>
          <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Settori di Investimento
          </h3>
          <div className="grid md:grid-cols-3 gap-4">
            {sectors.map((sector) => {
              const isSelected = selectedSector === sector.key;
              
              return (
                <button
                  key={sector.key}
                  onClick={() => selectSector(sector.key)}
                  disabled={loadingETF}
                  className={`
                    p-6 rounded-xl border-2 transition-all duration-200 text-left
                    ${isSelected 
                      ? 'border-green-500 bg-green-50 shadow-lg' 
                      : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                    }
                    ${loadingETF ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                  `}
                >
                  <div className={`w-12 h-12 rounded-lg ${sector.color} flex items-center justify-center mb-3`}>
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <h4 className="font-semibold text-lg mb-2">{sector.name}</h4>
                  <p className="text-sm text-gray-600">
                    Investimenti specializzati nel settore
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* ETF Cards */}
        {(selectedRegion || selectedSector) && renderETFCards()}
      </div>
    );
  };

  /**
   * Cards ETF con dati live
   */
  const renderETFCards = () => {
    const relevantETFs = selectedRegion 
      ? getAvailableETFs(selectedRegion)
      : getAvailableETFs('sectors');

    return (
      <div className="mt-8">
        <h3 className="text-xl font-semibold mb-4">
          📊 ETF Disponibili
        </h3>
        
        {loadingETF && (
          <div className="text-center py-8">
            <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-600">Caricamento dati ETF...</p>
          </div>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {relevantETFs.slice(0, 6).map((etf) => {
            const liveData = etfData[etf.symbol];
            
            return (
              <div key={etf.symbol} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-bold text-lg font-mono">{etf.symbol}</h4>
                    <p className="text-sm text-gray-600 line-clamp-2">{etf.name}</p>
                  </div>
                  {liveData && (
                    <div className="text-right">
                      <p className="font-bold text-lg">€{liveData.price}</p>
                      <p className={`text-sm ${parseFloat(liveData.changePercent) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {liveData.changePercent > 0 ? '+' : ''}{liveData.changePercent}%
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <button
                    onClick={() => handleWhatIfClick(etf.symbol)}
                    className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <Play className="w-4 h-4" />
                    What If Simulation
                  </button>
                  
                  <button
                    onClick={() => handleAIAnalysis(etf.symbol)}
                    disabled={loadingAI}
                    className="w-full bg-purple-500 hover:bg-purple-600 disabled:bg-gray-400 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <Brain className="w-4 h-4" />
                    {loadingAI ? 'Analyzing...' : 'AI Analysis'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  /**
   * What If Simulator Results
   */
  const renderWhatIfResults = () => {
    if (!whatIfResults) return null;

    const { crisis, symbol, monthlyAmount, totalInvested, finalValue, returnPercentage, aiAnalysis, lessons } = whatIfResults;

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => setCurrentView('map')}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800"
          >
            <ArrowLeft className="w-4 h-4" />
            Torna alla Mappa
          </button>
          <h2 className="text-2xl font-bold">📊 Risultati What If</h2>
        </div>

        {/* Scenario Info */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6">
          <h3 className="text-xl font-semibold mb-4">🎯 Scenario Simulato</h3>
          <div className="grid md:grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-sm text-gray-600">ETF</p>
              <p className="text-lg font-bold">{symbol}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Crisi</p>
              <p className="text-lg font-bold">{crisis}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Investimento Mensile</p>
              <p className="text-lg font-bold">€{monthlyAmount}</p>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6 text-center">
            <DollarSign className="w-8 h-8 text-blue-500 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Totale Investito</p>
            <p className="text-2xl font-bold text-gray-800">€{totalInvested.toLocaleString()}</p>
          </div>
          
          <div className="bg-white rounded-xl border border-gray-200 p-6 text-center">
            <Target className="w-8 h-8 text-green-500 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Valore Finale</p>
            <p className="text-2xl font-bold text-gray-800">€{finalValue.toLocaleString()}</p>
          </div>
          
          <div className="bg-white rounded-xl border border-gray-200 p-6 text-center">
            <TrendingUp className={`w-8 h-8 mx-auto mb-2 ${returnPercentage >= 0 ? 'text-green-500' : 'text-red-500'}`} />
            <p className="text-sm text-gray-600">Rendimento</p>
            <p className={`text-2xl font-bold ${returnPercentage >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {returnPercentage > 0 ? '+' : ''}{returnPercentage.toFixed(2)}%
            </p>
          </div>
        </div>

        {/* AI Analysis */}
        {aiAnalysis && (
          <div className="bg-purple-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <Brain className="w-5 h-5 text-purple-600" />
              Analisi AI
            </h3>
            <div className="prose prose-sm max-w-none">
              <p className="text-gray-700 leading-relaxed">{aiAnalysis}</p>
            </div>
          </div>
        )}

        {/* Lessons */}
        {lessons && lessons.length > 0 && (
          <div className="bg-green-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-3">💡 Lezioni Apprese</h3>
            <ul className="space-y-2">
              {lessons.map((lesson, index) => (
                <li key={index} className="flex items-start gap-2 text-gray-700">
                  <span className="text-green-500 font-bold">•</span>
                  {lesson}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  };

  /**
   * What If Simulator Setup
   */
  const renderWhatIfSetup = () => {
    const crises = getAvailableCrises();
    
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">📈 What If Simulator</h2>
          <p className="text-gray-600">
            Scopri cosa sarebbe successo se avessi investito durante le crisi storiche
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">ETF Selezionato</label>
              <div className="p-3 bg-gray-50 rounded-lg">
                <span className="font-mono font-bold">{selectedETF}</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Crisi Storica</label>
              <select
                value={selectedCrisis}
                onChange={(e) => updateSettings({ selectedCrisis: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg"
              >
                {Object.entries(crises).map(([key, crisis]) => (
                  <option key={key} value={key}>
                    {crisis.name} ({crisis.startDate} - {crisis.endDate})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Investimento Mensile (€)</label>
              <input
                type="number"
                value={localMonthlyAmount}
                onChange={(e) => setLocalMonthlyAmount(parseInt(e.target.value) || 500)}
                onBlur={() => updateSettings({ monthlyAmount: localMonthlyAmount })}
                min="50"
                max="5000"
                step="50"
                className="w-full p-3 border border-gray-300 rounded-lg"
              />
            </div>

            <button
              onClick={() => runWhatIfSimulation(selectedETF, selectedCrisis, localMonthlyAmount)}
              disabled={loadingWhatIf}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white py-3 px-6 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
            >
              {loadingWhatIf ? (
                <>
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                  Simulazione in corso...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  Avvia Simulazione
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ================== EVENT HANDLERS ==================

  const handleWhatIfClick = async (symbol) => {
    await loadETFData(symbol);
    updateSettings({ selectedETF: symbol });
    setCurrentView('whatif-setup');
  };

  const handleAIAnalysis = async (symbol) => {
    await loadETFData(symbol);
    await analyzeETFWithAI(symbol);
  };

  // ================== MAIN RENDER ==================

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        
        {/* Error Display */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex justify-between items-center">
              <p className="text-red-800">{error}</p>
              <button
                onClick={clearError}
                className="text-red-600 hover:text-red-800 text-sm font-medium"
              >
                Chiudi
              </button>
            </div>
          </div>
        )}

        {/* AI Insights Modal */}
        {aiInsights && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-2xl w-full max-h-96 overflow-y-auto p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Brain className="w-5 h-5 text-purple-600" />
                  Analisi AI
                </h3>
                <button
                  onClick={() => updateSettings({ aiInsights: null })}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              <div className="prose prose-sm max-w-none">
                <p className="text-gray-700 leading-relaxed">{aiInsights}</p>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        {currentView === 'map' && renderWorldMap()}
        {currentView === 'whatif-setup' && renderWhatIfSetup()}
        {currentView === 'whatif' && renderWhatIfResults()}

        {/* Debug Info (solo in development) */}
        {process.env.NODE_ENV === 'development' && (
          <div className="mt-8 text-xs text-gray-400 text-center">
            View: {currentView} | Selected: {selectedETF || 'none'} | Loading: {loadingETF || loadingWhatIf || loadingAI ? 'yes' : 'no'}
          </div>
        )}
      </div>
    </div>
  );
};
