import { config } from '../lib/config.js';

class PortfolioService {
  constructor() {
    this.cache = new Map();
    this.lastCall = 0;
    this.callCount = 0;
  }

  // ================== ALPHA VANTAGE METHODS ==================

  /**
   * Rate limiting per Alpha Vantage (5 calls/minute)
   */
  async checkRateLimit() {
    const now = Date.now();
    const timeSinceLastCall = now - this.lastCall;
    
    if (timeSinceLastCall < 12000) { // 12 secondi tra chiamate
      const waitTime = 12000 - timeSinceLastCall;
      console.log(`⏳ Rate limiting: aspetto ${waitTime}ms`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
    
    this.lastCall = Date.now();
    this.callCount++;
  }

  /**
   * Ottieni dati correnti di un ETF
   */
  async getCurrentETFData(symbol) {
    const cacheKey = `current_${symbol}`;
    
    // Controlla cache (1 ora)
    if (this.isValidCache(cacheKey, config.cache.currentPrices)) {
      console.log(`📦 Cache hit per ${symbol}`);
      return this.cache.get(cacheKey).data;
    }

    try {
      await this.checkRateLimit();
      
      const url = `${config.alphaVantage.baseUrl}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${config.alphaVantage.apiKey}`;
      console.log(`🔍 Fetching current data for ${symbol}`);
      
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      
      const data = await response.json();
      
      // Controlla errori API
      if (data['Error Message'] || data['Note']) {
        throw new Error(data['Error Message'] || data['Note']);
      }

      const quote = data['Global Quote'];
      if (!quote) {
        throw new Error(`Dati non trovati per ${symbol}`);
      }

      // Formatta i dati
      const etfData = {
        symbol: quote['01. symbol'],
        price: parseFloat(quote['05. price']),
        change: parseFloat(quote['09. change']),
        changePercent: quote['10. change percent'].replace('%', ''),
        volume: parseInt(quote['06. volume']),
        lastUpdated: quote['07. latest trading day'],
        previousClose: parseFloat(quote['08. previous close'])
      };

      // Salva in cache
      this.cache.set(cacheKey, {
        data: etfData,
        timestamp: Date.now()
      });

      console.log(`✅ Dati ottenuti per ${symbol}: €${etfData.price}`);
      return etfData;

    } catch (error) {
      console.error(`❌ Errore fetching ${symbol}:`, error.message);
      
      // Ritorna dati mock in caso di errore
      return this.getMockETFData(symbol);
    }
  }

  /**
   * Ottieni dati storici per What If analysis
   */
  async getHistoricalData(symbol, startDate, endDate) {
    const cacheKey = `historical_${symbol}_${startDate}_${endDate}`;
    
    // Controlla cache (24 ore)
    if (this.isValidCache(cacheKey, config.cache.historicalData)) {
      console.log(`📦 Cache hit per dati storici ${symbol}`);
      return this.cache.get(cacheKey).data;
    }

    try {
      await this.checkRateLimit();
      
      const url = `${config.alphaVantage.baseUrl}?function=TIME_SERIES_MONTHLY&symbol=${symbol}&apikey=${config.alphaVantage.apiKey}`;
      console.log(`📈 Fetching historical data for ${symbol}`);
      
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      
      const data = await response.json();
      
      if (data['Error Message'] || data['Note']) {
        throw new Error(data['Error Message'] || data['Note']);
      }

      const timeSeries = data['Monthly Time Series'];
      if (!timeSeries) {
        throw new Error(`Dati storici non trovati per ${symbol}`);
      }

      // Filtra e formatta i dati nel range richiesto
      const historicalData = Object.entries(timeSeries)
        .filter(([date]) => date >= startDate && date <= endDate)
        .map(([date, values]) => ({
          date,
          close: parseFloat(values['4. close']),
          volume: parseInt(values['5. volume'])
        }))
        .sort((a, b) => new Date(a.date) - new Date(b.date));

      // Salva in cache
      this.cache.set(cacheKey, {
        data: historicalData,
        timestamp: Date.now()
      });

      console.log(`✅ Dati storici ottenuti per ${symbol}: ${historicalData.length} punti`);
      return historicalData;

    } catch (error) {
      console.error(`❌ Errore dati storici ${symbol}:`, error.message);
      return this.getMockHistoricalData(symbol, startDate, endDate);
    }
  }

  // ================== DEEPSEEK AI METHODS ==================

  /**
   * Ottieni insights AI su un ETF o strategia
   */
  async getAIInsights(prompt, context = {}) {
    const cacheKey = `ai_${btoa(prompt).slice(0, 20)}`;
    
    // Controlla cache (30 minuti)
    if (this.isValidCache(cacheKey, config.cache.aiResponses)) {
      console.log(`🧠 Cache hit per AI insight`);
      return this.cache.get(cacheKey).data;
    }

    try {
      console.log(`🤖 Generating AI insights...`);
      
      const systemPrompt = `Sei un esperto consulente finanziario che spiega investimenti ETF in modo semplice e comprensibile. 
      Rispondi sempre in italiano. Fornisci informazioni educative, mai consigli di investimento specifici.
      Usa un tono professionale ma accessibile.`;

      const response = await fetch(config.deepSeek.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.deepSeek.apiKey}`
        },
        body: JSON.stringify({
          model: config.deepSeek.model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `${prompt}\n\nContesto: ${JSON.stringify(context)}` }
          ],
          max_tokens: config.deepSeek.maxTokens,
          temperature: 0.7
        })
      });

      if (!response.ok) throw new Error(`DeepSeek API error: ${response.status}`);
      
      const data = await response.json();
      const aiInsight = data.choices[0]?.message?.content;

      if (!aiInsight) {
        throw new Error('Nessuna risposta dall\'AI');
      }

      // Salva in cache
      this.cache.set(cacheKey, {
        data: aiInsight,
        timestamp: Date.now()
      });

      console.log(`✅ AI insight generato (${aiInsight.length} caratteri)`);
      return aiInsight;

    } catch (error) {
      console.error(`❌ Errore AI insights:`, error.message);
      return this.getMockAIInsight(prompt);
    }
  }

  // ================== WHAT IF SIMULATOR ==================

  /**
   * Simula PAC durante una crisi storica
   */
  async simulateWhatIf(symbol, crisisKey, monthlyAmount = 500) {
    const crisis = config.crisisPeriods[crisisKey];
    if (!crisis) throw new Error(`Crisi ${crisisKey} non trovata`);

    console.log(`📊 Simulando PAC durante ${crisis.name} per ${symbol}`);

    try {
      // Ottieni dati storici per il periodo
      const historicalData = await this.getHistoricalData(
        symbol, 
        crisis.startDate, 
        crisis.endDate
      );

      if (!historicalData.length) {
        throw new Error('Dati storici insufficienti');
      }

      // Simula PAC mensile
      let totalInvested = 0;
      let totalShares = 0;
      const purchases = [];

      historicalData.forEach((dataPoint, index) => {
        totalInvested += monthlyAmount;
        const sharesCanBuy = monthlyAmount / dataPoint.close;
        totalShares += sharesCanBuy;

        purchases.push({
          date: dataPoint.date,
          price: dataPoint.close,
          amount: monthlyAmount,
          shares: sharesCanBuy,
          totalShares: totalShares,
          totalInvested: totalInvested,
          currentValue: totalShares * dataPoint.close
        });
      });

      const finalData = purchases[purchases.length - 1];
      const totalReturn = finalData.currentValue - finalData.totalInvested;
      const returnPercentage = (totalReturn / finalData.totalInvested) * 100;

      // Ottieni AI insight sulla simulazione
      const aiAnalysis = await this.getAIInsights(
        `Analizza questa simulazione PAC durante ${crisis.name}: investiti €${finalData.totalInvested}, valore finale €${finalData.currentValue.toFixed(2)}, rendimento ${returnPercentage.toFixed(2)}%. Cosa ci insegna questo scenario?`,
        { crisis: crisis.name, symbol, monthlyAmount, returnPercentage }
      );

      const result = {
        crisis: crisis.name,
        symbol,
        monthlyAmount,
        duration: purchases.length,
        totalInvested: finalData.totalInvested,
        finalValue: finalData.currentValue,
        totalReturn,
        returnPercentage,
        purchases,
        aiAnalysis,
        lessons: this.extractLessons(returnPercentage, crisis.name)
      };

      console.log(`✅ Simulazione completata: ${returnPercentage.toFixed(2)}% return`);
      return result;

    } catch (error) {
      console.error(`❌ Errore simulazione What If:`, error.message);
      return this.getMockWhatIfResult(symbol, crisisKey, monthlyAmount);
    }
  }

  // ================== UTILITY METHODS ==================

  /**
   * Controlla se la cache è ancora valida
   */
  isValidCache(key, maxAge) {
    const cached = this.cache.get(key);
    if (!cached) return false;
    return (Date.now() - cached.timestamp) < maxAge;
  }

  /**
   * Estrae lezioni dalla simulazione
   */
  extractLessons(returnPercentage, crisisName) {
    const lessons = [];
    
    if (returnPercentage > 0) {
      lessons.push(`💡 Anche durante ${crisisName}, il PAC ha generato rendimenti positivi`);
      lessons.push(`🎯 La costanza negli investimenti supera la volatilità`);
    } else {
      lessons.push(`📚 Durante ${crisisName} ci sono state perdite temporanee`);
      lessons.push(`⏳ I mercati si riprendono nel lungo termine`);
    }
    
    lessons.push(`🔄 Il Dollar Cost Averaging riduce l'impatto della volatilità`);
    return lessons;
  }

  // ================== MOCK DATA (Fallback) ==================

  getMockETFData(symbol) {
    console.log(`🎭 Usando dati mock per ${symbol}`);
    return {
      symbol,
      price: 85.43,
      change: 1.23,
      changePercent: '1.46',
      volume: 1234567,
      lastUpdated: new Date().toISOString().slice(0, 10),
      previousClose: 84.20
    };
  }

  getMockHistoricalData(symbol, startDate, endDate) {
    console.log(`🎭 Usando dati storici mock per ${symbol}`);
    const data = [];
    const start = new Date(startDate);
    const end = new Date(endDate);
    let currentDate = new Date(start);
    let price = 100;

    while (currentDate <= end) {
      // Simula volatilità
      price = price * (0.95 + Math.random() * 0.1);
      
      data.push({
        date: currentDate.toISOString().slice(0, 10),
        close: parseFloat(price.toFixed(2)),
        volume: Math.floor(Math.random() * 1000000)
      });

      // Next month
      currentDate.setMonth(currentDate.getMonth() + 1);
    }

    return data;
  }

  getMockAIInsight(prompt) {
    return `Questa è un'analisi educativa basata sui dati storici. I PAC (Piani di Accumulo) sono strumenti che permettono di investire gradualmente nel tempo, riducendo l'impatto della volatilità. Ricorda che le performance passate non garantiscono risultati futuri. Solo a scopo educativo.`;
  }

  getMockWhatIfResult(symbol, crisisKey, monthlyAmount) {
    const crisis = config.crisisPeriods[crisisKey];
    return {
      crisis: crisis?.name || 'Crisi Simulata',
      symbol,
      monthlyAmount,
      duration: 24,
      totalInvested: monthlyAmount * 24,
      finalValue: monthlyAmount * 24 * 1.15,
      totalReturn: monthlyAmount * 24 * 0.15,
      returnPercentage: 15,
      purchases: [],
      aiAnalysis: this.getMockAIInsight('mock'),
      lessons: ['📚 Questo è un esempio simulato', '🎯 I dati reali potrebbero differire']
    };
  }

  // ================== PUBLIC API ==================

  /**
   * Ottieni lista ETF per categoria
   */
  getETFsByCategory(category = 'global') {
    return config.etfList[category] || [];
  }

  /**
   * Ottieni tutte le crisi disponibili
   */
  getAvailableCrises() {
    return config.crisisPeriods;
  }

  /**
   * Pulisci cache (per debugging)
   */
  clearCache() {
    this.cache.clear();
    console.log('🧹 Cache pulita');
  }

  /**
   * Status del servizio
   */
  getStatus() {
    return {
      cacheSize: this.cache.size,
      callCount: this.callCount,
      lastCall: this.lastCall,
      rateLimitOk: (Date.now() - this.lastCall) > 12000
    };
  }
}

// Export singleton instance
export const portfolioService = new PortfolioService();
