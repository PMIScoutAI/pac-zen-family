import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { ZenQuote } from './components/shared/ZenQuote';
import { useUserStore } from './stores/userStore';
import { supabase } from './lib/supabase';
import { PacZenChatbot } from './components/chat/PacZenChatbot';

// Components
import { Layout } from './components/shared/Layout';
import { AuthLayout } from './components/auth/AuthLayout';
import { LoginForm } from './components/auth/LoginForm';
import { RegisterForm } from './components/auth/RegisterForm';
import { WealthGarden } from './components/dashboard/WealthGarden';
import { PACSimulator } from './components/simulator/PACSimulator';
import { PACJourney } from './components/journey/PACJourney';
import { AchievementsPage } from './components/achievements/AchievementsPage';

// Landing Page Component
const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 relative overflow-hidden">
      {/* Hero Section con gradiente migliorato */}
      <div className="relative">
        {/* Background pattern */}
        <div className="absolute inset-0 bg-grid-slate-100/[0.03] bg-[size:20px_20px]"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative">
          <div className="text-center relative z-10">
            <div className="flex items-center justify-center mb-4">
              <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17,8C8,10 5.9,16.17 3.82,21.34L5.71,22L6.66,19.7C7.14,19.87 7.64,20 8,20C19,20 22,3 22,3C21,5 14,5.25 9,6.25C4,7.25 2,11.5 2,13.5C2,15.5 3.75,17.25 3.75,17.25C7,8 17,8 17,8Z"/>
                </svg>
              </div>
              <h1 className="text-5xl md:text-6xl font-bold text-slate-900 tracking-tight">
                Pac-Zen
              </h1>
            </div>
            <p className="text-xl md:text-2xl text-slate-600 mb-4 max-w-2xl mx-auto font-medium">
              Il Simulatore PAC che Porta Serenità ai Tuoi Investimenti
            </p>
            <p className="text-lg text-slate-500 mb-8 max-w-xl mx-auto">
              Investi con calma. Cresci con costanza.
            </p>
            
            {/* CTA Buttons con design moderno */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
              <a
                href="/register"
                className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 hover:from-emerald-700 hover:to-teal-700"
              >
                <span className="relative">Inizia il Tuo Percorso Zen</span>
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </a>
              
              <a
                href="/login"
                className="inline-flex items-center px-8 py-4 text-lg font-semibold text-emerald-700 bg-white/80 backdrop-blur-sm border border-emerald-200 rounded-xl hover:bg-white hover:border-emerald-300 transition-all duration-300 shadow-sm hover:shadow-md"
              >
                Accedi al tuo account
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Sezione Chat - Design moderno come Velaro */}
      <div className="relative bg-white/60 backdrop-blur-sm py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Citazione Ispiratrice */}
          <div className="mb-12 text-center">
            <ZenQuote variant="card" showRefresh={true} />
          </div>
          
          {/* Container principale chat */}
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {/* Colonna sinistra - Informazioni */}
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6">
                  Scopri se i PAC sono <span className="text-emerald-600">giusti per te</span>
                </h2>
                <p className="text-xl text-slate-600 mb-8 leading-relaxed">
                  Il nostro assistente AI ti aiuterà a capire se i Piani di Accumulo Capitale possono aiutarti a raggiungere i tuoi obiettivi finanziari.
                </p>
              </div>

              {/* Features */}
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">💰</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">Valutazione Personalizzata</h3>
                    <p className="text-slate-600">Analisi basata sulla tua situazione finanziaria specifica</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">📊</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">Simulazioni Realistiche</h3>
                    <p className="text-slate-600">Proiezioni basate su dati storici e scenari reali</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-cyan-100 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">🧘</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">Approccio Zen</h3>
                    <p className="text-slate-600">Strategie di investimento senza stress e ansia</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Colonna destra - Chatbot */}
            <div className="relative">
              <div className="sticky top-8">
                <PacZenChatbot />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Disclaimer Section */}
      <div className="bg-slate-50 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-amber-200">
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
                  <span className="text-amber-600 font-semibold">⚠️</span>
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-slate-800 mb-4">
                  Avvertenza Importante per gli Investitori
                </h3>
                <p className="text-sm text-slate-700 mb-6 font-medium">
                  PAC-Zen è uno strumento di simulazione educativa e non fornisce consulenza finanziaria personalizzata.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-600">
                  <div className="space-y-4">
                    <p>
                      <strong className="text-slate-700">Natura del servizio:</strong> Le simulazioni sono basate su dati storici e non garantiscono risultati futuri
                    </p>
                    <p>
                      <strong className="text-slate-700">Rischi degli investimenti:</strong> Ogni investimento comporta il rischio di perdite. I rendimenti passati non sono indicativi di quelli futuri
                    </p>
                    <p>
                      <strong className="text-slate-700">Consultazione professionale:</strong> Prima di prendere decisioni d'investimento, consulta sempre un consulente finanziario qualificato
                    </p>
                  </div>
                  <div className="space-y-4">
                    <p>
                      <strong className="text-slate-700">Natura educativa:</strong> Strumento di simulazione a scopo puramente educativo e informativo
                    </p>
                    <p>
                      <strong className="text-slate-700">Dati personali:</strong> I tuoi dati rimangono sul tuo dispositivo e non vengono condivisi con terzi
                    </p>
                    <p>
                      <strong className="text-slate-700">Utilizzo responsabile:</strong> Utilizza le informazioni come punto di partenza per le tue ricerche
                    </p>
                  </div>
                </div>
                
                <div className="mt-6 pt-4 border-t border-slate-200">
                  <p className="text-xs text-slate-500 italic">
                    Utilizzando questo servizio, riconosci di aver letto e compreso questa avvertenza e accetti di utilizzare il servizio a tuo rischio e pericolo.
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
