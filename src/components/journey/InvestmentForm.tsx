import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PlusCircle, Calendar, DollarSign, FileText, Camera } from 'lucide-react';
import { ZenButton } from '../shared/ZenButton';
import { useUserStore } from '../../stores/userStore';
import { supabase } from '../../lib/supabase';
import type { RealInvestment } from '../../types/investment.types';

interface InvestmentFormData {
  amount: string;
  investmentDate: string;
  investmentTool: RealInvestment['investmentTool'];
  notes: string;
  receiptPhoto: string;
}

export const InvestmentForm: React.FC = () => {
  const { user } = useUserStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [formData, setFormData] = useState<InvestmentFormData>({
    amount: '',
    investmentDate: new Date().toISOString().split('T')[0],
    investmentTool: 'ETF',
    notes: '',
    receiptPhoto: ''
  });

  // Direct database insertion to avoid Zustand issues
  const addRealInvestment = async (investment: Omit<RealInvestment, 'id' | 'createdAt' | 'updatedAt'>) => {
    console.log('🔍 Direct addRealInvestment called with:', investment);
    
    try {
      const { data, error } = await supabase
        .from('real_investments')
        .insert({
          user_id: investment.userId,
          simulation_id: investment.simulationId || null,
          amount: investment.amount,
          investment_date: investment.investmentDate.toISOString().split('T')[0],
          investment_tool: investment.investmentTool,
          notes: investment.notes || null,
          receipt_photo: investment.receiptPhoto || null,
        })
        .select()
        .single();
      
      if (error) {
        console.error('❌ Supabase error:', error);
        throw new Error(`Database error: ${error.message}`);
      }
      
      if (!data) {
        throw new Error('No data returned from database');
      }
      
      console.log('✅ Supabase response:', data);
      
      const newInvestment: RealInvestment = {
        id: data.id,
        userId: data.user_id,
        simulationId: data.simulation_id || undefined,
        amount: Number(data.amount),
        investmentDate: new Date(data.investment_date),
        investmentTool: data.investment_tool as RealInvestment['investmentTool'],
        notes: data.notes || undefined,
        receiptPhoto: data.receipt_photo || undefined,
        createdAt: new Date(data.created_at),
        updatedAt: new Date(data.updated_at),
      };
      
      console.log('✅ New investment object created:', newInvestment);
      return newInvestment;
      
    } catch (error) {
      console.error('❌ Direct addRealInvestment error:', error);
      throw error;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setSubmitMessage(null);
    
    console.log('🔍 Form submitted with data:', formData);
    console.log('🔍 User object:', user);
    
    if (!user) {
      console.error('❌ No user found');
      setSubmitMessage({ type: 'error', text: 'Devi essere autenticato per salvare un investimento' });
      return;
    }

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      setSubmitMessage({ type: 'error', text: 'Inserisci un importo valido' });
      return;
    }

    if (!formData.investmentDate) {
      setSubmitMessage({ type: 'error', text: 'Seleziona una data valida' });
      return;
    }

    setIsSubmitting(true);
    try {
      console.log('🔍 Creating investment object...');
      const investment: Omit<RealInvestment, 'id' | 'createdAt' | 'updatedAt'> = {
        userId: user.id,
        amount: parseFloat(formData.amount),
        investmentDate: new Date(formData.investmentDate),
        investmentTool: formData.investmentTool,
        notes: formData.notes.trim() || undefined,
        receiptPhoto: formData.receiptPhoto.trim() || undefined
      };

      console.log('🔍 Investment object created:', investment);
      console.log('🔍 Calling direct addRealInvestment...');
      
      const savedInvestment = await addRealInvestment(investment);
      
      console.log('✅ Investment saved successfully:', savedInvestment);
      setSubmitMessage({ type: 'success', text: 'Investimento registrato con successo!' });
      
      // Reset form
      setFormData({
        amount: '',
        investmentDate: new Date().toISOString().split('T')[0],
        investmentTool: 'ETF',
        notes: '',
        receiptPhoto: ''
      });
    } catch (error) {
      console.error('❌ Error adding investment:', error);
      setSubmitMessage({ 
        type: 'error', 
        text: error instanceof Error ? error.message : 'Errore durante il salvataggio' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: keyof InvestmentFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear any existing error messages when user starts typing
    if (submitMessage?.type === 'error') {
      setSubmitMessage(null);
    }
  };

  // Clear message after 5 seconds
  React.useEffect(() => {
    if (submitMessage) {
      const timer = setTimeout(() => setSubmitMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [submitMessage]);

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

      {/* Success/Error Message */}
      {submitMessage && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-3 rounded-lg mb-4 ${
            submitMessage.type === 'success' 
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {submitMessage.text}
        </motion.div>
      )}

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
            disabled={isSubmitting || !formData.amount || !user}
            className="w-full"
          >
            {isSubmitting ? 'Salvando...' : 'Registra Investimento'}
          </ZenButton>
        </div>
      </form>
    </motion.div>
  );
};