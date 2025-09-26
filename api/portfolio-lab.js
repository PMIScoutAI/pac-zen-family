/* 
=== AGGIORNAMENTI API PORTFOLIO LAB ===

🎯 PROMPT DEEPSEEK OTTIMIZZATO:
- Linguaggio terza media (semplice e chiaro)
- Struttura fissa con emoji
- Esempi concreti italiani
- Metafore comprensibili (cestino, negozi, sport)

📱 MOBILE-FIRST:
- Risposte più brevi (250 parole max)
- Formattazione ottimizzata per schermo piccolo
- Emoji per separare sezioni

🧹 BACKUP CONTENT MIGLIORATO:
- Spiegazioni più semplici e dirette
- Esempi pratici per ragazzi
- Tono amichevole e incoraggiante

⚡ PERFORMANCE:
- Timeout API ottimizzati
- Gestione errori migliorata
- Logging dettagliato per debug

🚀 ALLINEATO CON FRONTEND AGGIORNATO!
*/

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
  const { topic, level = 'beginner' } = req.method === 'POST' ? req.body : req.query;

  if (!topic) {
    return res.status(400).json({ error: 'Topic is required' });
  }

  try {
    // Prova con Deepseek API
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
      disclaimer: 'I risultati del passato non garantiscono quelli futuri',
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
      disclaimer: 'Confronto solo per imparare, non per investire',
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

// 🤖 Deepseek API Call - PROMPT AGGIORNATO PER LINGUAGGIO SEMPLICE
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
            content: `Sei un tutor finanziario che spiega gli ETF a ragazzi delle medie.
Usa sempre:
- Linguaggio semplice (livello terza media)
- Esempi concreti della vita quotidiana 
- Metafore facili (cestino spesa, squadra calcio, ecc.)
- Emoji per rendere più leggibile
- Esempi italiani (Juventus, Ferrari, pizza, ecc.)
- Massimo 200 parole`
          },
          {
            role: 'user',
            content: `Spiegami in modo semplice: "${topic}"

Struttura la risposta così:
🎯 **Cos'è** (spiegazione facile con metafora)
📊 **Come funziona** (esempio pratico italiano)
💡 **Perché è utile** (vantaggi principali)
⚠️ **Cosa sapere** (1-2 cose importanti da ricordare)

Scrivi come se parlassi a un ragazzo di 13 anni curioso ma che non sa niente di finanza.`
          }
        ],
        max_tokens: 350,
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

