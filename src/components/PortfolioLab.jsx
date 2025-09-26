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

  const renderInteractiveWorldMap = () => {
    const handleRegionClick = (regionKey) => {
      setSelectedRegion(regionKey);
    };

    const handleRegionHover = (regionKey) => {
      // Logica per hover effect
    };

    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
        <div className="text-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Mappa Mondiale Interattiva
          </h3>
          <p className="text-sm text-gray-600">
            Clicca su una regione per scoprire come funzionano gli ETF di quella zona
          </p>
        </div>
        
        <div className="relative">
          <svg
            viewBox="0 0 2000 857"
            className="w-full h-auto max-h-96 cursor-pointer"
            style={{ background: '#f8fafc' }}
          >
            {/* Stati Uniti e Nord America */}
            <g className="region-group">
              <path
                d="M 118.8 379.3 117.7 380.4 116.5 379.5 117.1 377.7 116.7 375.3 117.2 374.6 118.4 373.6 118.3 372.3 118.7 371.7 119.1 371.8 121 372.9 121.9 373.5 122.6 374.3 123.5 376.6 123.3 376.9 120.8 378.3 118.8 379.3 Z"
                className={`transition-all duration-200 cursor-pointer ${
                  selectedRegion === 'usa' 
                    ? 'fill-blue-500 stroke-blue-700' 
                    : 'fill-green-300 hover:fill-green-400 stroke-gray-400'
                }`}
                onClick={() => handleRegionClick('usa')}
                onMouseEnter={() => handleRegionHover('usa')}
              />
              <path
                d="M 539.5 194.5 533.4 196.5 528.7 199 524.1 201.7 523.6 202.6 529.3 201.3 531.4 203.4 536 201.9 540.9 199.8 546.3 197.7 543.2 201 545.7 201.8 548.2 204.2 553.3 202.8 558.4 202.3 558.7 204.1 560.2 204.3 561.4 204.5 562.9 207 558.2 207.6 558.1 207.6 554.4 206.9 549.9 208.1 546.2 208.7 541.5 212.8 538.5 215.1 538.9 215.8 544.4 211.7 545.1 211.7 540.4 216.6 537.5 221 535 224.6 534.4 227.7 533.6 229.2 533 230.9 533.1 234.2 533.4 234.7 535.2 234.6 536.8 233.9 538.2 233.1 541.5 230 543.3 225.8 543.2 221.9 544.6 219.2 547.2 216.1 549.3 213.9 552 212.4 551.6 214.5 553.8 211.4 555.1 210.8 556.8 208.4 560.6 209.7 563.4 212.1 562.6 215 561 217.9 557.2 220.4 556.8 222 557.8 222 562.1 219.3 563.7 219.9 563.2 223.6 562.5 226.2 558.8 229.7 556.8 231.9 554.1 234.3 556.8 235.6 559.3 236 563.3 235.1 567 233.4 570 232.5 574.6 230.7 580.4 226.9 580.5 226.3 580.8 224.4 583.5 223.6 587.4 223.9 591.4 224.4 596 222.3 596.6 219.8 596.4 218.9 603.2 214.5 605.9 213.4 613.7 213.3 623 213.3 624.1 211.8 625.8 211.5 628.3 210.5 631.1 207.6 634.3 202.7 639.8 198 640.9 199.6 644.6 198.6 646.2 200.4 643.3 208.9 645.5 212.5 645.7 214.6 639.3 217.6 633.3 219.8 627.3 221.7 623.3 225.5 622 226.9 620.8 230.3 621.5 233.6 623.6 233.8 623.8 231.5 624.9 232.9 623.9 234.7 620.1 235.7 617.6 235.6 613.4 236.7 611.1 237 608 237.3 603 239.2 611.1 238 612.2 239.2 604.3 241.1 601 241.1 601.4 240.3 599.3 242.1 600.7 242.4 598.2 247 592.9 251.9 593 250.2 591.9 249.9 590.7 248.3 590.7 251.8 591.7 252.9 591.1 255.3 588.7 257.8 584.2 262.9 583.8 262.7 586.7 258.3 584.7 255.9 585.7 250.5 583.8 253.3 583.8 257.4 580.6 256.4 583.6 258.4 582.1 264.5 583.5 265 583.5 267.2 582.5 273.6 577.9 278.3 571.8 280.2 567.4 284 564.6 284.4 561.2 286.8 559.9 288.9 553 293.1 549.2 296.2 545.7 300 543.8 304.5 543.8 309 544.4 314.5 545.9 319 545.4 321.8 546.7 329.2 545.7 333.6 545.1 336.1 543.1 340 541.3 340.8 538.7 340 538.3 337.2 536.5 335.7 534.5 330.2 532.9 325.3 532.5 322.8 534.5 318.5 533.7 315 530.6 309.6 528.7 308.6 522.6 311.6 521.7 311.2 519.7 308.2 516.7 306.6 510.3 307.5 505.7 306.7 501.4 307.2 498.9 308.2 499.5 309.9 498.8 312.5 499.6 313.8 498.4 314.6 496.6 313.7 494.3 314.9 490.4 314.7 487.1 311.3 482.2 312.1 478.6 310.6 475.1 311.1 470.1 312.6 464 317.3 457.9 320.1 454.2 323.1 452.3 326 451.3 330.5 450.9 333.5 451.5 335.7 449.3 335.9 445.7 334.5 441.8 332.5 440.9 329.5 440.7 325 438.3 321.4 437.4 317.6 435.8 313.2 432.6 310.6 428.1 310.8 423.3 315.8 419.3 313.9 417 312 416.6 308.4 415.8 305.1 413.4 302.3 411.3 300.2 410 297.9 400.6 297.9 399.8 300.6 395.5 300.6 384.7 300.6 373.8 296.1 366.8 293 367.7 291.7 360.6 292.4 354.3 292.9 354.6 289.7 352.5 286 350.3 285.2 350.4 283.4 347.5 283 346.3 281.3 341.5 280.7 340.6 279.6 341.4 276.1 338.9 269.7 338.4 260.8 339.3 259.3 338 257.2 336.5 251.8 338.3 246.6 337.4 243.1 341.3 237.8 344.1 232.4 345.2 227.5 350.7 221.5 354.7 215.8 358.7 210.1 363 201.6 364.8 196.3 365.2 193.4 366.6 192.1 372.4 194.3 371.4 200.2 373.6 198.5 376.1 193.4 377.7 188.3 391.8 188.3 406.5 188.3 411.3 188.3 426.4 188.3 441.1 188.3 455.9 188.3 470.8 188.3 487.6 188.3 504.6 188.3 514.8 188.3 516.1 185.9 517.8 185.9 516.9 189.3 517.9 190.3 521.2 190.7 525.8 191.7 529.7 193.6 534.1 192.8 539.5 194.5 Z"
                className={`transition-all duration-200 cursor-pointer ${
                  selectedRegion === 'usa' 
                    ? 'fill-blue-500 stroke-blue-700' 
                    : 'fill-green-300 hover:fill-green-400 stroke-gray-400'
                }`}
                onClick={() => handleRegionClick('usa')}
                onMouseEnter={() => handleRegionHover('usa')}
              />
            </g>

            {/* Europa */}
            <g className="region-group">
              <path
                d="M1034.2 237.4l3.3 4.5-0.4 8.5-2.4 0-2.1 2.1-1.9-1.6-0.7-7.1-1.9-5.4-3.6-2.5 1.6-2.1 2.6-1.8 0.1-4.9 5.8 3.5 1.9 4.1 0.3 3.9-1.4 1.4-0.6 2.5 0.4 2.6z"
                className={`transition-all duration-200 cursor-pointer ${
                  selectedRegion === 'europe' 
                    ? 'fill-purple-500 stroke-purple-700' 
                    : 'fill-purple-300 hover:fill-purple-400 stroke-gray-400'
                }`}
                onClick={() => handleRegionClick('europe')}
              />
              <path
                d="M1055.9 203.9l-0.4 3.1 1.4-2.7 1.2-0.5 0.3 0.9-3.9 1.2-2.6 4.3-1.9 4.2-2.9 1.3-2 1.4-3.2-0.7-3.2 0-2.6 1.7-1.6 1-3.6 0.6-2.5-1.6-3.2 0-0.7 2.6-1.5-1.7-3-1.7 0.4-4.5 1.6-2.9-1 1.3-4.2 0 0.4-4.5 2.4-4.2-7.2-1.2-2.4-1.6 0.2-2.7-1-1.4 0.4-4.2-1.1-6.5 2.9 0 1.2-2.3 0.9-5.6-0.9-2.1 0.8-1.3 4-0.3 1 1.3 3.1-3-1.3-2.3-0.4-3.4 3.7 0.8 2.9-0.9 0.3 2.3 4.9 1.4 0.1 2.2 4.7-1.2 2.6-1.6 5.6 2.4 2.4 1.9 1.4 3.1-3.1 1.8-7.1 2.8-5.8 2-4.8-1-0.6-1.5-4.6 0-1.4-3.1-2.8-0.1-1.2-3.5 3.5-3.2 0.5-5.6 1.9-1.6-2.8-0.1-3.3 0-4.4 2.4-0.4-1.2 2.5-3.2-0.1-2.9-1.9-1.6-0.4-2.6 1.1-2.1-2.6-1.7-2.5-1-0.9-4.5 1-2.1-3.2-2.2 0.7-1.6-2.2-1.1-1.4-1.6-7 1 1.3 2.2 0.1 3.1 4.2 1.6 2.4 1.8 1-0.1 1.9 1.7 2.3 0 0.2 1 2.8 3.7 1.8-0.2 1.5-0.3-1.8-1.8-0.5-2 0.1-3.5-2.4-1.2 3.2-2.9 2.1-0.1 1.7 0.7-1.6 2.4 3.2 1.9 0.2 1.1-2.3 1.2-3-0.2 0.8 2.1 3.2 1.4 0.7 2.6 3.1 1.9 1.5-1.4 1.3 0.7-1 1.1z"
                className={`transition-all duration-200 cursor-pointer ${
                  selectedRegion === 'europe' 
                    ? 'fill-purple-500 stroke-purple-700' 
                    : 'fill-purple-300 hover:fill-purple-400 stroke-gray-400'
                }`}
                onClick={() => handleRegionClick('europe')}
              />
            </g>

            {/* Asia/Emergenti */}
            <g className="region-group">
              <path
                d="M1625.6 185.5l9 4.5 6 5.8 7.6 0-2.6-2.4 7.7-1.5-0.8 2 8.4 4.7 18.3 15.6 1.1-3.2 8.4 3.5 6.2-1.6 3.3 1.1 4.1 3.6 4 1.2 3.3 2.7 6-0.9 4.4 3.8-1.9 4.2-3.8 0.6 2.5 6.2-1.6 2.9-10.8-2.1 1 11.3-2 1.4-9.1 2.5 8.8 11-2.9 1.6 1.7 3.7-3.5-1-3.4-2.3-7.9-0.6-8.6-0.2-1.6 0.7-8.2-2.7-2.5 1.4 0.5 3.7-9.2-2.2-3.1 0.9-0.3 2.8-2.6 1.2-5.4 4.4-0.9 4.6-2 0-2.3-3-6.7-0.2-2.5-5.2-2.6-0.1-1.5-6.4-7.6-4.6-8.6 0.5-5.7 0.9-6.6-5.7-4.8-2.4-9.2-4.5-1.1-0.5-12 3.7 6.2 23.4-2.6 0.3-4.8-5-3.9-1.8-5.6 1.3-1.8 2.2-0.6-1.6 0.6-2.6-1.5-2.2-6.5-2.2-3.7-5.7-3.2-1.6-0.6-2.1 5.1 0.6-1-4.6 4.1-1 4.7 0.9-0.7-6.1-1.9-3.9-5 0.3-4.7-1.5-5.1 2.7-4.4 1.4-2.8-1.1-0.2-3.2-4.3-4.2-3.6 0.2-5.3-4.2 1.7-4.8-1.8-1.2 2.2-6.9 6 3.6-0.6-4.5 8.1-6.7 7.6-0.2 12 4.3 6.6 2.5 4.4-2.6 7.7-0.1 7.3 3.2 0.8-1.9 7 0.3 0.2-2.9-9.4-4.3 3.5-3-1.5-1.6 4-1.6-5.1-4.2 1.4-2.1 17-2.1 1.7-1.5 10.9-2.3 3.1-2.5 9.1 1.3 4.4 6.3 4.3-1.5 7.1 2.1 1.1 3.3z"
                className={`transition-all duration-200 cursor-pointer ${
                  selectedRegion === 'emerging' 
                    ? 'fill-orange-500 stroke-orange-700' 
                    : 'fill-orange-300 hover:fill-orange-400 stroke-gray-400'
                }`}
                onClick={() => handleRegionClick('emerging')}
              />
            </g>

            {/* Legenda */}
            <g className="legend">
              <rect x="50" y="750" width="300" height="90" fill="white" stroke="#e5e7eb" rx="8"/>
              <text x="65" y="770" className="text-sm font-medium" fill="#374151">Legenda:</text>
              
              <rect x="65" y="780" width="15" height="10" fill="#86efac" stroke="#4ade80"/>
              <text x="90" y="789" className="text-xs" fill="#374151">🇺🇸 Stati Uniti</text>
              
              <rect x="65" y="800" width="15" height="10" fill="#c4b5fd" stroke="#8b5cf6"/>
              <text x="90" y="809" className="text-xs" fill="#374151">🇪🇺 Europa</text>
              
              <rect x="65" y="820" width="15" height="10" fill="#fdba74" stroke="#f97316"/>
              <text x="90" y="829" className="text-xs" fill="#374151">🌏 Mercati Emergenti</text>
            </g>
          </svg>
        </div>

        {selectedRegion && (
          <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex justify-between items-center mb-2">
              <h4 className="font-semibold text-blue-900">
                {regionsData[selectedRegion]?.name} - Informazioni Educative
              </h4>
              <button 
                onClick={() => setSelectedRegion(null)}
                className="text-blue-600 hover:text-blue-800 text-sm"
              >
                ✕ Chiudi
              </button>
            </div>
            <p className="text-sm text-blue-800">
              {regionsData[selectedRegion]?.description}
            </p>
          </div>
        )}
      </div>
    );
  };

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

      {renderInteractiveWorldMap()}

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
