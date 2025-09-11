import React, { useState } from 'react';

// Interfaccia per definire la struttura dei dati del form
interface InvestmentFormData {
  amount: string;
  investment_date: string;
  investment_tool: string;
  notes: string;
}

// Interfaccia per le props del componente, incluso l'ID dell'utente
interface InvestmentFormProps {
  userId: string; // L'ID dell'utente loggato, da passare come prop
  onInvestmentCreated: (data: any) => void; // Funzione di callback opzionale
}

const InvestmentForm: React.FC<InvestmentFormProps> = ({ userId, onInvestmentCreated }) => {
  // Stato per gestire i valori del form
  const [formData, setFormData] = useState<InvestmentFormData>({
    amount: '',
    investment_date: new Date().toISOString().split('T')[0], // Data odierna di default
    investment_tool: 'ETF', // Valore di default
    notes: '',
  });

  // Stati per gestire il caricamento e i messaggi di feedback
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Gestore per l'aggiornamento dei campi del form
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value,
    }));
  };

  // Gestore per l'invio del form
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setSuccess(null);

    // Validazione base
    if (!formData.amount || !formData.investment_date || !formData.investment_tool) {
        setError("Per favore, compila tutti i campi obbligatori.");
        setIsSubmitting(false);
        return;
    }

    try {
      // Chiamata all'API creata in precedenza
      const response = await fetch('/api/investments/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: userId,
          amount: formData.amount,
          investment_date: formData.investment_date,
          investment_tool: formData.investment_tool,
          notes: formData.notes,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        // Se la risposta non è 2xx, lancia un errore con il messaggio dell'API
        throw new Error(result.error || 'Si è verificato un errore.');
      }
      
      // Gestione del successo
      setSuccess('Investimento salvato con successo!');
      onInvestmentCreated(result.data); // Chiama la callback
      
      // Reset del form
      setFormData({
        amount: '',
        investment_date: new Date().toISOString().split('T')[0],
        investment_tool: 'ETF',
        notes: '',
      });

    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-8 bg-white rounded-xl shadow-md">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Aggiungi Investimento</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Campo Importo */}
        <div>
          <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">
            Importo (€)
          </label>
          <input
            type="number"
            id="amount"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Es. 1000"
            required
            step="0.01"
          />
        </div>

        {/* Campo Data */}
        <div>
          <label htmlFor="investment_date" className="block text-sm font-medium text-gray-700 mb-1">
            Data Investimento
          </label>
          <input
            type="date"
            id="investment_date"
            name="investment_date"
            value={formData.investment_date}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>

        {/* Campo Strumento */}
        <div>
           <label htmlFor="investment_tool" className="block text-sm font-medium text-gray-700 mb-1">
            Strumento Finanziario
          </label>
          <select 
            name="investment_tool" 
            id="investment_tool" 
            value={formData.investment_tool} 
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="ETF">ETF</option>
            <option value="Azione">Azione</option>
            <option value="Obbligazione">Obbligazione</option>
            <option value="Fondo Comune">Fondo Comune</option>
            <option value="Crypto">Crypto</option>
            <option value="Altro">Altro</option>
          </select>
        </div>

        {/* Campo Note */}
        <div>
          <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
            Note (opzionale)
          </label>
          <textarea
            id="notes"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Es. PAC mensile, acquisto singolo..."
          ></textarea>
        </div>

        {/* Pulsante di Invio */}
        <div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-300"
          >
            {isSubmitting ? 'Salvataggio...' : 'Salva Investimento'}
          </button>
        </div>
      </form>
      
      {/* Area Messaggi di Feedback */}
      <div className="mt-4 text-center">
        {error && <p className="text-red-600 bg-red-100 p-3 rounded-md">{error}</p>}
        {success && <p className="text-green-600 bg-green-100 p-3 rounded-md">{success}</p>}
      </div>
    </div>
  );
};

export default InvestmentForm;
