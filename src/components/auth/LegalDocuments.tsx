import React from 'react';
import { motion } from 'framer-motion';
import { Shield, FileText, AlertTriangle, Info, X } from 'lucide-react';

interface LegalDocumentsProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'privacy' | 'terms';
}

export const LegalDocuments: React.FC<LegalDocumentsProps> = ({ isOpen, onClose, type }) => {
  if (!isOpen) return null;

  const documents = {
    privacy: {
      title: 'Informativa Privacy',
      icon: Shield,
      content: (
        <div className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-2">
              INFORMATIVA SUL TRATTAMENTO DEI DATI PERSONALI
            </h3>
            <p className="text-sm text-blue-800">
              ai sensi dell'art. 13 del Regolamento UE 2016/679
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-slate-800 mb-2">Titolare del trattamento:</h4>
              <div className="bg-slate-50 p-3 rounded-lg text-sm">
                <p><strong>Antonio Zennaro</strong></p>
                <p>Via Enzo Ferrari, 51 - 64018 Tortoreto (TE)</p>
                <p>Email: info@antoniozennaro.it</p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-slate-800 mb-2">Finalità del trattamento:</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-slate-600">
                <li>Registrazione e gestione degli account utente</li>
                <li>Erogazione del servizio di simulazione educativa sui piani di accumulo</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-slate-800 mb-2">Base giuridica:</h4>
              <p className="text-sm text-slate-600">
                Art. 6.1.b GDPR (esecuzione di un contratto)
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-slate-800 mb-2">Dati raccolti:</h4>
              <p className="text-sm text-slate-600">
                Username/email e password (crittografata)
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-slate-800 mb-2">Conservazione:</h4>
              <p className="text-sm text-slate-600">
                I dati saranno conservati per 3 anni dalla cessazione del servizio o fino a richiesta di cancellazione
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-slate-800 mb-2">Diritti dell'interessato:</h4>
              <p className="text-sm text-slate-600">
                Accesso, rettifica, cancellazione, limitazione del trattamento (contattare: info@antoniozennaro.it)
              </p>
            </div>
          </div>
        </div>
      )
    },
    terms: {
      title: 'Termini e Condizioni',
      icon: FileText,
      content: (
        <div className="space-y-6">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <h3 className="font-semibold text-amber-900 mb-2 flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2" />
              FINALITÀ EDUCATIVA
            </h3>
            <p className="text-sm text-amber-800">
              Il presente servizio ha esclusivamente finalità educative e formative sui piani di accumulo.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-slate-800 mb-3">Le simulazioni fornite:</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-800">❌ <strong>Non costituiscono</strong> consulenza finanziaria</p>
              </div>
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-800">❌ <strong>Non rappresentano</strong> sollecitazione al pubblico risparmio</p>
              </div>
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-800">❌ <strong>Non garantiscono</strong> risultati di investimento</p>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-sm text-blue-800">ℹ️ <strong>Sono basate</strong> su modelli matematici semplificati</p>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-slate-800 mb-3">Limitazioni di Responsabilità</h4>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <p className="text-sm text-slate-700 mb-2">Il titolare non assume responsabilità per:</p>
              <ul className="list-disc list-inside space-y-1 text-sm text-slate-600">
                <li>Decisioni di investimento basate sulle simulazioni</li>
                <li>Perdite economiche derivanti dall'uso del servizio</li>
                <li>Interruzioni tecniche del servizio</li>
              </ul>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2 flex items-center">
              <Info className="w-5 h-5 mr-2" />
              Nota Tecnica Importante
            </h4>
            <p className="text-sm text-blue-800">
              <strong>ATTENZIONE:</strong> Le simulazioni sono memorizzate esclusivamente nel browser locale. 
              La cancellazione della cache/dati del browser o l'uso di dispositivi diversi comporterà la perdita dei dati salvati.
            </p>
          </div>
        </div>
      )
    }
  };

  const doc = documents[type];
  const IconComponent = doc.icon;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-xl max-w-4xl max-h-[80vh] overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <IconComponent className="w-6 h-6 mr-3" />
              <h2 className="text-xl font-semibold">{doc.title}</h2>
            </div>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {doc.content}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-4 border-t">
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
            >
              Ho capito
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};