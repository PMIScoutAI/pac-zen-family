import { createClient } from '@supabase/supabase-js'

/**
 * Gestisce la creazione di una nuova simulazione PAC nel database Supabase.
 * Risponde solo a richieste POST.
 */
export default async function handler(req, res) {
  // 1. Accetta solo il metodo POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    // 2. Inizializza il client di Supabase con la chiave di servizio
    const supabase = createClient(
      process.env.VITE_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_KEY,
      { auth: { persistSession: false } }
    );

    // 3. Estrai e valida i dati dal corpo della richiesta
    const { 
      user_id, 
      name, 
      monthly_amount, 
      duration, 
      expected_return, 
      inflation_rate, 
      initial_amount, 
      strategy 
    } = req.body;

    if (!user_id || !name || !monthly_amount || !duration || !expected_return || !inflation_rate || !strategy) {
      return res.status(400).json({ 
        error: 'Campi obbligatori mancanti: user_id, name, monthly_amount, duration, expected_return, inflation_rate, strategy sono richiesti.' 
      });
    }

    // 4. Inserisci il nuovo record nella tabella 'simulations'
    const { data, error } = await supabase
      .from('simulations')
      .insert([{
        user_id,
        name,
        monthly_amount: parseFloat(monthly_amount),
        duration: parseInt(duration),
        expected_return: parseFloat(expected_return),
        inflation_rate: parseFloat(inflation_rate),
        initial_amount: parseFloat(initial_amount) || 0,
        strategy
      }])
      .select()
      .single();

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
