import { createClient } from '@supabase/supabase-js'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const supabase = createClient(
      process.env.VITE_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_KEY,
      { auth: { persistSession: false } }
    );

    const { user_id } = req.query;

    if (!user_id) {
      return res.status(400).json({ 
        error: 'user_id è richiesto come query parameter' 
      });
    }

    const { data, error } = await supabase
      .from('real_investments')
      .select('*')
      .eq('user_id', user_id)
      .order('investment_date', { ascending: false });

    if (error) {
      console.error('Supabase error:', error);
      throw error;
    }

    const stats = {
      total: data.reduce((sum, inv) => sum + parseFloat(inv.amount), 0),
      count: data.length,
      averageAmount: data.length > 0 ? data.reduce((sum, inv) => sum + parseFloat(inv.amount), 0) / data.length : 0,
      lastInvestmentDate: data.length > 0 ? data[0].investment_date : null,
      investmentsByTool: data.reduce((acc, inv) => {
        acc[inv.investment_tool] = (acc[inv.investment_tool] || 0) + 1;
        return acc;
      }, {}),
      monthlyBreakdown: []
    };

    res.status(200).json({ 
      success: true, 
      data: {
        investments: data,
        stats: stats
      }
    });

  } catch (error) {
    console.error('Server Error:', error);
    res.status(500).json({ error: error.message });
  }
}