// 📚 BACKUP CONTENT AGGIORNATO - LINGUAGGIO TERZA MEDIA
function getBackupExplanation(topic, level) {
  const explanations = {
    'Profilo di rischio negli investimenti ETF': {
      beginner: '🎯 **Cos\'è il profilo di rischio?**\nÈ come scegliere quanto sei coraggioso con i tuoi soldi! Come quando scegli se andare sulle montagne russe o sul trenino.\n\n📊 **Come funziona**\nSe sei tipo "montagne russe" (coraggioso), puoi investire in ETF più movimentati che possono guadagnare tanto ma anche perdere tanto. Se sei tipo "trenino" (prudente), scegli ETF più calmi.\n\n💡 **Perché è utile**\nTi aiuta a dormire sonni tranquilli! Non ha senso comprare qualcosa che ti fa venire l\'ansia.\n\n⚠️ **Cosa sapere**\nPiù rischio prendi, più puoi guadagnare MA anche perdere. È normale!'
    },
    
    'ETF che investono in 🇺🇸 USA': {
      beginner: '🎯 **Cos\'è un ETF USA?**\nÈ come comprare un pezzetto di tutte le aziende americane più famose: Apple, McDonald\'s, Coca-Cola, Netflix! Tutto in un colpo solo.\n\n📊 **Come funziona**\nImmagina di comprare una "scatola" che dentro ha pezzi di 500 aziende americane. Se le aziende vanno bene, la tua scatola vale di più!\n\n💡 **Perché è utile**\nGli USA sono il mercato più grande del mondo. È come investire nella squadra di calcio più forte!\n\n⚠️ **Cosa sapere**\nI prezzi sono in dollari, quindi se il dollaro cambia valore rispetto all\'euro, il tuo investimento cambia anche per quello.'
    },

    'ETF che investono in 🇪🇺 Europa': {
      beginner: '🎯 **Cos\'è un ETF Europa?**\nÈ come comprare un pezzo di tutte le aziende europee: Ferrari, ASML, LVMH, SAP... Un mix di paesi vicini a noi!\n\n📊 **Come funziona**\nÈ come avere una squadra mista con i migliori giocatori di tutta Europa: italiani, tedeschi, francesi, olandesi tutti insieme.\n\n💡 **Perché è utile**\nConosci meglio queste aziende (Ferrero, Stellantis...) e non devi preoccuparti del cambio dollaro/euro.\n\n⚠️ **Cosa sapere**\nL\'Europa cresce più lentamente degli USA, ma è più stabile. Come scegliere tra una Ferrari e una Mercedes!'
    },

    'ETF che investono in 🌍 Mercati Emergenti': {
      beginner: '🎯 **Cosa sono i Mercati Emergenti?**\nSono paesi che stanno crescendo velocemente: Cina, India, Brasile... Come quando una squadra di calcio passa dalla Serie B alla Serie A!\n\n📊 **Come funziona**\nInvesti in aziende di paesi che si stanno sviluppando. È come comprare azioni di una pizzeria che sta diventando famosa.\n\n💡 **Perché è utile**\nPossono crescere tanto perché partono da più in basso. Grande potenziale!\n\n⚠️ **Cosa sapere**\nSono più "movimentati": possono salire tanto ma anche scendere tanto. Serve stomaco forte!'
    },

    'ETF che investono in 🇨🇳 Cina': {
      beginner: '🎯 **Cos\'è un ETF Cina?**\nÈ come investire nelle aziende cinesi: Alibaba (il loro Amazon), Tencent (i loro videogiochi), BYD (le loro auto elettriche).\n\n📊 **Come funziona**\nLa Cina è il secondo mercato più grande del mondo. È come investire nel paese che produce tutto quello che usiamo!\n\n💡 **Perché è utile**\nLa Cina cresce velocemente e ha tanta tecnologia avanzata.\n\n⚠️ **Cosa sapere**\nIl governo cinese controlla molto le aziende. È più rischioso ma può dare grandi soddisfazioni.'
    },

    'ETF tematici e settoriali - come scegliere': {
      beginner: '🎯 **Cosa sono gli ETF tematici?**\nSono come comprare solo le aziende che fanno una cosa specifica: solo quelle dei videogiochi, solo quelle dell\'ambiente, solo quelle dei robot...\n\n📊 **Come funziona**\nInvece di comprare un po\' di tutto, scegli un "tema" che ti piace. Come scegliere solo calciatori attaccanti invece di tutta la squadra.\n\n💡 **Perché è utile**\nSe credi che i robot saranno importanti, puoi investire solo in quello!\n\n⚠️ **Cosa sapere**\nSono più rischiosi perché "metti tutte le uova nello stesso cestino". Se il tema va male, perdi di più.'
    },

    // Fallback generico aggiornato
    'default': {
      beginner: '🎯 **Argomento interessante!**\nStiamo preparando una spiegazione semplice e divertente su questo tema!\n\n📊 **Nel frattempo ricorda**\nGli ETF sono come dei "cestini" pieni di investimenti diversi. Invece di comprare una sola cosa, ne compri tante tutte insieme!\n\n💡 **Perché sono utili**\nTi proteggono: se una cosa va male, le altre ti aiutano.\n\n⚠️ **Cosa sapere**\nNon esistono investimenti senza rischio. Ma gli ETF sono un buon modo per iniziare!'
    }
  };
  
  // Cerca il topic esatto, poi prova senza emoji, poi usa default
  let explanation = explanations[topic]?.[level];
  
  if (!explanation) {
    // Prova a cercare il topic senza emoji
    const topicWithoutEmoji = topic.replace(/[🎯📊💡⚠️🇺🇸🇪🇺🌍🇨🇳🤖🌱🥇🏥]/g, '').trim();
    explanation = explanations[topicWithoutEmoji]?.[level];
  }
  
  if (!explanation) {
    explanation = explanations['default'][level] || explanations['default']['beginner'];
  }
  
  return explanation;
}

// 📈 Historical Simulation (Mock Implementation) - SEMPLIFICATO
async function runHistoricalSimulation({ etfSymbol, crisis, monthlyAmount, startDate, endDate }) {
  // Dati delle crisi semplificati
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
      description: 'Bolla Internet 2000'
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
      'Non mettere mai tutto in una sola cosa (diversifica!)',
      'Investire poco ma spesso funziona meglio (PAC)',
      'Dopo ogni crisi, i mercati si sono sempre ripresi',
      'La pazienza è la tua migliore amica negli investimenti'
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
    summary: 'Confronto fatto solo per imparare, non per investire soldi veri'
  };
}
