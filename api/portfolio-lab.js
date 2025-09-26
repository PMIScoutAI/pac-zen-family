// /api/portfolio-lab.js - Vercel API Route per ETF Education Lab

export default async function handler(req, res) {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  // Handle preflight OPTIONS request
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // Log per debugging
  console.log('Request method:', req.method);
  console.log('Request query:', req.query);
  console.log('Request body:', req.body);

  const { action } = req.query;

  try {
    switch (action) {
      case 'ai-explain':
        return await handleAIExplanation(req, res);
      
      case 'market-data':
        return await handleMarketData(req, res);
      
      case 'historical-simulation':
        return await handleHistoricalSimulation(req, res);
      
      case 'etf-comparison':
        return await handleETFComparison(req, res);
      
      default:
        return res.status(400).json({ 
          error: 'Action not supported',
          availableActions: ['ai-explain', 'market-data', 'historical-simulation', 'etf-comparison']
        });
    }
  } catch (error) {
    console.error('PortfolioLab API Error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong',
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}

// 🤖 AI EXPLANATION HANDLER
async function handleAIExplanation(req, res) {
  console.log('Handling AI explanation request');
  
  // Supporta sia GET che POST
  const { topic, level = 'intermediate' } = req.method === 'POST' ? req.body : req.query;

  if (!topic) {
    return res.status(400).json({ error: 'Topic is required' });
  }

  try {
    // Prova prima con Deepseek API
    if (process.env.DEEPSEEK_API_KEY) {
      console.log('Trying Deepseek API...');
      const deepseekResponse = await callDeepseekAPI(topic, level);
      if (deepseekResponse) {
        return res.status(200).json({
          explanation: deepseekResponse,
          source: 'deepseek-ai',
          timestamp: new Date().toISOString()
        });
      }
    }

    // Fallback con OpenAI se disponibile
    if (process.env.OPENAI_API_KEY) {
      console.log('Trying OpenAI API...');
      const openaiResponse = await callOpenAIAPI(topic, level);
      if (openaiResponse) {
        return res.status(200).json({
          explanation: openaiResponse,
          source: 'openai',
          timestamp: new Date().toISOString()
        });
      }
    }

    // Fallback con spiegazioni educative predefinite
    console.log('Using backup explanation');
    const backupExplanation = getBackupExplanation(topic, level);
    return res.status(200).json({
      explanation: backupExplanation,
      source: 'backup-content',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('AI Explanation error:', error);
    const backupExplanation = getBackupExplanation(topic, level);
    return res.status(200).json({ 
      explanation: backupExplanation,
      source: 'backup-content',
      error: 'AI service unavailable'
    });
  }
}

// 📊 MARKET DATA HANDLER
async function handleMarketData(req, res) {
  const { symbol, region, type = 'etf' } = req.query;

  if (!symbol) {
    return res.status(400).json({ error: 'Symbol is required' });
  }

  try {
    // Alpha Vantage API call
    if (process.env.ALPHA_VANTAGE_API_KEY) {
      const marketData = await callAlphaVantageAPI(symbol);
      if (marketData) {
        return res.status(200).json({
          ...marketData,
          symbol,
          source: 'alpha-vantage',
          timestamp: new Date().toISOString()
        });
      }
    }

    // Fallback con dati mock realistici
    const mockData = generateMockMarketData(symbol, region);
    return res.status(200).json({
      ...mockData,
      symbol,
      source: 'mock-data',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Market Data error:', error);
    const mockData = generateMockMarketData(symbol, region);
    return res.status(200).json({
      ...mockData,
      symbol,
      source: 'mock-data',
      error: 'Live data unavailable'
    });
  }
}

// 📈 HISTORICAL SIMULATION HANDLER
async function handleHistoricalSimulation(req, res) {
  const { 
    etfSymbol, 
    crisis = 'covid', 
    monthlyAmount = 500, 
    startDate, 
    endDate 
  } = req.body;

  try {
    const simulationResult = await runHistoricalSimulation({
      etfSymbol,
      crisis,
      monthlyAmount,
      startDate,
      endDate
    });

    return res.status(200).json({
      ...simulationResult,
      disclaimer: 'Rendimenti passati non sono indicativi di risultati futuri',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Historical Simulation error:', error);
    return res.status(500).json({ 
      error: 'Simulation failed',
      message: 'Unable to run historical simulation'
    });
  }
}

// 🔍 ETF COMPARISON HANDLER
async function handleETFComparison(req, res) {
  const { etfs, criteria = ['expense_ratio', 'performance', 'risk'] } = req.body;

  if (!etfs || !Array.isArray(etfs) || etfs.length < 2) {
    return res.status(400).json({ error: 'At least 2 ETFs required for comparison' });
  }

  try {
    const comparison = await compareETFs(etfs, criteria);
    
    return res.status(200).json({
      comparison,
      criteria,
      disclaimer: 'Confronto a scopo educativo',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('ETF Comparison error:', error);
    return res.status(500).json({ 
      error: 'Comparison failed',
      message: 'Unable to compare ETFs'
    });
  }
}

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

// 🤖 Deepseek API Call
async function callDeepseekAPI(topic, level) {
  try {
    console.log('Making Deepseek API call for:', topic);
    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content: 'Sei un tutor finanziario esperto che spiega gli ETF in modo coinvolgente e educativo. Usa esempi pratici e un tono gaming quando appropriato.'
          },
          {
            role: 'user',
            content: `Spiega in modo ${level} e coinvolgente: "${topic}". Usa esempi pratici italiani. Massimo 200 parole, tono educativo gaming.`
          }
        ],
        max_tokens: 300,
        temperature: 0.7
      })
    });

    console.log('Deepseek API response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Deepseek API error response:', errorText);
      throw new Error(`Deepseek API error: ${response.status} - ${errorText}`);
    }
    
    const data = await response.json();
    console.log('Deepseek API response data:', data);
    return data.choices?.[0]?.message?.content;
  } catch (error) {
    console.error('Deepseek API Error:', error);
    return null;
  }
}

// 🤖 OpenAI API Call (Fallback)
async function callOpenAIAPI(topic, level) {
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'Sei un tutor finanziario che spiega gli ETF in modo educativo e coinvolgente.'
          },
          {
            role: 'user',
            content: `Spiega in modo ${level}: "${topic}". Esempi pratici italiani, massimo 200 parole.`
          }
        ],
        max_tokens: 300,
        temperature: 0.7
      })
    });

    if (!response.ok) throw new Error(`OpenAI API error: ${response.status}`);
    
    const data = await response.json();
    return data.choices?.[0]?.message?.content;
  } catch (error) {
    console.error('OpenAI API Error:', error);
    return null;
  }
}

