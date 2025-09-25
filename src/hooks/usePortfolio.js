import { useState, useEffect, useCallback } from 'react';
import { portfolioService } from '../services/portfolioService.js';

/**
 * Hook per gestire Portfolio Lab
 */
export const usePortfolio = () => {
  // ================== STATE ==================
  
  const [state, setState] = useState({
    // UI State
    currentView: 'map', // 'map', 'whatif', 'builder'
    selectedRegion: null,
    selectedSector: null,
    selectedETF: null,
    
    // Data State
    etfData: {},
    historicalData: {},
    whatIfResults: null,
    aiInsights: null,
    
    // Loading States
    loadingETF: false,
    loadingHistorical: false,
    loadingWhatIf: false,
    loadingAI: false,
    
    // Errors
    error: null,
    
    // Settings
    monthlyAmount: 500,
    selectedCrisis: '2008'
  });

  // ================== ETF DATA METHODS ==================

  /**
   * Carica dati correnti di un ETF
   */
  const loadETFData = useCallback(async (symbol) => {
    if (state.etfData[symbol] && !isDataStale(symbol)) {
      console.log(`📦 Using cached data for ${symbol}`);
      return state.etfData[symbol];
    }

    setState(prev => ({ 
      ...prev, 
      loadingETF: true, 
      error: null,
      selectedETF: symbol 
    }));

    try {
      console.log(`🔍 Loading ETF data for ${symbol}`);
      const data = await portfolioService.getCurrentETFData(symbol);
      
      setState(prev => ({
        ...prev,
        etfData: {
          ...prev.etfData,
          [symbol]: { ...data, lastFetched: Date.now() }
        },
        loadingETF: false
      }));

      return data;
    } catch (error) {
      console.error('❌ Error loading ETF data:', error);
      setState(prev => ({
        ...prev,
        loadingETF: false,
        error: `Errore caricamento ${symbol}: ${error.message}`
      }));
      return null;
    }
  }, [state.etfData]);

  /**
   * Carica più ETF contemporaneamente
   */
  const loadMultipleETFs = useCallback(async (symbols) => {
    setState(prev => ({ ...prev, loadingETF: true, error: null }));

    try {
      const promises = symbols.map(symbol => 
        portfolioService.getCurrentETFData(symbol)
      );
      
      // Carica con delay per rispettare rate limit
      const results = [];
      for (const promise of promises) {
        const result = await promise;
        results.push(result);
        // Piccolo delay tra chiamate
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      const newETFData = { ...state.etfData };
      results.forEach(data => {
        if (data) {
          newETFData[data.symbol] = { ...data, lastFetched: Date.now() };
        }
      });

      setState(prev => ({
        ...prev,
        etfData: newETFData,
        loadingETF: false
      }));

      return results.filter(Boolean);
    } catch (error) {
      console.error('❌ Error loading multiple ETFs:', error);
      setState(prev => ({
        ...prev,
        loadingETF: false,
        error: `Errore caricamento ETF: ${error.message}`
      }));
      return [];
    }
  }, [state.etfData]);

  // ================== WHAT IF SIMULATOR ==================

  /**
   * Esegue simulazione What If
   */
  const runWhatIfSimulation = useCallback(async (symbol, crisisKey, monthlyAmount) => {
    setState(prev => ({ 
      ...prev, 
      loadingWhatIf: true, 
      error: null,
      selectedETF: symbol,
      selectedCrisis: crisisKey,
      monthlyAmount 
    }));

    try {
      console.log(`📊 Running What If: ${symbol} during ${crisisKey}`);
      const results = await portfolioService.simulateWhatIf(symbol, crisisKey, monthlyAmount);
      
      setState(prev => ({
        ...prev,
        whatIfResults: results,
        loadingWhatIf: false,
        currentView: 'whatif'
      }));

      return results;
    } catch (error) {
      console.error('❌ Error running What If simulation:', error);
      setState(prev => ({
        ...prev,
        loadingWhatIf: false,
        error: `Errore simulazione: ${error.message}`
      }));
      return null;
    }
  }, []);

  // ================== AI INSIGHTS ==================

  /**
   * Ottiene insights AI
   */
  const getAIInsights = useCallback(async (prompt, context = {}) => {
    setState(prev => ({ ...prev, loadingAI: true, error: null }));

    try {
      console.log('🤖 Getting AI insights...');
      const insights = await portfolioService.getAIInsights(prompt, context);
      
      setState(prev => ({
        ...prev,
        aiInsights: insights,
        loadingAI: false
      }));

      return insights;
    } catch (error) {
      console.error('❌ Error getting AI insights:', error);
      setState(prev => ({
        ...prev,
        loadingAI: false,
        error: `Errore AI: ${error.message}`
      }));
      return null;
    }
  }, []);

  /**
   * Analizza ETF con AI
   */
  const analyzeETFWithAI = useCallback(async (symbol) => {
    const etfData = state.etfData[symbol];
    if (!etfData) {
      await loadETFData(symbol);
      return;
    }

    const prompt = `Analizza questo ETF: ${symbol} a €${etfData.price}, cambio ${etfData.changePercent}%. Fornisci informazioni educative su caratteristiche, settori, rischi e opportunità.`;
    
    return await getAIInsights(prompt, { etf: etfData });
  }, [state.etfData, loadETFData, getAIInsights]);

  // ================== REGION/SECTOR SELECTION ==================

  /**
   * Seleziona regione geografica
   */
  const selectRegion = useCallback(async (regionKey) => {
    setState(prev => ({ 
      ...prev, 
      selectedRegion: regionKey, 
      selectedSector: null,
      currentView: 'map'
    }));

    // Carica ETF della regione
    const etfs = portfolioService.getETFsByCategory(regionKey);
    if (etfs.length > 0) {
      const symbols = etfs.map(etf => etf.symbol);
      await loadMultipleETFs(symbols.slice(0, 3)); // Primi 3 per non sovraccaricare
    }
  }, [loadMultipleETFs]);

  /**
   * Seleziona settore
   */
  const selectSector = useCallback(async (sectorKey) => {
    setState(prev => ({ 
      ...prev, 
      selectedSector: sectorKey,
      selectedRegion: null,
      currentView: 'map'
    }));

    // Carica ETF del settore
    const etfs = portfolioService.getETFsByCategory('sectors').filter(
      etf => etf.sector?.toLowerCase().includes(sectorKey.toLowerCase())
    );
    
    if (etfs.length > 0) {
      const symbols = etfs.map(etf => etf.symbol);
      await loadMultipleETFs(symbols);
    }
  }, [loadMultipleETFs]);

  // ================== UI METHODS ==================

  /**
   * Cambia vista corrente
   */
  const setCurrentView = useCallback((view) => {
    setState(prev => ({ ...prev, currentView: view }));
  }, []);

  /**
   * Aggiorna settings
   */
  const updateSettings = useCallback((newSettings) => {
    setState(prev => ({ ...prev, ...newSettings }));
  }, []);

  /**
   * Pulisce errori
   */
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  /**
   * Reset stato
   */
  const reset = useCallback(() => {
    setState(prev => ({
      ...prev,
      selectedRegion: null,
      selectedSector: null,
      selectedETF: null,
      whatIfResults: null,
      aiInsights: null,
      error: null,
      currentView: 'map'
    }));
  }, []);

  // ================== UTILITY FUNCTIONS ==================

  /**
   * Controlla se i dati sono obsoleti (>1 ora)
   */
  const isDataStale = (symbol) => {
    const data = state.etfData[symbol];
    if (!data || !data.lastFetched) return true;
    return (Date.now() - data.lastFetched) > (60 * 60 * 1000); // 1 ora
  };

  /**
   * Ottieni ETF disponibili per categoria
   */
  const getAvailableETFs = useCallback((category) => {
    return portfolioService.getETFsByCategory(category);
  }, []);

  /**
   * Ottieni crisi disponibili
   */
  const getAvailableCrises = useCallback(() => {
    return portfolioService.getAvailableCrises();
  }, []);

  // ================== EFFECTS ==================

  /**
   * Auto-clear errori dopo 10 secondi
   */
  useEffect(() => {
    if (state.error) {
      const timer = setTimeout(() => {
        clearError();
      }, 10000);
      return () => clearTimeout(timer);
    }
  }, [state.error, clearError]);

  /**
   * Debug: log state changes
   */
  useEffect(() => {
    console.log('🎯 Portfolio state updated:', {
      view: state.currentView,
      selectedETF: state.selectedETF,
      selectedRegion: state.selectedRegion,
      selectedSector: state.selectedSector,
      loadingStates: {
        etf: state.loadingETF,
        whatIf: state.loadingWhatIf,
        ai: state.loadingAI
      }
    });
  }, [state.currentView, state.selectedETF, state.selectedRegion, state.selectedSector, state.loadingETF, state.loadingWhatIf, state.loadingAI]);

  // ================== RETURN API ==================

  return {
    // State
    ...state,
    
    // Data Methods
    loadETFData,
    loadMultipleETFs,
    
    // What If
    runWhatIfSimulation,
    
    // AI Methods
    getAIInsights,
    analyzeETFWithAI,
    
    // Selection Methods
    selectRegion,
    selectSector,
    
    // UI Methods
    setCurrentView,
    updateSettings,
    clearError,
    reset,
    
    // Utility Methods
    getAvailableETFs,
    getAvailableCrises,
    
    // Status
    isLoading: state.loadingETF || state.loadingWhatIf || state.loadingAI,
    hasError: !!state.error
  };
};
