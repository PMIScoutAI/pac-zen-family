import { createClient } from '@supabase/supabase-js'
import { useState } from 'react'

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL!,
  import.meta.env.VITE_SUPABASE_ANON_KEY!
)

export function SupabaseTest() {
  const [result, setResult] = useState<string>('');

  const testConnection = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('count')
        .limit(1);

      if (error) {
        setResult(`❌ Errore: ${error.message}`);
      } else {
        setResult('✅ Connessione Supabase OK!');
      }
    } catch (err) {
      setResult(`❌ Errore: ${err}`);
    }
  };

  return (
    <div style={{ padding: '20px', border: '1px solid #ccc', margin: '20px' }}>
      <button onClick={testConnection}>Test Supabase Connection</button>
      <p>{result}</p>
    </div>
  );
}
