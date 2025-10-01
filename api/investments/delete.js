import { createClient } from '@supabase/supabase-js'

/**
 * Gestisce l'eliminazione di un investimento dal database Supabase.
 * Risponde solo a richieste DELETE.
 */
export default async function handler(req, res) {
  // 1. Accetta solo il metodo DELETE
  if (req.method !== 'DELETE') {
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
    const { id, user_id } = req.body;

    if (!id || !user_id) {
      return res.status(400).json({ 
        error: 'Campi obbligatori mancanti: id e user_id sono richiesti.' 
      });
    }

    // 4. Elimina il record dalla tabella 'real_investments'
    // IMPORTANTE: Filtrare per ENTRAMBI id e user_id per sicurezza
    const { data, error } = await supabase
      .from('real_investments')
      .delete()
      .eq('id', id)
      .eq('user_id', user_id)  // Sicurezza: l'utente può eliminare solo i propri investimenti
      .select()
      .single();

    // 5. Gestisci eventuali errori di Supabase
    if (error) {
      console.error('Supabase error:', error);
      
      // Se nessun record viene trovato, potrebbe essere un errore di permessi
      if (error.code === 'PGRST116') {
        return res.status(404).json({ 
          error: 'Investimento non trovato o non hai i permessi per eliminarlo.' 
        });
      }
      
      throw error;
    }

    // 6. Verifica che sia stato effettivamente eliminato un record
    if (!data) {
      return res.status(404).json({ 
        error: 'Investimento non trovato.' 
      });
    }

    // 7. Invia una risposta di successo
    res.status(200).json({ 
      success: true, 
      message: 'Investimento eliminato con successo',
      data 
    });

  } catch (error) {
    // 8. Gestisci errori generici del server
    console.error('Server Error:', error);
    res.status(500).json({ 
      error: error.message || 'Errore durante l\'eliminazione dell\'investimento' 
    });
  }
}