// 📊 Alpha Vantage API Call
async function callAlphaVantageAPI(symbol) {
  try {
    const response = await fetch(
      `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${process.env.ALPHA_VANTAGE_API_KEY}`
    );

    if (!response.ok) throw new Error(`Alpha Vantage API error: ${response.status}`);
    
    const data = await response.json();
    const quote = data['Global Quote'];
    
    if (!quote) return null;

    return {
      price: `€${parseFloat(quote['05. price']).toFixed(2)}`,
      change: `${parseFloat(quote['09. change']).toFixed(2)}`,
      changePercent: `${parseFloat(quote['10. change percent'].replace('%', '')).toFixed(1)}%`,
      volume: formatVolume(quote['06. volume']),
      lastUpdated: quote['07. latest trading day']
    };
  } catch (error) {
    console.error('Alpha Vantage API Error:', error);
    return null;
  }
}

// 📈 Generate Mock Market Data
function generateMockMarketData(symbol, region) {
  const basePrice = getBasePriceForSymbol(symbol);
  const change = (Math.random() - 0.5) * 4; // -2% to +2%
  const price = basePrice + (basePrice * change / 100);
  
  return {
    price: `€${price.toFixed(2)}`,
    change: `${change >= 0 ? '+' : ''}${change.toFixed(2)}`,
    changePercent: `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`,
    volume: `${(Math.random() * 5 + 1).toFixed(1)}M`,
    lastUpdated: new Date().toISOString().split('T')[0],
    region: region || 'global'
  };
}

