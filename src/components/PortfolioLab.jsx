import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, Leaf, Cpu, Building, Info, ChevronRight, Search } from 'lucide-react';

// --- DATI DIDATTICI ---
// Questi dati sono hardcoded per semplicità e per scopi educativi.
const educationalData = {
  regions: {
    global: {
      title: 'Investire nel Mondo',
      explanation: "Un ETF 'Mondo' (o 'All-World') ti permette di investire con un unico strumento in migliaia di aziende leader a livello globale. È la forma più semplice ed efficace di diversificazione geografica, riducendo il rischio legato a un singolo paese o a una singola economia.",
      etfs: [
        { symbol: 'VWCE', name: 'Vanguard FTSE All-World' },
        { symbol: 'IWDA', name: 'iShares Core MSCI World' },
        { symbol: 'SWDA', name: 'SPDR MSCI World' }
      ]
    },
    north_america: {
      title: 'Investire in Nord America',
      explanation: "Gli ETF focalizzati sul Nord America, e in particolare sugli USA, danno accesso alle più grandi aziende tecnologiche e di consumo del mondo, come Apple, Microsoft e Amazon. Storicamente, è stato uno dei mercati più performanti.",
      etfs: [
        { symbol: 'VOO', name: 'Vanguard S&P 500' },
        { symbol: 'VTI', name: 'Vanguard Total Stock Market' },
        { symbol: 'QQQ', name: 'Invesco QQQ Trust (Nasdaq-100)' }
      ]
    },
    europe: {
      title: 'Investire in Europa',
      explanation: "L'Europa ospita aziende consolidate in settori come il lusso, la farmaceutica e l'industria. Investire qui significa puntare su un'economia matura e diversificata, con marchi conosciuti in tutto il mondo.",
      etfs: [
        { symbol: 'EXSA', name: 'iShares Core MSCI Europe' },
        { symbol: 'STXE', name: 'SPDR EURO STOXX 50' }
      ]
    },
    asia: {
      title: 'Investire nei Mercati Emergenti',
      explanation: "Quest'area include economie in rapida crescita come Cina, India e Brasile. Offre un potenziale di rendimento più elevato, ma anche un rischio maggiore. È una componente importante per una diversificazione completa.",
      etfs: [
        { symbol: 'EIMI', name: 'iShares Core MSCI Emerging Markets' },
        { symbol: 'VFEA', name: 'Vanguard FTSE Emerging Markets' }
      ]
    }
  },
  sectors: {
    technology: {
      title: 'Investire in Tecnologia',
      explanation: "Il settore tecnologico è il motore dell'innovazione globale. Un ETF tematico su questo settore ti permette di investire contemporaneamente in aziende leader nell'intelligenza artificiale, nel software, e nell'hardware.",
      etfs: [
        { symbol: 'IUIT', name: 'iShares S&P 500 Information Technology' },
        { symbol: 'XDWT', name: 'Xtrackers MSCI World Information Tech' }
      ]
    },
    green_energy: {
      title: 'Investire in Energia Pulita',
      explanation: "Questo settore include aziende che lavorano nelle energie rinnovabili, come solare ed eolico, e nella mobilità elettrica. È un investimento tematico che punta sulla transizione ecologica globale.",
      etfs: [
        { symbol: 'INRG', name: 'iShares Global Clean Energy' },
        { symbol: 'RENW', name: 'L&G Clean Energy' }
      ]
    },
    real_estate: {
      title: 'Investire nel Settore Immobiliare',
      explanation: "Gli ETF immobiliari investono in società che possiedono e gestiscono proprietà commerciali (uffici, centri commerciali, magazzini). Offrono un modo per diversificare nel mercato immobiliare senza acquistare direttamente una proprietà.",
      etfs: [
        { symbol: 'IPRP', name: 'iShares Developed Markets Property Yield' },
        { symbol: 'XDER', name: 'Xtrackers FTSE Developed Europe Real Estate' }
      ]
    }
  }
};


// --- COMPONENTI INTERNI ---

const WorldMap = ({ selectedRegion, onSelectRegion }) => {
  const regions = [
    { id: 'north_america', name: 'Nord America', top: '35%', left: '22%' },
    { id: 'europe', name: 'Europa', top: '30%', left: '52%' },
    { id: 'asia', name: 'Asia & Emergenti', top: '45%', left: '75%' },
  ];

  return (
    <div className="relative aspect-[2/1] bg-gray-100 rounded-xl overflow-hidden">
      {/* Immagine di sfondo della mappa */}
      <img 
        src="https://storage.googleapis.com/maker-studio-project-media-prod/media/images/world-map-simplified.width-1000.png"
        alt="Mappa del mondo stilizzata"
        className="absolute inset-0 w-full h-full object-contain"
      />

      {/* Pulsanti interattivi per le regioni */}
      {regions.map(region => (
        <button
          key={region.id}
          onClick={() => onSelectRegion(region.id)}
          className="absolute transform -translate-x-1/2 -translate-y-1/2 group"
          style={{ top: region.top, left: region.left }}
        >
          <motion.div
            className={`w-5 h-5 rounded-full bg-white border-2 transition-all duration-300 shadow-md
              ${selectedRegion === region.id ? 'border-emerald-500 bg-emerald-400' : 'border-gray-400 group-hover:border-emerald-500'}`}
            animate={{ scale: selectedRegion === region.id ? 1.5 : 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 15 }}
          />
          <span className={`absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2 py-1 text-xs font-semibold text-white bg-gray-800 rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity
            ${selectedRegion === region.id ? 'opacity-100' : ''}`}>
            {region.name}
          </span>
        </button>
      ))}
      
      {/* Bottone Mondo */}
      <button 
        onClick={() => onSelectRegion('global')}
        className={`absolute bottom-4 left-4 flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300
          ${selectedRegion === 'global' ? 'bg-emerald-600 text-white shadow-lg' : 'bg-white/80 backdrop-blur-sm text-gray-700 hover:bg-white shadow-md'}`}
      >
        <Globe className="w-4 h-4" /> Mondo (Globale)
      </button>
    </div>
  );
};


