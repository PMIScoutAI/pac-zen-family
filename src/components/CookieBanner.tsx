import React, { useState, useEffect } from 'react';

// Componente Cookie Banner per PAC-Zen Family
const CookieBanner: React.FC = () => {
  const [showBanner, setShowBanner] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    // Controlla se l'utente ha già dato il consenso
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {
      setShowBanner(true);
    }
  }, []);

  const handleAcceptAll = () => {
    localStorage.setItem('cookie-consent', JSON.stringify({
      necessary: true,
      analytics: true,
      marketing: true,
      timestamp: new Date().toISOString()
    }));
    setShowBanner(false);
    
    // Inizializza Google Analytics o altri script se disponibili
    if (typeof gtag !== 'undefined') {
      gtag('consent', 'update', {
        'analytics_storage': 'granted',
        'ad_storage': 'granted'
      });
    }
  };

  const handleRejectAll = () => {
    localStorage.setItem('cookie-consent', JSON.stringify({
      necessary: true,
      analytics: false,
      marketing: false,
      timestamp: new Date().toISOString()
    }));
    setShowBanner(false);
  };

  const handleCustomSave = (preferences: { analytics: boolean; marketing: boolean }) => {
    localStorage.setItem('cookie-consent', JSON.stringify({
      ...preferences,
      necessary: true,
      timestamp: new Date().toISOString()
    }));
    setShowBanner(false);
    setShowSettings(false);
    
    // Gestisci i consensi personalizzati
    if (typeof gtag !== 'undefined') {
      gtag('consent', 'update', {
        'analytics_storage': preferences.analytics ? 'granted' : 'denied',
        'ad_storage': preferences.marketing ? 'granted' : 'denied'
      });
    }
  };

  if (!showBanner) return null;

  return (
    <>
      {/* Backdrop per le impostazioni */}
      {showSettings && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40" 
          onClick={() => setShowSettings(false)} 
        />
      )}
      
      {/* Banner Cookie */}
      <div className="fixed bottom-4 left-4 right-4 md:bottom-6 md:left-6 md:right-6 z-50">
        {!showSettings ? (
          <div className="bg-white/95 backdrop-blur-lg shadow-2xl rounded-2xl border border-emerald-200/50 p-4 md:p-5">
            <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4">
              
              {/* Icona e messaggio */}
              <div className="flex-1 flex items-start gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-white text-sm">🍪</span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm md:text-base text-slate-700 leading-relaxed">
                    Utilizziamo <strong>cookie</strong> per migliorare la tua esperienza e aiutarti a pianificare meglio il futuro dei tuoi figli.
                  </p>
                </div>
              </div>

              {/* Pulsanti azione */}
              <div className="flex gap-2 md:gap-3 flex-shrink-0">
                <button
                  onClick={() => setShowSettings(true)}
                  className="px-3 py-2 text-sm text-slate-600 hover:text-slate-800 hover:bg-slate-50 rounded-lg transition-all duration-200"
                >
                  Gestisci
                </button>
                
                <button
                  onClick={handleRejectAll}
                  className="px-4 py-2 text-sm text-slate-700 border border-slate-300 hover:border-slate-400 rounded-lg hover:bg-slate-50 transition-all duration-200"
                >
                  Rifiuta
                </button>
                
                <button
                  onClick={handleAcceptAll}
                  className="px-4 py-2 text-sm bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-lg hover:from-emerald-700 hover:to-teal-700 transition-all duration-200 font-medium shadow-lg shadow-emerald-500/25"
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

// Componente Impostazioni Cookie
interface CookieSettingsProps {
  onSave: (preferences: { analytics: boolean; marketing: boolean }) => void;
  onClose: () => void;
}

const CookieSettings: React.FC<CookieSettingsProps> = ({ onSave, onClose }) => {
  const [preferences, setPreferences] = useState({
    analytics: false,
    marketing: false
  });

  const togglePreference = (key: 'analytics' | 'marketing') => {
    setPreferences(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const cookieTypes = [
    {
      key: 'necessary' as const,
      label: 'Essenziali',
      desc: 'Necessari per il funzionamento della piattaforma famiglia',
      icon: '⚙️',
      required: true,
      enabled: true
    },
    {
      key: 'analytics' as const,
      label: 'Analitici', 
      desc: 'Ci aiutano a migliorare PAC-Zen per le famiglie',
      icon: '📊',
      required: false,
      enabled: preferences.analytics
    },
    {
      key: 'marketing' as const,
      label: 'Marketing',
      desc: 'Per offrirti contenuti personalizzati sui piani famiglia',
      icon: '🎯',
      required: false,
      enabled: preferences.marketing
    }
  ];

  return (
    <div className="bg-white/95 backdrop-blur-lg shadow-2xl rounded-2xl border border-emerald-200/50 max-h-[80vh] overflow-hidden">
      <div className="p-5 md:p-6">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center">
              <span className="text-white text-sm">🍪</span>
            </div>
            <h3 className="text-lg md:text-xl font-semibold text-slate-900">
              Preferenze Cookie
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="Chiudi"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tipi di Cookie */}
        <div className="space-y-3 mb-6 max-h-60 overflow-y-auto">
          {cookieTypes.map((cookie) => (
            <div key={cookie.key} className="flex items-center justify-between p-4 bg-slate-50/80 hover:bg-slate-100/80 rounded-xl transition-colors">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <span className="text-xl">{cookie.icon}</span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-slate-900 text-sm md:text-base">
                      {cookie.label}
                    </span>
                    {cookie.required && (
                      <span className="text-xs bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full">
                        Richiesti
                      </span>
                    )}
                  </div>
                  <p className="text-xs md:text-sm text-slate-600">
                    {cookie.desc}
                  </p>
                </div>
              </div>
              
              {/* Toggle Switch */}
              <label className="relative inline-flex items-center cursor-pointer ml-3">
                <input
                  type="checkbox"
                  checked={cookie.enabled}
                  onChange={() => !cookie.required && togglePreference(cookie.key as 'analytics' | 'marketing')}
                  disabled={cookie.required}
                  className="sr-only peer"
                />
                <div className={`relative w-11 h-6 rounded-full transition-colors duration-200 ease-in-out ${
                  cookie.enabled 
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-700' 
                    : 'bg-slate-300'
                } ${cookie.required ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
                  <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-lg transform transition-transform duration-200 ease-in-out ${
                    cookie.enabled ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </div>
              </label>
            </div>
          ))}
        </div>

        {/* Azioni */}
        <div className="flex flex-col md:flex-row gap-3">
          <button
            onClick={() => onSave({ analytics: false, marketing: false })}
            className="px-4 py-2.5 text-sm text-slate-700 border border-slate-300 hover:border-slate-400 rounded-lg hover:bg-slate-50 transition-all duration-200"
          >
            Solo Essenziali
          </button>
          
          <button
            onClick={() => onSave(preferences)}
            className="flex-1 md:flex-none px-6 py-2.5 text-sm bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-lg hover:from-emerald-700 hover:to-teal-700 transition-all duration-200 font-medium shadow-lg shadow-emerald-500/25"
          >
            Salva Preferenze
          </button>
        </div>
      </div>
    </div>
  );
};

export default CookieBanner;
