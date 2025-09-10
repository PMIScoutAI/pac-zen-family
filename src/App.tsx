import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';
import { ZenQuote } from './components/shared/ZenQuote';
import { useUserStore } from './stores/userStore';
import { supabase } from './lib/supabase';

// Components
import { Layout } from './components/shared/Layout';
import { AuthLayout } from './components/auth/AuthLayout';
import { LoginForm } from './components/auth/LoginForm';
import { RegisterForm } from './components/auth/RegisterForm';
import { WealthGarden } from './components/dashboard/WealthGarden';
import { PACSimulator } from './components/simulator/PACSimulator';
import { PACJourney } from './components/journey/PACJourney';
import { AchievementsPage } from './components/achievements/AchievementsPage';

// Test Supabase Component Inline
const TestSupabaseInline: React.FC = () => {
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const testConnection = async () => {
    setLoading(true);
    setResult('');
    
    try {
      // Check environment variables first
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
      
      if (!supabaseUrl || !supabaseKey) {
        setResult('❌ Errore: Variabili d\'ambiente mancanti');
        setLoading(false);
        return;
      }

      console.log('Testing Supabase connection...');
      console.log('URL:', supabaseUrl ? 'Set' : 'Missing');
      console.log('Key:', supabaseKey ? 'Set' : 'Missing');

      const supabaseClient = createClient(supabaseUrl, supabaseKey);

      // Simple test query
      const { data, error, count } = await supabaseClient
        .from('users')
        .select('*', { count: 'exact', head: true });

      if (error) {
        console.error('Supabase error:', error);
        setResult(`❌ Errore Supabase: ${error.message}`);
      } else {
        console.log('Supabase success:', { data, count });
        setResult(`✅ Connessione Supabase OK! Trovati ${count || 0} utenti.`);
      }
    } catch (err) {
      console.error('General error:', err);
      setResult(`❌ Errore generale: ${err instanceof Error ? err.message : 'Errore sconosciuto'}`);
    }
    
    setLoading(false);
  };

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-emerald-200 max-w-md mx-auto">
      <h3 className="text-lg font-semibold text-slate-800 mb-4 text-center">
        🔗 Test Connessione Supabase
      </h3>
      
      <div className="text-center">
        <button 
          onClick={testConnection}
          disabled={loading}
          className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
            loading 
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
              : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-md hover:shadow-lg'
          }`}
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Testing...
            </span>
          ) : (
            'Test Connessione'
          )}
        </button>
      </div>
      
      {result && (
        <div className={`mt-4 p-3 rounded-lg text-sm font-medium text-center ${
          result.includes('✅') 
            ? 'bg-green-50 text-green-700 border border-green-200' 
            : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {result}
        </div>
      )}
      
      <div className="mt-3 text-xs text-slate-500 text-center">
        Testa la connessione al database Supabase
      </div>
    </div>
  );
};

// Landing Page Component
const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 relative overflow-hidden">
      {/* Content Overlay */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center relative z-10">
          <h1 className="text-5xl font-bold text-slate-900 mb-6">
            Pac-Zen
          </h1>
          <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto">
            Il Simulatore PAC che Porta Serenità ai Tuoi Investimenti
          </p>
          <p className="text-lg text-slate-600 mb-12">
            Investi con calma. Cresci con costanza.
          </p>
          
          {/* Test Supabase Connection */}
          <div className="mb-12">
            <TestSupabaseInline />
          </div>
          
          <div className="space-x-4">
            <a
              href="/register"
              className="inline-block bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold py-3 px-8 rounded-lg shadow-lg transition duration-300"
            >
              Trova il Tuo Equilibrio Finanziario
            </a>
            <a
              href="/login"
              className="inline-block border-2 border-emerald-500 text-emerald-600 hover:bg-emerald-500 hover:text-white font-semibold py-3 px-8 rounded-lg transition duration-300"
            >
              Accedi
            </a>
          </div>
        </div>
        
        {/* Disclaimer Italiano */}
        <div className="mt-16 max-w-4xl mx-auto">
          {/* Citazione Ispiratrice */}
          <div className="mb-8">
            <ZenQuote variant="card" showRefresh={true} />
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-amber-200">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center">
                  <span className="text-amber-600 font-semibold text-sm">⚠️</span>
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-slate-800 mb-3">
                  Avvertenza Importante per gli Investitori
                </h3>
                <p className="text-sm text-slate-700 mb-4 font-medium">
                  PAC-Zen è uno strumento di simulazione educativa e non fornisce consulenza finanziaria personalizzata.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-600">
                  <div>
                    <p className="mb-2">
                      <strong className="text-slate-700">Natura del servizio:</strong> Le simulazioni sono basate su dati storici e non garantiscono risultati futuri
                    </p>
                    <p className="mb-2">
                      <strong className="text-slate-700">Rischi degli investimenti:</strong> Ogni investimento comporta il rischio di perdite. I rendimenti passati non sono indicativi di quelli futuri
                    </p>
                    <p className="mb-2">
                      <strong className="text-slate-700">Consultazione professionale:</strong> Prima di prendere decisioni d'investimento, consulta sempre un consulente finanziario qualificato
                    </p>
                  </div>
                  <div>
                    <p className="mb-2">
                      <strong className="text-slate-700">Natura educativa:</strong> Strumento di simulazione a scopo puramente educativo e informativo
                    </p>
                    <p className="mb-2">
                      <strong className="text-slate-700">Dati personali:</strong> I tuoi dati rimangono sul tuo dispositivo e non vengono condivisi con terzi
                    </p>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-slate-200">
                  <p className="text-xs text-slate-500 italic">
                    Utilizzando questo servizio, riconosci di aver letto e compreso questa avvertenza.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useUserStore();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <Layout>{children}</Layout>;
};

// Auth Route Component (redirect if already logged in)
const AuthRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useUserStore();
  
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{children}</>;
};

function App() {
  const { syncWithSupabase } = useUserStore();

  useEffect(() => {
    // Check for existing session on app load
    syncWithSupabase();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        await syncWithSupabase();
      } else if (event === 'SIGNED_OUT') {
        // Handle sign out
      }
    });

    return () => subscription.unsubscribe();
  }, [syncWithSupabase]);

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        
        {/* Auth Routes */}
        <Route 
          path="/login" 
          element={
            <AuthRoute>
              <AuthLayout 
                title="Bentornato nel Tuo Spazio Zen" 
                subtitle="Continua il tuo percorso di pianificazione finanziaria"
              >
                <LoginForm />
              </AuthLayout>
            </AuthRoute>
          } 
        />
        
        <Route 
          path="/register" 
          element={
            <AuthRoute>
              <AuthLayout 
                title="Inizia il Tuo Percorso di Equilibrio" 
                subtitle="Scopri come investire con serenità e crescere con costanza"
              >
                <RegisterForm />
              </AuthLayout>
            </AuthRoute>
          } 
        />

        {/* Protected Routes */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <WealthGarden />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/simulator" 
          element={
            <ProtectedRoute>
              <PACSimulator />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/journey" 
          element={
            <ProtectedRoute>
              <PACJourney />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/achievements" 
          element={
            <ProtectedRoute>
              <AchievementsPage />
            </ProtectedRoute>
          } 
        />

        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