// 💰 Get Base Price for ETF Symbol
function getBasePriceForSymbol(symbol) {
  const prices = {
    'SPY': 420,
    'VTI': 240,
    'VXUS': 60,
    'BND': 85,
    'VTIAX': 32,
    'QQQ': 380,
    'IVV': 450,
    'VWCE': 95,
    'SWDA': 85,
    'EUNL': 75
  };
  return prices[symbol] || (Math.random() * 100 + 50);
}

// 📊 Format Volume
function formatVolume(volume) {
  const num = parseInt(volume);
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}

// 📚 Backup Educational Content
function getBackupExplanation(topic, level) {
  const explanations = {
    'Profilo di rischio negli investimenti ETF': {
      beginner: '🎯 **Il Profilo di Rischio è come scegliere il tuo livello di coraggio!**\n\nImmagina gli ETF come diversi sport:\n• 🏊‍♂️ **Nuoto (Basso Rischio)**: ETF obbligazionari - movimenti dolci, guadagni stabili\n• 🚴‍♂️ **Ciclismo (Medio Rischio)**: ETF azionari diversificati - qualche salita, ma arrivi lontano\n• 🏂 **Snowboard (Alto Rischio)**: ETF settoriali - emozioni forti, ma serve esperienza!\n\nScegli in base a quanto "adrenalina" vuoi nei tuoi investimenti! 🎮',
      
      intermediate: '📊 **Il profilo di rischio determina la composizione del tuo portafoglio ETF.**\n\n**Profilo Conservativo (1-3):** 70% ETF obbligazionari + 30% ETF azionari\n**Profilo Bilanciato (4-6):** 50% ETF obbligazionari + 50% ETF azionari  \n**Profilo Aggressivo (7-10):** 20% ETF obbligazionari + 80% ETF azionari\n\n💡 **Regola d\'oro**: Più alto il rischio, maggiore la volatilità ma anche i potenziali rendimenti nel lungo termine.',
      
      advanced: '⚡ **Il profilo di rischio influenza il Beta del portafoglio ETF.**\n\nUtilizzando la **frontiera efficiente di Markowitz**, ottimizzi il rapporto rischio-rendimento:\n• **ETF settoriali**: Beta > 1 (amplificano movimenti mercato)\n• **ETF obbligazionari**: Beta < 1 (stabilizzano portafoglio)\n• **ETF diversificati**: Beta ≈ 1 (seguono mercato)\n\n📈 **Formula pratica**: Rischio Portfolio = Σ(Peso × Beta × Volatilità)'
    },
    
    'ETF che investono in 🇺🇸 USA': {
      beginner: '🇺🇸 **Gli ETF americani sono come avere una fetta della torta più grande del mondo!**\n\nGli USA rappresentano il 50% del mercato azionario mondiale. Con un ETF USA ottieni:\n• 🏢 **500+ aziende**: Apple, Microsoft, Amazon...\n• 💵 **Dollaro forte**: valuta di riserva mondiale\n• 📈 **Innovazione**: Silicon Valley, Wall Street\n• 🎯 **Facilità**: un ETF, tutto il mercato USA!\n\nÈ come comprare un biglietto per il "sogno americano" degli investimenti! 🚀',
      
      intermediate: '📊 **Gli ETF USA offrono esposizione al mercato più liquido e sviluppato al mondo.**\n\n**Principali indici:**\n• **S&P 500**: 500 maggiori aziende per capitalizzazione\n• **NASDAQ-100**: 100 aziende tech più innovative\n• **Russell 2000**: piccole-medie aziende americane\n\n💰 **Vantaggi**: Alta liquidità, diversificazione settoriale, track record storico\n⚠️ **Rischi**: Concentrazione geografica, rischio cambio EUR/USD',
      
      advanced: '⚡ **L\'esposizione USA comporta analisi di correlazione e risk-adjusted returns.**\n\n**Metriche chiave:**\n• **Sharpe Ratio S&P 500**: ~0.8-1.2 (ultimi 20 anni)\n• **Correlazione EUR/USD**: -0.3 (hedging currency necessario?)\n• **Sector Concentration**: Tech 25%+, Healthcare 13%+\n\n📈 **Strategia**: Dollar-cost averaging per mitigare volatilità FX, diversificazione geografica per ridurre home bias'
    },
    
    // Fallback generico per topic non trovati
    'default': {
      beginner: '📚 **Argomento interessante!** Stiamo preparando contenuti educativi coinvolgenti su questo topic. Nel frattempo, ricorda che gli ETF sono strumenti fantastici per diversificare i tuoi investimenti in modo semplice ed efficace! 🎯',
      
      intermediate: '📊 **Contenuto in fase di sviluppo.** Questo argomento sarà presto disponibile con spiegazioni dettagliate, esempi pratici e consigli di investimento. Gli ETF continuano a essere uno degli strumenti più efficaci per costruire un portafoglio diversificato.',
      
      advanced: '⚡ **Sezione in aggiornamento.** Stiamo lavorando per fornire analisi approfondite su questo tema, incluse metriche avanzate, strategie di allocazione e considerazioni di risk management. Torna presto per contenuti dettagliati!'
    }
  };
  
  return explanations[topic]?.[level] || explanations['default'][level] || explanations['default']['intermediate'];
}

