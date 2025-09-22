import React, { useState, useEffect } from 'react';

// Interfacce TypeScript
interface CookieConsent {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
  timestamp: string;
}

interface CookiePreferences {
  analytics: boolean;
  marketing: boolean;
}

// Hook per gestire il consenso cookie
const useCookieConsent = () => {
  const [consent, setConsent] = useState<CookieConsent | null>(null);

  useEffect(() => {
    const savedConsent = localStorage.getItem('cookie-consent');
    if (savedConsent) {
      try {
        setConsent(JSON.parse(savedConsent));
      } catch (error) {
        console.error('Errore nel parsing del consenso cookie:', error);
      }
    }
  }, []);

  const saveConsent = (preferences: CookieConsent) => {
    localStorage.setItem('cookie-consent', JSON.stringify(preferences));
    setConsent(preferences);
  };

  const resetConsent = () => {
    localStorage.removeItem('cookie-consent');
    setConsent(null);
  };

  return { consent, saveConsent, resetConsent };
};

// Componente Cookie Settings
interface CookieSettingsProps {
  onSave: (preferences: CookiePreferences) => void;
  onClose: () => void;
}

const CookieSettings: React.FC<CookieSettingsProps> = ({ onSave, onClose }) => {
  const [preferences, setPreferences] = useState<CookiePreferences>({
    analytics: false,
    marketing: false
  });

  const togglePreference = (key: keyof CookiePreferences) => {
    setPreferences(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const cookieTypes = [
    {
      key: 'necessary' as const,
      label: 'Essenziali',
      desc: 'Necessari per il funzionamento della piattaforma',
      icon: '⚙️',
      required: true,
      enabled: true
    },
    {
      key: 'analytics' as const,
      label: 'Analitici',
      desc: 'Ci aiutano a migliorare i nostri servizi',
      icon: '📊',
      required: false,
      enabled: preferences.analytics
    },
    {
      key: 'marketing' as const,
      label: 'Marketing',
      desc: 'Per offrirti contenuti personalizzati',
      icon: '🎯',
      required: false,
      enabled: preferences.marketing
    }
  ];

  return (
    <div className="bg-white/95 backdrop-blur-lg shadow-2xl rounded-2xl border border-gray-200/50 max-h-[80vh] overflow-hidden">
      <div className="p-5 md:p-6">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white text-sm">🍪</span>
            </div>
            <h3 className="text-lg md:text-xl font-semibold text-gray-900">
              Preferenze Cookie
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Chiudi"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Cookie Types */}
        <div className="space-y-3 mb-6 max-h-60 overflow-y-auto">
          {cookieTypes.map((cookie) => (
            <div key={cookie.key} className="flex items-center justify-between p-4 bg-gray-50/80 hover:bg-gray-100/80 rounded-xl transition-colors">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <span className="text-xl">{cookie.icon}</span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-gray-900 text-sm md:text-base">
                      {cookie.label}
                    </span>
                    {cookie.required && (
                      <span className="text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full">
                        Richiesti
                      </span>
                    )}
                  </div>
                  <p className="text-xs md:text-sm text-gray-600">
                    {cookie.desc}
                  </p>
                </div>
              </div>
              
              {/* Toggle Switch */}
              <label className="relative inline-flex items-center cursor-pointer ml-3">
                <input
                  type="checkbox"
                  checked={cookie.enabled}
                  onChange={() => !cookie.required && togglePreference(cookie.key as keyof CookiePreferences)}
                  disabled={cookie.required}
                  className="sr-only peer"
                />
                <div className={`relative w-11 h-6 rounded-full transition-colors duration-200 ease-in-out ${
                  cookie.enabled 
                    ? 'bg-gradient-to-r from-blue-600 to-blue-700' 
                    : 'bg-gray-300'
                } ${cookie.required ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
                  <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-lg transform transition-transform duration-200 ease-in-out ${
                    cookie.enabled ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </div>
              </label>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-col md:flex-row gap-3">
          <button
            onClick={() => onSave({ analytics: false, marketing: false })}
            className="px-4 py-2.5 text-sm text-gray-700 border border-gray-300 hover:border-gray-400 rounded-lg hover:bg-gray-50 transition-all duration-200"
          >
            Solo Essenziali
          </button>
          
          <button
            onClick={() => onSave(preferences)}
            className="flex-1 md:flex-none px-6 py-2.5 text-sm bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 font-medium shadow-lg shadow-blue-500/25"
          >
            Salva Preferenze
          </button>
        </div>
      </div>
    </div>
  );
};

// Componente Cookie Banner principale
const CookieBanner: React.FC = () => {
  const { consent, saveConsent } = useCookieConsent();
  const [showBanner, setShowBanner] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    if (!consent) {
      setShowBanner(true);
    }
  }, [consent]);

  const handleAcceptAll = () => {
    const newConsent: CookieConsent = {
      necessary: true,
      analytics: true,
      marketing: true,
      timestamp: new Date().toISOString()
    };
    saveConsent(newConsent);
    setShowBanner(false);
  };

  const handleRejectAll = () => {
    const newConsent: CookieConsent = {
      necessary: true,
      analytics: false,
      marketing: false,
      timestamp: new Date().toISOString()
    };
    saveConsent(newConsent);
    setShowBanner(false);
  };

  const handleCustomSave = (preferences: CookiePreferences) => {
    const newConsent: CookieConsent = {
      ...preferences,
      necessary: true,
      timestamp: new Date().toISOString()
    };
    saveConsent(newConsent);
    setShowBanner(false);
    setShowSettings(false);
  };

  if (!showBanner) return null;

  return (
    <>
      {/* Backdrop overlay */}
      {showSettings && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40" 
          onClick={() => setShowSettings(false)} 
        />
      )}
      
      {/* Cookie Banner */}
      <div className="fixed bottom-4 left-4 right-4 md:bottom-6 md:left-6 md:right-6 z-50">
        {!showSettings ? (
          <div className="bg-white/95 backdrop-blur-lg shadow-2xl rounded-2xl border border-gray-200/50 p-4 md:p-5">
            <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4">
              
              {/* Cookie Icon + Message */}
              <div className="flex-1 flex items-start gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-white text-sm">🍪</span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm md:text-base text-gray-700 leading-relaxed">
                    Utilizziamo <strong>cookie</strong> per migliorare la tua esperienza e analizzare l'uso della piattaforma.
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 md:gap-3 flex-shrink-0">
                <button
                  onClick={() => setShowSettings(true)}
                  className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-lg transition-all duration-200"
                >
                  Gestisci
                </button>
                
                <button
                  onClick={handleRejectAll}
                  className="px-4 py-2 text-sm text-gray-700 border border-gray-300 hover:border-gray-400 rounded-lg hover:bg-gray-50 transition-all duration-200"
                >
                  Rifiuta
                </button>
                
                <button
                  onClick={handleAcceptAll}
                  className="px-4 py-2 text-sm bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 font-medium shadow-lg shadow-blue-500/25"
                >
                  Accetta
                </button>
              </div>
            </div>
          </div>
        ) : (
          <CookieSettings 
            onSave={handleCustomSave} 
            onClose={() => setShowSettings(false)} 
          />
        )}
      </div>
    </>
  );
};

// Componente Cookie Manager per l'header
interface CookieManagerProps {
  onOpenSettings: () => void;
}

const CookieManager: React.FC<CookieManagerProps> = ({ onOpenSettings }) => {
  const { consent, resetConsent } = useCookieConsent();

  if (!consent) return null;

  return (
    <div className="flex items-center gap-2 text-sm">
      <button
        onClick={onOpenSettings}
        className="text-gray-600 hover:text-gray-800 flex items-center gap-1 hover:bg-gray-100 px-2 py-1 rounded-lg transition-colors"
      >
        <span className="text-xs">🍪</span>
        Cookie
      </button>
      <button
        onClick={resetConsent}
        className="text-gray-400 hover:text-gray-600 text-xs px-2 py-1 hover:bg-gray-100 rounded-lg transition-colors"
        title="Reset cookie preferences"
      >
        Reset
      </button>
    </div>
  );
};

// Componente App principale
const App: React.FC = () => {
  const [showCookieSettings, setShowCookieSettings] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-4">
          <div className="flex items-center justify-between">
            
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">F</span>
              </div>
              <div>
                <h1 className="text-xl lg:text-2xl font-bold text-gray-900">
                  FinanceApp
                </h1>
                <p className="text-sm text-gray-600">
                  Piattaforma SaaS Finanziaria
                </p>
              </div>
            </div>

            {/* Header Actions */}
            <div className="flex items-center gap-3">
              <CookieManager onOpenSettings={() => setShowCookieSettings(true)} />
              
              <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5-5-5h5v-12h10v12z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-4 lg:p-6">
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6 mb-6 lg:mb-8">
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Saldo Totale</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">€42,580</p>
                <p className="text-sm text-green-600 mt-1">+2.5% questo mese</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">💰</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Investimenti</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">€28,340</p>
                <p className="text-sm text-green-600 mt-1">+5.8% rendimento</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">📈</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Risparmi</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">€14,240</p>
                <p className="text-sm text-gray-600 mt-1">Meta: €20,000</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">🎯</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Attività Recente</h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {[
                { title: 'Deposito Ricorrente', time: '2 ore fa', amount: '+€500' },
                { title: 'Investimento ETF', time: '1 giorno fa', amount: '+€1,200' },
                { title: 'Pagamento Utenze', time: '3 giorni fa', amount: '-€150' }
              ].map((activity, i) => (
                <div key={i} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-semibold">€</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                    <p className="text-xs text-gray-600">{activity.time}</p>
                  </div>
                  <span className={`text-sm font-medium ${
                    activity.amount.startsWith('+') ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {activity.amount}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Cookie Banner */}
      <CookieBanner />

      {/* Cookie Settings Modal */}
      {showCookieSettings && (
        <>
          <div 
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40" 
            onClick={() => setShowCookieSettings(false)} 
          />
          <div className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:transform md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-lg z-50">
            <CookieSettings 
              onSave={() => setShowCookieSettings(false)} 
              onClose={() => setShowCookieSettings(false)} 
            />
          </div>
        </>
      )}
    </div>
  );
};

export default App;
