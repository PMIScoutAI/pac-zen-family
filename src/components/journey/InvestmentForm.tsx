import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PlusCircle, Calendar, DollarSign, FileText, Camera } from 'lucide-react';
import { ZenButton } from '../shared/ZenButton';
import { useInvestmentStore } from '../../stores/investmentStore';
import { useUserStore } from '../../stores/userStore';
import type { InvestmentFormData, RealInvestment } from '../../types/investment.types';

export const InvestmentForm: React.FC = () => {
  const { addInvestment } = useInvestmentStore();
  const { user } = useUserStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<InvestmentFormData>({
    amount: '',
    investmentDate: new Date().toISOString().split('T')[0],
    investmentTool: 'ETF',
    notes: '',
    receiptPhoto: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSubmitting(true);
    try {
      const investment: Omit<RealInvestment, 'id' | 'createdAt' | 'updatedAt'> = {
        userId: user.id,
        amount: parseFloat(formData.amount),
        investmentDate: new Date(formData.investmentDate),
        investmentTool: formData.investmentTool,
        notes: formData.notes || undefined,
        receiptPhoto: formData.receiptPhoto || undefined
      };

      await addInvestment(investment);
      
      // Reset form
      setFormData({
        amount: '',
        investmentDate: new Date().toISOString().split('T')[0],
        investmentTool: 'ETF',
        notes: '',
        receiptPhoto: ''
      });
    } catch (error) {
      console.error('Error adding investment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: keyof InvestmentFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-lg p-6"
    >
      <div className="flex items-center mb-6">
        <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center mr-3">
          <PlusCircle className="w-5 h-5 text-emerald-600" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-slate-800">Nuovo Investimento</h2>
          <p className="text-sm text-slate-600">Registra il tuo ultimo investimento</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Amount */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <DollarSign className="w-4 h-4 inline mr-1" />
            Importo (€)
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={formData.amount}
            onChange={(e) => handleInputChange('amount', e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            placeholder="100.00"
            required
          />
        </div>

        {/* Date */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <Calendar className="w-4 h-4 inline mr-1" />
            Data Investimento
          </label>
          <input
            type="date"
            value={formData.investmentDate}
            onChange={(e) => handleInputChange('investmentDate', e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
          />
        </div>

        {/* Investment Tool */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Strumento di Investimento
          </label>
          <select
            value={formData.investmentTool}
            onChange={(e) => handleInputChange('investmentTool', e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
          >
            <option value="ETF">ETF</option>
            <option value="Fondo">Fondo</option>
            <option value="Azioni">Azioni</option>
            <option value="Obbligazioni">Obbligazioni</option>
            <option value="Crypto">Crypto</option>
            <option value="Altro">Altro</option>
          </select>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <FileText className="w-4 h-4 inline mr-1" />
            Note (opzionale)
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => handleInputChange('notes', e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            rows={3}
            placeholder="Aggiungi dettagli sul tuo investimento..."
          />
        </div>

        {/* Receipt Photo */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <Camera className="w-4 h-4 inline mr-1" />
            Ricevuta (opzionale)
          </label>
          <input
            type="url"
            value={formData.receiptPhoto}
            onChange={(e) => handleInputChange('receiptPhoto', e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            placeholder="URL dell'immagine della ricevuta"
          />
        </div>

        {/* Submit Button */}
        <div className="pt-4">
          <ZenButton
            type="submit"
            disabled={isSubmitting || !formData.amount}
            className="w-full"
          >
            {isSubmitting ? 'Salvando...' : 'Registra Investimento'}
          </ZenButton>
        </div>
      </form>
    </motion.div>
  );
};