// 📈 Historical Simulation (Mock Implementation)
async function runHistoricalSimulation({ etfSymbol, crisis, monthlyAmount, startDate, endDate }) {
  // Mock historical simulation
  const crisisData = {
    'covid': {
      startDate: '2020-02-19',
      endDate: '2020-03-23',
      maxDrawdown: -34,
      recoveryMonths: 5,
      description: 'Pandemia COVID-19'
    },
    'lehman': {
      startDate: '2007-10-09',
      endDate: '2009-03-09',
      maxDrawdown: -57,
      recoveryMonths: 49,
      description: 'Crisi Finanziaria 2008'
    },
    'dotcom': {
      startDate: '2000-03-24',
      endDate: '2002-10-09',
      maxDrawdown: -49,
      recoveryMonths: 84,
      description: 'Bolla Dot-Com'
    }
  };

  const scenario = crisisData[crisis] || crisisData['covid'];
  const totalMonths = 60; // 5 anni di simulazione
  const totalInvested = monthlyAmount * totalMonths;
  const averageReturn = Math.random() * 0.08 + 0.04; // 4-12% annuo
  const finalValue = totalInvested * (1 + averageReturn) ** (totalMonths / 12);
  
  return {
    crisis: scenario.description,
    etfSymbol,
    monthlyAmount,
    totalInvested,
    finalValue: Math.round(finalValue),
    totalReturn: Math.round(((finalValue - totalInvested) / totalInvested) * 100),
    maxDrawdown: scenario.maxDrawdown,
    recoveryTime: scenario.recoveryMonths,
    lessons: [
      'La diversificazione riduce il rischio specifico',
      'Gli investimenti regolari (DCA) riducono la volatilità',
      'I mercati si riprendono sempre nel lungo termine',
      'La pazienza è la virtù principale dell\'investitore'
    ]
  };
}

// 🔍 Compare ETFs (Mock Implementation)
async function compareETFs(etfs, criteria) {
  const mockComparison = etfs.map(etf => ({
    symbol: etf,
    expenseRatio: Math.random() * 0.8 + 0.1,
    performance1Y: (Math.random() - 0.5) * 40,
    volatility: Math.random() * 25 + 10,
    assets: Math.random() * 10000 + 1000,
    rating: Math.floor(Math.random() * 3) + 3 // 3-5 stars
  }));

  return {
    etfs: mockComparison,
    winner: mockComparison[0],
    summary: 'Confronto basato su dati di esempio per scopi educativi'
  };
}
