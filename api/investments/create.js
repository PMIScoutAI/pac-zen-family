import { createClient } from '@supabase/supabase-js'

/**
 * Gestisce la creazione di un nuovo investimento nel database Supabase.
 * Risponde solo a richieste POST.
 */
export default async function handler(req, res) {
  // 1. Accetta solo il metodo POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    // 2. Inizializza il client di Supabase con la chiave di servizio per operazioni privilegiate
    const supabase = createClient(
      process.env.VITE_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_KEY, // Usa la chiave di servizio per le operazioni lato server
      { auth: { persistSession: false } } // Non è necessario mantenere una sessione per la funzione serverless
    );

    // 3. Estrai e valida i dati dal corpo della richiesta
    const { user_id, amount, investment_date, investment_tool, notes, simulation_id } = req.body;

    if (!user_id || !amount || !investment_date || !investment_tool) {
      return res.status(400).json({ error: 'Campi obbligatori mancanti: user_id, amount, investment_date, investment_tool sono richiesti.' });
    }

    // 4. Inserisci il nuovo record nella tabella 'real_investments'
    const { data, error } = await supabase
      .from('real_investments')
      .insert([{
        user_id,
        amount: parseFloat(amount),
        investment_date,
        investment_tool,
        notes: notes || null,         // Imposta a null se non fornito
        simulation_id: simulation_id || null // Imposta a null se non fornito
      }])
      .select() // Restituisce i dati appena inseriti
      .single(); // Attende un singolo risultato

    // 5. Gestisci eventuali errori di Supabase
    if (error) {
      console.error('Supabase error:', error);
      throw error;
    }

    // 6. Invia una risposta di successo con i dati creati
    res.status(201).json({ success: true, data });

  } catch (error) {
    // 7. Gestisci errori generici del server
    console.error('Server Error:', error);
    res.status(500).json({ error: error.message });
  }
}