const SectorCard = ({ sector, isSelected, onSelect }) => {
  const Icon = sector.icon;
  return (
    <motion.div
      onClick={() => onSelect(sector.key)}
      className={`p-6 rounded-2xl border-2 cursor-pointer text-left transition-all duration-300 
        ${isSelected ? 'border-emerald-500 bg-emerald-50 shadow-xl' : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-lg'}`}
      whileHover={{ scale: 1.03 }}
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${sector.color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <h4 className="font-bold text-gray-800 text-lg mb-1">{sector.name}</h4>
      <p className="text-sm text-gray-600">{sector.description}</p>
    </motion.div>
  );
};

const InfoPanel = ({ type, data }) => {
  if (!data) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5, ease: "easeInOut" }}
      className="bg-white rounded-2xl shadow-lg border border-gray-200/80 p-8 mt-8"
    >
      <h3 className="text-2xl font-bold text-gray-800 mb-4">{data.title}</h3>
      
      {/* Disclaimer */}
      <div className="flex items-start gap-3 bg-amber-50 border-l-4 border-amber-400 text-amber-800 p-4 rounded-lg mb-6">
        <Info className="w-5 h-5 mt-0.5 flex-shrink-0" />
        <p className="text-sm">
          <strong>Scopo Didattico:</strong> Le seguenti informazioni sono esempi per illustrare i concetti di investimento. Non costituiscono in alcun modo una consulenza finanziaria o una raccomandazione di acquisto.
        </p>
      </div>

      <p className="text-gray-600 mb-6 leading-relaxed">{data.explanation}</p>
      
      <div>
        <h4 className="font-semibold text-gray-700 mb-3">Esempi di ETF correlati:</h4>
        <div className="grid md:grid-cols-2 gap-4">
          {data.etfs.map(etf => (
            <div key={etf.symbol} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-mono font-bold text-gray-800">{etf.symbol}</p>
                  <p className="text-xs text-gray-600">{etf.name}</p>
                </div>
                <a href="#" onClick={(e) => e.preventDefault()} className="flex items-center text-sm text-emerald-600 hover:text-emerald-700 font-semibold">
                  Scopri <ChevronRight className="w-4 h-4 ml-1" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};


// --- COMPONENTE PRINCIPALE ---

const PortfolioLab = () => {
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [selectedSector, setSelectedSector] = useState(null);

  const handleSelectRegion = (regionKey) => {
    setSelectedRegion(regionKey);
    setSelectedSector(null);
  };

  const handleSelectSector = (sectorKey) => {
    setSelectedSector(sectorKey);
    setSelectedRegion(null);
  };
  
  const sectors = useMemo(() => [
    { key: 'technology', name: 'Tecnologia', description: 'Innovazione e crescita digitale', icon: Cpu, color: 'bg-cyan-500' },
    { key: 'green_energy', name: 'Energia Pulita', description: 'Investire nella transizione ecologica', icon: Leaf, color: 'bg-green-500' },
    { key: 'real_estate', name: 'Immobiliare', description: 'Diversificare nel mercato immobiliare', icon: Building, color: 'bg-orange-500' },
  ], []);

  const currentInfo = useMemo(() => {
    if (selectedRegion) {
      return { type: 'region', data: educationalData.regions[selectedRegion] };
    }
    if (selectedSector) {
      return { type: 'sector', data: educationalData.sectors[selectedSector] };
    }
    return null;
  }, [selectedRegion, selectedSector]);

  return (
    <div className="space-y-12">
      {/* SEZIONE 1: ATLANTE DEGLI INVESTIMENTI */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-3">
            <Search className="w-8 h-8 text-emerald-600"/> L'Atlante degli Investimenti
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Esplora il mondo e scopri in modo interattivo dove potresti diversificare i tuoi investimenti.
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-lg border border-gray-200/80">
          <WorldMap 
            selectedRegion={selectedRegion}
            onSelectRegion={handleSelectRegion}
          />
        </div>
      </motion.section>

      {/* SEZIONE 2: ESPLORAZIONE PER TEMI */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Esplorazione per Temi</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Non solo geografia. Esplora le opportunità di investimento basate sui grandi trend globali.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {sectors.map(sector => (
            <SectorCard 
              key={sector.key}
              sector={sector}
              isSelected={selectedSector === sector.key}
              onSelect={handleSelectSector}
            />
          ))}
        </div>
      </motion.section>

      {/* SEZIONE 3: PANNELLO DIDATTICO */}
      <AnimatePresence>
        {currentInfo && (
          <InfoPanel type={currentInfo.type} data={currentInfo.data} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default PortfolioLab;

