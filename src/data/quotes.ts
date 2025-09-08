export interface ZenQuote {
  text: string;
  author: string;
  category: 'buffett' | 'zen' | 'housel' | 'investors' | 'paczen';
}

export const zenQuotes: ZenQuote[] = [
  // Frasi di Warren Buffett (parafrasi e concetti)
  {
    text: "Il tempo è l'amico degli investimenti straordinari e il nemico di quelli mediocri.",
    author: "Warren Buffett",
    category: "buffett"
  },
  {
    text: "La pazienza è la virtù più preziosa dell'investitore.",
    author: "Warren Buffett",
    category: "buffett"
  },
  {
    text: "Non è necessario essere un genio per investire bene, ma serve disciplina.",
    author: "Warren Buffett",
    category: "buffett"
  },
  {
    text: "Il mercato nel breve termine è una macchina per votare, nel lungo termine è una bilancia.",
    author: "Warren Buffett",
    category: "buffett"
  },
  {
    text: "La regola numero uno: non perdere mai denaro. Regola numero due: non dimenticare mai la regola numero uno.",
    author: "Warren Buffett",
    category: "buffett"
  },
  {
    text: "Investi solo in quello che comprendi veramente.",
    author: "Warren Buffett",
    category: "buffett"
  },

  // Saggezza Zen per Investitori
  {
    text: "Come l'acqua che scava la roccia, la costanza negli investimenti supera ogni volatilità.",
    author: "Filosofia Zen",
    category: "zen"
  },
  {
    text: "Il saggio investe quando gli altri hanno paura e rimane calmo quando gli altri sono avidi.",
    author: "Filosofia Zen",
    category: "zen"
  },
  {
    text: "Un albero che cresce lentamente ha radici profonde. Così è per il patrimonio.",
    author: "Filosofia Zen",
    category: "zen"
  },
  {
    text: "La mente calma vede opportunità dove quella agitata vede solo problemi.",
    author: "Filosofia Zen",
    category: "zen"
  },
  {
    text: "Come il bambù si piega ma non si spezza, l'investitore saggio si adatta ma non abbandona.",
    author: "Filosofia Zen",
    category: "zen"
  },
  {
    text: "Il fiume più potente nasce da piccole gocce che scorrono costanti.",
    author: "Filosofia Zen",
    category: "zen"
  },

  // Principi di Morgan Housel (concetti rielaborati)
  {
    text: "Essere ragionevoli batte essere razionali negli investimenti.",
    author: "Morgan Housel",
    category: "housel"
  },
  {
    text: "La ricchezza si costruisce con quello che non spendi, non con quello che guadagni.",
    author: "Morgan Housel",
    category: "housel"
  },
  {
    text: "Il tempo trasforma la magia dell'interesse composto in realtà.",
    author: "Morgan Housel",
    category: "housel"
  },
  {
    text: "Le storie che raccontiamo a noi stessi sui soldi determinano il nostro futuro finanziario.",
    author: "Morgan Housel",
    category: "housel"
  },
  {
    text: "La fortuna e il rischio sono più potenti dell'abilità negli investimenti.",
    author: "Morgan Housel",
    category: "housel"
  },

  // Altri Grandi Investitori (concetti ispirati)
  {
    text: "Investi per il lungo termine come se dovessi tenere le azioni per sempre.",
    author: "Peter Lynch",
    category: "investors"
  },
  {
    text: "La diversificazione è l'unica cosa gratis nel mondo degli investimenti.",
    author: "Harry Markowitz",
    category: "investors"
  },
  {
    text: "Non cronometrare il mercato, lascia che sia il tempo a lavorare per te.",
    author: "Principio degli Investimenti",
    category: "investors"
  },
  {
    text: "Il denaro che investi oggi compra il tempo libero di domani.",
    author: "Filosofia degli Investimenti",
    category: "investors"
  },
  {
    text: "Ogni versamento è un seme piantato nel giardino del tuo futuro.",
    author: "Saggezza Finanziaria",
    category: "investors"
  },

  // Filosofie Pac-Zen Originali
  {
    text: "La costanza batte il tempismo perfetto.",
    author: "Filosofia Pac-Zen",
    category: "paczen"
  },
  {
    text: "Investi con calma, cresci con costanza.",
    author: "Filosofia Pac-Zen",
    category: "paczen"
  },
  {
    text: "Il patrimonio si costruisce un euro alla volta, un mese alla volta.",
    author: "Filosofia Pac-Zen",
    category: "paczen"
  },
  {
    text: "La pazienza trasforma piccole somme in grandi patrimoni.",
    author: "Filosofia Pac-Zen",
    category: "paczen"
  },
  {
    text: "Chi investe poco ma regolarmente batte chi investe molto ma sporadicamente.",
    author: "Filosofia Pac-Zen",
    category: "paczen"
  },
  {
    text: "Il miglior momento per investire era ieri, il secondo miglior momento è oggi.",
    author: "Filosofia Pac-Zen",
    category: "paczen"
  },
  {
    text: "La volatilità spaventa chi guarda ogni giorno, premia chi guarda ogni decennio.",
    author: "Filosofia Pac-Zen",
    category: "paczen"
  },
  {
    text: "Un PAC è come la meditazione: funziona se lo pratichi regolarmente.",
    author: "Filosofia Pac-Zen",
    category: "paczen"
  },

  // Citazioni classiche esistenti
  {
    text: "L'interesse composto è l'ottava meraviglia del mondo. Chi lo capisce, lo guadagna; chi non lo capisce, lo paga.",
    author: "Albert Einstein",
    category: "investors"
  },
  {
    text: "Il viaggio di mille miglia inizia con un singolo passo.",
    author: "Lao Tzu",
    category: "zen"
  }
];

// Utility functions per gestire le citazioni
export const getRandomQuote = (): ZenQuote => {
  const randomIndex = Math.floor(Math.random() * zenQuotes.length);
  return zenQuotes[randomIndex];
};

export const getQuoteByCategory = (category: ZenQuote['category']): ZenQuote => {
  const categoryQuotes = zenQuotes.filter(quote => quote.category === category);
  const randomIndex = Math.floor(Math.random() * categoryQuotes.length);
  return categoryQuotes[randomIndex];
};

export const getQuotesForRotation = (count: number = 5): ZenQuote[] => {
  const shuffled = [...zenQuotes].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};