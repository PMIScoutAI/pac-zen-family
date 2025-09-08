import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Euro, Upload, FileText, Camera } from 'lucide-react';
import { ZenButton } from '../shared/ZenButton';
import { useInvestmentStore } from '../../stores/investmentStore';
import { useUserStore } from '../../stores/userStore';
import { RealInvestment } from '../../types/investment.types';

export const InvestmentForm: React.FC = () => {
  const { user } = useUserStore();
  const { addRealInvestment } = useInvestmentStore();
  
  const [formData, setFormData] = useState({
    amount: '',
    investmentDate: new Date().toISOString().split('T')[0],
    investmentTool: 'ETF' as RealInvestment['investmentTool'],
    notes: '',
    receiptPhoto: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const investmentTools = [
    { value: 'ETF', label: '📊 ETF', description: 'Exchange Traded Fund' },
    { value: 'Fondo', label: '🏦 Fondo', description: 'Fondo comune di investimento' },
    { value: 'Azioni', label: '📈 Azioni', description: 'Titoli azionari' },
    { value: 'Obbligazioni', label: '📋 Obbligazioni', description: 'Titoli di debito' },
    { value: 'Crypto', label: '₿ Crypto', description: 'Criptovalute' },
    { value: 'Altro', label: '🔧 Altro', description: 'Altri strumenti' }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsSubmitting(true);
    
    try {
      addRealInvestment({
        userId: user.id,
        amount: parseFloat(formData.amount),
        investmentDate: new Date(formData.investmentDate),
        investmentTool: formData.investmentTool,
        notes: formData.notes || undefined,
        receiptPhoto: formData.receiptPhoto || undefined
      });
      
      // Reset form
      setFormData({
        amount: '',
        investmentDate: new Date().toISOString().split('T')[0],
        investmentTool: 'ETF',
        notes: '',
        receiptPhoto: ''
      });
      
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
      
    } catch (error) {
      console.error('Errore nel salvare l\'investimento:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // In una vera app, qui caricheresti il file su un server
      // Per ora simuliamo con un URL placeholder
      setFormData(prev => ({
        ...prev,
        receiptPhoto: `receipt-${Date.now()}.jpg`
      }));
    }
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100">
      <div className="flex items-center mb-6">
        <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full flex items-center justify-center mr-3">
          <Euro className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-slate-800">Registra Versamento</h2>
          <p className="text-sm text-slate-600">Aggiungi un nuovo investimento al tuo sentiero</p>
        </div>
      </div>

      {showSuccess && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg"
        >
          <p className="text-emerald-700 text-sm font-medium">
            ✅ Versamento registrato con successo!
          </p>
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Data Investimento */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <Calendar className="w-4 h-4 inline mr-1" />
            Data Investimento
          </label>
          <input
            type="date"
            value={formData.investmentDate}
            onChange={(e) => setFormData(prev => ({ ...prev, investmentDate: e.target.value }))}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
          />
        </div>

        {/* Importo */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <Euro className="w-4 h-4 inline mr-1" />
            Importo (€)
          </label>
          <input
            type="number"
            value={formData.amount}
            onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            placeholder="300"
            min="1"
            step="0.01"
            required
          />
        </div>

        {/* Strumento di Investimento */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Strumento di Investimento
          </label>
          <div className="grid grid-cols-2 gap-2">
            {investmentTools.map((tool) => (
              <motion.div
                key={tool.value}
                whileHover={{ scale: 1.02 }}
                className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                  formData.investmentTool === tool.value
                    ? 'border-emerald-500 bg-emerald-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
                onClick={() => setFormData(prev => ({ 
                  ...prev, 
                  investmentTool: tool.value as RealInvestment['investmentTool']
                }))}
              >
                <div className="text-sm font-medium text-slate-800">{tool.label}</div>
                <div className="text-xs text-slate-600">{tool.description}</div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Note */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <FileText className="w-4 h-4 inline mr-1" />
            Note (opzionale)
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            placeholder="Es. Versamento mensile PAC, investimento extra..."
            rows={3}
          />
        </div>

        {/* Upload Ricevuta */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <Camera className="w-4 h-4 inline mr-1" />
            Ricevuta (opzionale)
          </label>
          <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center hover:border-emerald-400 transition-colors">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
              id="receipt-upload"
            />
            <label htmlFor="receipt-upload" className="cursor-pointer">
              <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm text-slate-600">
                Clicca per caricare una foto della ricevuta
              </p>
              {formData.receiptPhoto && (
                <p className="text-xs text-emerald-600 mt-1">
                  ✅ Ricevuta caricata
                </p>
              )}
            </label>
          </div>
        </div>

        {/* Submit Button */}
        <ZenButton
          type="submit"
          variant="primary"
          className="w-full"
          disabled={isSubmitting || !formData.amount}
        >
          {isSubmitting ? 'Registrando...' : 'Registra Versamento 🌱'}
        </ZenButton>
      </form>
    </div>
  );
};