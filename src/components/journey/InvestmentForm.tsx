import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PlusCircle, Calendar, DollarSign, FileText, Camera } from 'lucide-react';
import { ZenButton } from '../shared/ZenButton';
import { useUserStore } from '../../stores/userStore';
import { supabase } from '../../lib/supabase';

export const InvestmentForm: React.FC = () => {
  const { user } = useUserStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  // Simple form state
  const [amount, setAmount] = useState('');
  const [investmentDate, setInvestmentDate] = useState(new Date().toISOString().split('T')[0]);
  const [investmentTool, setInvestmentTool] = useState<'ETF' | 'Fondo' | 'Azioni' | 'Obbligazioni' | 'Crypto' | 'Altro'>('ETF');
  const [notes, setNotes] = useState('');
  const [receiptPhoto, setReceiptPhoto] = useState('');

  const resetForm = () => {
    setAmount('');
    setInvestmentDate(new Date().toISOString().split('T')[0]);
    setInvestmentTool('ETF');
    setNotes('');
    setReceiptPhoto('');
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    console.log('🚀 Form submission started');
    console.log('👤 User:', user?.id ? `${user.id} (${user.email || 'no email'})` : 'Not logged in');
    
    setSubmitMessage(null);
    setIsSubmitting(true);
    
    // Validation
    if (!user?.id) {
      console.error('❌ No user found or user missing ID');
      setSubmitMessage({ type: 'error', text: 'Devi essere autenticato per salvare un investimento' });
      setIsSubmitting(false);
      return;
    }

    const amountNumber = parseFloat(amount);
    if (!amount || isNaN(amountNumber) || amountNumber <= 0) {
      console.error('❌ Invalid amount:', amount);
      setSubmitMessage({ type: 'error', text: 'Inserisci un importo valido' });
      setIsSubmitting(false);
      return;
    }

    if (!investmentDate) {
      console.error('❌ Invalid date:', investmentDate);
      setSubmitMessage({ type: 'error', text: 'Seleziona una data valida' });
      setIsSubmitting(false);
      return;
    }
    
    try {
      console.log('📡 Testing Supabase connection...');
      
      // Test Supabase connection first
      const { error: testError } = await supabase
        .from('real_investments')
        .select('count')
        .limit(1);
      
      if (testError) {
        console.error('❌ Supabase connection error:', testError);
        throw new Error(`Errore di connessione al database: ${testError.message}`);
      }
      
      console.log('✅ Supabase connection OK');
      
      // Prepare data for insertion
      const insertData = {
        user_id: user.id,
        amount: amountNumber,
        investment_date: investmentDate,
        investment_tool: investmentTool,
        notes: notes.trim() || null,
        receipt_photo: receiptPhoto.trim() || null,
      };
      
      console.log('📝 Inserting data:', {
        ...insertData,
        user_id: '***' // Hide sensitive data in logs
      });
      
      // Insert data
      const { data, error } = await supabase
        .from('real_investments')
        .insert(insertData)
        .select()
        .single();
      
      if (error) {
        console.error('❌ Supabase insertion error:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        });
        throw new Error(`Errore database: ${error.message}`);
      }
      
      if (!data) {
        console.error('❌ No data returned from Supabase');
        throw new Error('Nessun dato restituito dal database');
      }
      
      console.log('✅ Investment saved successfully with ID:', data.id);
      const insertData = {
        user_id: user.id,
        amount: amountNumber,
        investment_date: investmentDate,
        investment_tool: investmentTool,
        notes: notes.trim() || null,
        receipt_photo: receiptPhoto.trim() || null,
      };
      
      console.log('📝 Inserting data:', {
        ...insertData,
        user_id: '***' // Hide sensitive data in logs
      });
      
      // Insert data
      const { data, error } = await supabase
        .from('real_investments')
        .insert(insertData)
        .select()
        .single();
      
      if (error) {
        console.error('❌ Supabase insertion error:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        });
        throw new Error(`Errore database: ${error.message}`);
      }
      
      if (!data) {
        console.error('❌ No data returned from Supabase');
        throw new Error('Nessun dato restituito dal database');
      }
      
      console.log('✅ Investment saved successfully with ID:', data.id);
      
      setSubmitMessage({ type: 'success', text: 'Investimento registrato con successo!' });
      resetForm();
      
      // Optional: Trigger a custom event for other components to refresh
      window.dispatchEvent(new CustomEvent('investmentAdded', { detail: data }));
      
      // Refresh page after 1.5 seconds to show new data
      window.dispatchEvent(new CustomEvent('investmentAdded', { detail: data }));
      
    } catch (error) {
      console.error('❌ Error saving investment:', error);
      const errorMessage = error instanceof Error ? error.message : 'Errore durante il salvataggio';
      setSubmitMessage({ type: 'error', text: errorMessage });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Clear message after 5 seconds
  React.useEffect(() => {
    if (submitMessage) {
      const timer = setTimeout(() => setSubmitMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [submitMessage]);

  // Check if form is valid
  const isFormValid = amount && parseFloat(amount) > 0 && investmentDate && user?.id;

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

      {/* Debug info in development */}
      {process.env.NODE_ENV === 'development' && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs">
          <p><strong>Debug Info:</strong></p>
          <p>User: {user?.id ? `✅ ${user.id}` : '❌ Not logged in'}</p>
          <p>Form valid: {isFormValid ? '✅ Valid' : '❌ Invalid'}</p>
          <p>Amount: {amount || 'Empty'} (Valid: {amount && parseFloat(amount) > 0 ? '✅' : '❌'})</p>
        </div>
      )}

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
            min="0.01"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              if (submitMessage?.type === 'error') setSubmitMessage(null);
            }}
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
            value={investmentDate}
            max={new Date().toISOString().split('T')[0]} // Prevent future dates
            onChange={(e) => {
              setInvestmentDate(e.target.value);
              if (submitMessage?.type === 'error') setSubmitMessage(null);
            }}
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
            value={investmentTool}
            onChange={(e) => {
              setInvestmentTool(e.target.value as typeof investmentTool);
              if (submitMessage?.type === 'error') setSubmitMessage(null);
            }}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
          >
            <option value="ETF">📊 ETF</option>
            <option value="Fondo">🏦 Fondo</option>
            <option value="Azioni">📈 Azioni</option>
            <option value="Obbligazioni">📋 Obbligazioni</option>
            <option value="Crypto">₿ Crypto</option>
            <option value="Altro">🔧 Altro</option>
          </select>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <FileText className="w-4 h-4 inline mr-1" />
            Note (opzionale)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            rows={3}
            placeholder="Aggiungi dettagli sul tuo investimento..."
            maxLength={500}
          />
          {notes.length > 400 && (
            <p className="text-xs text-slate-500 mt-1">
              {500 - notes.length} caratteri rimanenti
            </p>
          )}
        </div>

        {/* Receipt Photo */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <Camera className="w-4 h-4 inline mr-1" />
            Ricevuta (opzionale)
          </label>
          <input
            type="url"
            value={receiptPhoto}
            onChange={(e) => setReceiptPhoto(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            placeholder="https://esempio.com/ricevuta.jpg"
          />
          <p className="text-xs text-slate-500 mt-1">
            Inserisci l'URL di un'immagine della ricevuta
          </p>
        </div>

        {/* Submit Button */}
        <div className="pt-4">
          <ZenButton
            type="submit"
            disabled={isSubmitting || !isFormValid}
            className="w-full"
          >
            {isSubmitting ? 'Salvando...' : 'Registra Investimento'}
          </ZenButton>
          
          {!user && (
            <p className="text-sm text-red-600 text-center mt-2">
              Effettua il login per salvare i tuoi investimenti
            </p>
          )}
        </div>
      </form>
    </motion.div>
  );
};