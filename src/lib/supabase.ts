import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

console.log('Supabase URL:', supabaseUrl ? 'Set' : 'Missing');
console.log('Supabase Anon Key:', supabaseAnonKey ? 'Set' : 'Missing');

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables:', {
    url: !!supabaseUrl,
    key: !!supabaseAnonKey
  });
  throw new Error('Missing Supabase environment variables. Check your .env file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  global: {
    headers: {
      'X-Client-Info': 'pac-zen-app',
    },
  },
});

// Database types
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          auth_user_id: string;
          username: string;
          email: string;
          avatar: string;
          level: 'novizio' | 'praticante' | 'equilibrato' | 'maestro';
          days_active: number;
          total_simulated: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          auth_user_id: string;
          username: string;
          email: string;
          avatar?: string;
          level?: 'novizio' | 'praticante' | 'equilibrato' | 'maestro';
          days_active?: number;
          total_simulated?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          auth_user_id?: string;
          username?: string;
          email?: string;
          avatar?: string;
          level?: 'novizio' | 'praticante' | 'equilibrato' | 'maestro';
          days_active?: number;
          total_simulated?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      simulations: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          monthly_amount: number;
          duration: number;
          expected_return: number;
          inflation_rate: number;
          initial_amount: number;
          strategy: 'conservativo' | 'moderato' | 'aggressivo' | 'custom';
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          monthly_amount: number;
          duration: number;
          expected_return: number;
          inflation_rate: number;
          initial_amount?: number;
          strategy?: 'conservativo' | 'moderato' | 'aggressivo' | 'custom';
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          monthly_amount?: number;
          duration?: number;
          expected_return?: number;
          inflation_rate?: number;
          initial_amount?: number;
          strategy?: 'conservativo' | 'moderato' | 'aggressivo' | 'custom';
          created_at?: string;
        };
      };
      real_investments: {
        Row: {
          id: string;
          user_id: string;
          simulation_id: string | null;
          amount: number;
          investment_date: string;
          investment_tool: 'ETF' | 'Fondo' | 'Azioni' | 'Obbligazioni' | 'Crypto' | 'Altro';
          notes: string | null;
          receipt_photo: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          simulation_id?: string | null;
          amount: number;
          investment_date: string;
          investment_tool: 'ETF' | 'Fondo' | 'Azioni' | 'Obbligazioni' | 'Crypto' | 'Altro';
          notes?: string | null;
          receipt_photo?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          simulation_id?: string | null;
          amount?: number;
          investment_date?: string;
          investment_tool?: 'ETF' | 'Fondo' | 'Azioni' | 'Obbligazioni' | 'Crypto' | 'Altro';
          notes?: string | null;
          receipt_photo?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      achievements: {
        Row: {
          id: string;
          code: string;
          name: string;
          description: string;
          category: 'knowledge' | 'consistency' | 'exploration' | 'real_investment' | 'secret';
          icon: string;
          points: number;
          badge_color: string;
          unlock_level: number;
          is_hidden: boolean;
          sort_order: number;
          is_active: boolean;
          progress_target: number;
          created_at: string;
        };
      };
      user_achievements: {
        Row: {
          id: string;
          user_id: string;
          achievement_id: string;
          progress_current: number;
          progress_target: number;
          completed_at: string | null;
          unlocked_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          achievement_id: string;
          progress_current?: number;
          progress_target: number;
          completed_at?: string | null;
          unlocked_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          achievement_id?: string;
          progress_current?: number;
          progress_target?: number;
          completed_at?: string | null;
          unlocked_at?: string;
          created_at?: string;
        };
      };
      user_stats: {
        Row: {
          user_id: string;
          total_zen_points: number;
          current_level: number;
          level_progress: number;
          current_streak_days: number;
          longest_streak_days: number;
          total_simulations: number;
          total_real_investments: number;
          last_activity_date: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          total_zen_points?: number;
          current_level?: number;
          level_progress?: number;
          current_streak_days?: number;
          longest_streak_days?: number;
          total_simulations?: number;
          total_real_investments?: number;
          last_activity_date?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          total_zen_points?: number;
          current_level?: number;
          level_progress?: number;
          current_streak_days?: number;
          longest_streak_days?: number;
          total_simulations?: number;
          total_real_investments?: number;
          last_activity_date?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}