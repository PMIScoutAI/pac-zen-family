import React from 'react';
import { motion } from 'framer-motion';
import { Shield, FileText, AlertTriangle, Database } from 'lucide-react';

interface LegalCheckboxesProps {
  values: {
    terms: boolean;
    privacy: boolean;
    educational: boolean;
    localData: boolean;
  };
  onChange: (field: keyof LegalCheckboxesProps['values'], value: boolean) => void;
  onOpenDocument: (type: 'privacy' | 'terms') => void;
}

export const LegalCheckboxes: React.FC<LegalCheckboxesProps> = ({ values, onChange, onOpenDocument }) => {
  const checkboxes = [
    {
      key: 'terms' as const,
      icon: FileText,
      text: 'Ho letto e accetto i',
      linkText: 'Termini e Condizioni di Servizio',
      required: true,
      color: 'text-blue-600',
      onClick: () => onOpenDocument('terms')
    },
    {
      key: 'privacy' as const,
      icon: Shield,
      text: 'Ho letto l\'',
      linkText: 'Informativa Privacy',
      additionalText: 'e acconsento al trattamento dei dati personali',
      required: true,
      color: 'text-emerald-600',
      onClick: () => onOpenDocument('privacy')
    },
    {
      key: 'educational' as const,
      icon: AlertTriangle,
      text: 'Comprendo che questo strumento ha finalità educative e non fornisce consulenza finanziaria',
      required: true,
      color: 'text-amber-600'
    },
    {
      key: 'localData' as const,
      icon: Database,
      text: 'Sono consapevole che i dati delle simulazioni sono salvati solo nel mio browser',
      required: true,
      color: 'text-purple-600'
    }
  ];

  return (
    <div className="space-y-4">
      <div className="border-t border-slate-200 pt-6">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">
          Consensi e Informazioni Legali
        </h3>
        
        {checkboxes.map((checkbox, index) => {
          const IconComponent = checkbox.icon;
          const isChecked = values[checkbox.key];
          
          return (
            <motion.div
              key={checkbox.key}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`flex items-start space-x-3 p-4 rounded-lg border-2 transition-all ${
                isChecked 
                  ? 'border-emerald-200 bg-emerald-50' 
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex-shrink-0 mt-0.5">
                <button
                  type="button"
                  onClick={() => onChange(checkbox.key, !isChecked)}
                  className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                    isChecked
                      ? 'border-emerald-500 bg-emerald-500'
                      : 'border-slate-300 hover:border-emerald-400'
                  }`}
                >
                  {isChecked && (
                    <motion.svg
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="w-3 h-3 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </motion.svg>
                  )}
                </button>
              </div>
              
              <div className="flex-1">
                <div className="flex items-start space-x-2">
                  <IconComponent className={`w-5 h-5 mt-0.5 ${checkbox.color}`} />
                  <div className="text-sm text-slate-700 leading-relaxed">
                    {checkbox.text}
                    {checkbox.linkText && (
                      <>
                        {' '}
                        <button
                          type="button"
                          onClick={checkbox.onClick}
                          className={`${checkbox.color} hover:underline font-medium`}
                        >
                          {checkbox.linkText}
                        </button>
                        {checkbox.additionalText && ` ${checkbox.additionalText}`}
                      </>
                    )}
                    {checkbox.required && (
                      <span className="text-red-500 ml-1">*</span>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Privacy & Data Storage Info */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-blue-50 border border-blue-200 rounded-lg p-4"
      >
        <div className="flex items-start space-x-3">
          <Shield className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-semibold text-blue-900 mb-2">
              Privacy e Sicurezza dei Dati
            </h4>
            <div className="space-y-1.5 text-sm text-blue-800">
              <p>✓ <strong>I tuoi dati rimangono nel tuo browser</strong> - Le simulazioni sono salvate localmente sul tuo dispositivo</p>
              <p>✓ <strong>Solo le credenziali di accesso sono salvate in modo sicuro sui nostri server</strong> (crittografate)</p>
              <p>✓ <strong>Nessun dato viene ceduto a terzi</strong> - I tuoi dati non vengono venduti o condivisi</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Local Data Warning */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-amber-50 border border-amber-200 rounded-lg p-4"
      >
        <div className="flex items-start space-x-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-semibold text-amber-900 mb-1">
              Importante: Archiviazione Locale delle Simulazioni
            </h4>
            <p className="text-sm text-amber-800">
              <strong>ATTENZIONE:</strong> Le simulazioni sono memorizzate esclusivamente nel browser locale. 
              La cancellazione della cache/dati del browser comporterà la perdita delle simulazioni salvate. 
              Per accedere ai tuoi dati da un altro dispositivo sarà necessario ricreare le simulazioni.
            </p>
          </div>
        </div>
      </motion.div>

      {/* All Required Notice */}
      <div className="text-center">
        <p className="text-xs text-slate-500">
          <span className="text-red-500">*</span> Tutti i consensi sono obbligatori per procedere con la registrazione
        </p>
      </div>
    </div>
  );
};
