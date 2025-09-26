import React, { useState } from 'react';
import { Globe, TrendingUp, Brain, ArrowLeft, BookOpen, AlertTriangle, Map, GraduationCap } from 'lucide-react';

export const PortfolioLab = () => {
  const [currentView, setCurrentView] = useState('home');
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [selectedTheme, setSelectedTheme] = useState(null);

  // Dati educativi degli ETF per regione
  const regionsData = {
    europe: {
      name: '🇪🇺 Europa',
      description: 'Gli ETF europei replicano indici come STOXX Europe 600, offrendo esposizione diversificata ai mercati del Vecchio Continente.',
      examples: [
        {
          name: 'ETF STOXX Europe 600',
          description: 'Replica l\'indice delle 600 maggiori aziende europee',
          mechanism: 'Replica fisica completa',
          sectors: ['Tecnologia', 'Sanità', 'Servizi finanziari', 'Beni di consumo'],
          countries: ['Germania', 'Francia', 'Paesi Bassi', 'Svizzera']
        }
      ]
    },
    usa: {
      name: '🇺🇸 Stati Uniti',
      description: 'Gli ETF statunitensi offrono accesso al mercato azionario più sviluppato al mondo, con indici come S&P 500 e NASDAQ.',
      examples: [
        {
          name: 'ETF S&P 500',
          description: 'Replica le 500 maggiori aziende americane per capitalizzazione',
          mechanism: 'Replica fisica tramite campionamento',
          sectors: ['Tecnologia', 'Sanità', 'Servizi finanziari', 'Beni di consumo'],
          topHoldings: ['Apple', 'Microsoft', 'Amazon', 'Alphabet']
        }
      ]
    },
    emerging: {
      name: '🌏 Mercati Emergenti',
      description: 'ETF che investono in paesi in via di sviluppo con alto potenziale di crescita ma maggiore volatilità.',
      examples: [
        {
          name: 'ETF MSCI Emerging Markets',
          description: 'Esposizione diversificata ai mercati emergenti globali',
          mechanism: 'Replica fisica ottimizzata',
          countries: ['Cina', 'Taiwan', 'India', 'Sud Corea', 'Brasile'],
          risks: ['Volatilità valutaria', 'Rischio politico', 'Liquidità ridotta']
        }
      ]
    }
  };

  // Strategie tematiche educative
  const thematicStrategies = {
    technology: {
      name: '💻 Tecnologia',
      description: 'Come funzionano gli ETF tecnologici e cosa contengono',
      explanation: 'Gli ETF tecnologici investono in aziende che sviluppano, producono o utilizzano tecnologie innovative.',
      examples: [
        {
          name: 'ETF NASDAQ-100 Technology',
          holdings: ['Software', 'Semiconduttori', 'Hardware', 'Servizi Internet'],
          risks: ['Alta volatilità', 'Concentrazione settoriale', 'Cicli tecnologici'],
          opportunities: ['Crescita digitale', 'Innovazione', 'Disruption']
        }
      ]
    },
    sustainable: {
      name: '🌱 Sostenibilità (ESG)',
      description: 'Comprendere gli investimenti ESG e i criteri di sostenibilità',
      explanation: 'Gli ETF ESG selezionano aziende basandosi su criteri Ambientali, Sociali e di Governance.',
      examples: [
        {
          name: 'ETF MSCI World ESG',
          criteria: ['Emissioni CO2', 'Diversità', 'Trasparenza', 'Governance'],
          screening: ['Esclusione settori controversi', 'Best-in-class', 'Engagement'],
          considerations: ['Performance vs tradizionali', 'Definizione ESG', 'Greenwashing']
        }
      ]
    }
  };

  const renderEducationalHeader = () => (
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center">
          <div className="flex justify-center items-center gap-3 mb-4">
            <GraduationCap className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">ETF Education Lab</h1>
          </div>
          <p className="text-lg text-gray-700 max-w-3xl mx-auto mb-6">
            Scopri come funzionano gli ETF, comprendi le diverse strategie di investimento 
            e impara dai grandi eventi storici dei mercati finanziari.
          </p>
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 max-w-2xl mx-auto">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-amber-800">
                <strong>Scopo Educativo:</strong> Questo strumento ha finalità esclusivamente didattiche. 
                Non costituisce consulenza finanziaria o raccomandazioni di investimento.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderNavigationMenu = () => (
    <div className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-center space-x-8 py-4">
          <button
            onClick={() => setCurrentView('regions')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              currentView === 'regions' 
                ? 'bg-blue-100 text-blue-700' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Globe className="w-5 h-5" />
            Geografia degli Investimenti
          </button>
          <button
            onClick={() => setCurrentView('themes')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              currentView === 'themes' 
                ? 'bg-blue-100 text-blue-700' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <TrendingUp className="w-5 h-5" />
            Strategie Tematiche
          </button>
          <button
            onClick={() => setCurrentView('history')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              currentView === 'history' 
                ? 'bg-blue-100 text-blue-700' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            Lezioni dalla Storia
          </button>
        </div>
      </div>
    </div>
  );

  const renderRegionsSection = () => (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Geografia degli Investimenti ETF
        </h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Comprendi come gli ETF ti permettono di investire in diverse aree geografiche 
          e scopri le caratteristiche di ciascun mercato.
        </p>
      </div>

      {/* Placeholder per la mappa interattiva - Step successivo */}
      <div className="bg-gray-100 rounded-xl p-8 mb-8 text-center">
        <Map className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500">Mappa Mondiale Interattiva</p>
        <p className="text-sm text-gray-400">Prossimo step: integrazione SVG interattiva</p>
      </div>

      {/* Cards educative per regioni */}
      <div className="grid md:grid-cols-3 gap-6">
        {Object.entries(regionsData).map(([key, region]) => (
          <div 
            key={key}
            className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => setSelectedRegion(key)}
          >
            <h3 className="text-xl font-semibold mb-3">{region.name}</h3>
            <p className="text-gray-600 text-sm mb-4 leading-relaxed">
              {region.description}
            </p>
            <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
              Scopri come funziona →
            </button>
          </div>
        ))}
      </div>

      {/* Dettaglio regione selezionata */}
      {selectedRegion && regionsData[selectedRegion] && (
        <div className="mt-8 bg-blue-50 rounded-xl p-6">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-xl font-semibold text-blue-900">
              {regionsData[selectedRegion].name}
            </h3>
            <button 
              onClick={() => setSelectedRegion(null)}
              className="text-blue-600 hover:text-blue-800"
            >
              ✕
            </button>
          </div>
          <div className="space-y-4">
            {regionsData[selectedRegion].examples.map((example, idx) => (
              <div key={idx} className="bg-white rounded-lg p-4">
                <h4 className="font-semibold mb-2">{example.name}</h4>
                <p className="text-gray-700 mb-3">{example.description}</p>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Meccanismo:</span> {example.mechanism}
                  </div>
                  {example.sectors && (
                    <div>
                      <span className="font-medium">Settori principali:</span> {example.sectors.join(', ')}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderThemesSection = () => (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Strategie Tematiche: Come Funzionano
        </h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Esplora le diverse strategie di investimento tematico e comprendi 
          i meccanismi dietro gli ETF specializzati.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {Object.entries(thematicStrategies).map(([key, theme]) => (
          <div key={key} className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-xl font-semibold mb-3 flex items-center gap-2">
              {theme.name}
            </h3>
            <p className="text-gray-600 mb-4">{theme.explanation}</p>
            <button 
              onClick={() => setSelectedTheme(key)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              Scopri i dettagli
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  const renderHistorySection = () => (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Lezioni dalla Storia Finanziaria
        </h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Cosa possiamo imparare dalle grandi crisi finanziarie del passato? 
          Scopri l'importanza della diversificazione e dell'orizzonte temporale.
        </p>
      </div>
      
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 text-center">
        <BookOpen className="w-12 h-12 text-amber-600 mx-auto mb-4" />
        <p className="text-amber-800 font-medium">Sezione in sviluppo</p>
        <p className="text-amber-700 text-sm">
          Prossimo step: implementazione simulazioni storiche educative
        </p>
      </div>
    </div>
  );

  const renderDisclaimer = () => (
    <div className="bg-gray-50 border-t">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            Importante: Finalità Educative
          </h3>
          <div className="text-sm text-gray-700 space-y-3">
            <p>
              <strong>Questo strumento ha scopi esclusivamente didattici.</strong> Le informazioni 
              fornite non costituiscono consulenza finanziaria, raccomandazioni di investimento 
              o sollecitazioni al pubblico risparmio.
            </p>
            <p>
              I rendimenti passati non sono indicativi di quelli futuri. Gli investimenti comportano 
              sempre dei rischi, inclusa la possibile perdita del capitale investito.
            </p>
            <p>
              Prima di qualsiasi decisione di investimento, consulta sempre un consulente finanziario 
              qualificato e leggi attentamente i prospetti informativi dei prodotti finanziari.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {renderEducationalHeader()}
      {renderNavigationMenu()}
      
      <main>
        {currentView === 'regions' && renderRegionsSection()}
        {currentView === 'themes' && renderThemesSection()}
        {currentView === 'history' && renderHistorySection()}
      </main>
      
      {renderDisclaimer()}
    </div>
  );
};
