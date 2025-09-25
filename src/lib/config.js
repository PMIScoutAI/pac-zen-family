// Configuration file per API keys e settings
export const config = {
  // API Alpha Vantage per dati finanziari
  alphaVantage: {
    apiKey: process.env.ALPHA_VANTAGE_API_KEY,
    baseUrl: 'https://www.alphavantage.co/query',
    rateLimit: {
      callsPerMinute: 5,
      callsPerDay: 500
    }
  },
  
  // API DeepSeek per AI insights
  deepSeek: {
    apiKey: process.env.DEEPSEEK_API_KEY,
    baseUrl: 'https://api.deepseek.com/v1/chat/completions',
    model: 'deepseek-chat',
    maxTokens: 1000
  },

  // ETF principali da trackare
  etfList: {
    global: [
      { symbol: 'VWCE.LON', name: 'Vanguard FTSE All-World', region: 'Global' },
      { symbol: 'IWDA.LON', name: 'iShares Core MSCI World', region: 'Global' },
      { symbol: 'SWDA.LON', name: 'SPDR MSCI World', region: 'Global' }
    ],
    usa: [
      { symbol: 'VOO', name: 'Vanguard S&P 500', region: 'USA' },
      { symbol: 'VTI', name: 'Vanguard Total Stock Market', region: 'USA' },
      { symbol: 'QQQ', name: 'Invesco QQQ Trust', region: 'USA' }
    ],
    europe: [
      { symbol: 'IEUS.LON', name: 'iShares Core MSCI Europe', region: 'Europe' },
      { symbol: 'XETR.LON', name: 'Xtrackers Euro Stoxx 50', region: 'Europe' }
    ],
    sectors: [
      { symbol: 'IUIT.LON', name: 'iShares Global Tech', sector: 'Technology' },
      { symbol: 'INRG.LON', name: 'iShares Global Clean Energy', sector: 'Green Energy' },
      { symbol: 'IPRP.LON', name: 'iShares Global Property', sector: 'Real Estate' }
    ]
  },

  // Periodi storici per What If scenarios
  crisisPeriods: {
    '2008': {
      name: 'Crisi Finanziaria 2008',
      startDate: '2008-09-01',
      endDate: '2010-12-31',
      description: 'Crollo di Lehman Brothers'
    },
    '2020': {
      name: 'Pandemia COVID-19',
      startDate: '2020-03-01',
      endDate: '2021-12-31',
      description: 'Crash pandemico e recovery'
    },
    '2000': {
      name: 'Bolla Dot-com',
      startDate: '2000-03-01',
      endDate: '2003-12-31',
      description: 'Scoppio della bolla tecnologica'
    },
    '2022': {
      name: 'Inflazione e Guerra',
      startDate: '2022-01-01',
      endDate: '2023-12-31',
      description: 'Inflazione record e conflitto Ucraina'
    }
  },

  // Cache settings per ottimizzare le chiamate API
  cache: {
    historicalData: 24 * 60 * 60 * 1000, // 24 ore in ms
    currentPrices: 60 * 60 * 1000, // 1 ora in ms
    aiResponses: 30 * 60 * 1000, // 30 minuti in ms
  },

  // Validazione al startup
  validate: () => {
    if (!config.alphaVantage.apiKey) {
      throw new Error('❌ ALPHA_VANTAGE_API_KEY è richiesta nelle variabili d\'ambiente')
    }
    if (!config.deepSeek.apiKey) {
      throw new Error('❌ DEEPSEEK_API_KEY è richiesta nelle variabili d\'ambiente')
    }
    console.log('✅ Configurazione API validata con successo')
  }
}

// Validazione automatica al caricamento del modulo
if (typeof process !== 'undefined' && process.env) {
  try {
    config.validate()
  } catch (error) {
    console.warn('⚠️ Validazione config:', error.message)
  }
}
