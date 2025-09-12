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
  const [showChatbot, setShowChatbot] = useState(false);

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
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            {/* Nuovo pulsante per chatbot */}
            <button
              onClick={() => setShowChatbot(true)}
              className="inline-flex items-center space-x-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold py-4 px-8 rounded-lg shadow-lg transition duration-300 transform hover:scale-105"
            >
              <MessageCircle className="w-5 h-5" />
              <span>🤖 Scopri se i PAC sono per te</span>
            </button>
            
            <a
              href="/register"
              className="inline-block border-2 border-emerald-500 text-emerald-600 hover:bg-emerald-500 hover:text-white font-semibold py-4 px-8 rounded-lg transition duration-300"
            >
              Inizia Subito
            </a>
            
            <a
              href="/login"
              className="inline-block text-emerald-600 hover:text-emerald-700 font-semibold py-4 px-8 rounded-lg transition duration-300 underline"
            >
              Hai già un account?
            </a>
          </div>
        </div>
        
        {/* Sezione benefici */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-emerald-200 text-center">
            <div className="text-4xl mb-4">💰</div>
            <h3 className="text-xl font-semibold text-slate-800 mb-3">Accumulo Graduale</h3>
            <p className="text-slate-600">Investi piccole somme regolarmente senza stress</p>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-emerald-200 text-center">
            <div className="text-4xl mb-4">📈</div>
            <h3 className="text-xl font-semibold text-slate-800 mb-3">Crescita nel Tempo</h3>
            <p className="text-slate-600">Sfrutta la potenza dell'interesse composto</p>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-emerald-200 text-center">
            <div className="text-4xl mb-4">🧘</div>
            <h3 className="text-xl font-semibold text-slate-800 mb-3">Strategia Zen</h3>
            <p className="text-slate-600">Investi con serenità, senza ansia da mercato</p>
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

      {/* Modal Chatbot */}
      {showChatbot && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          onClick={() => setShowChatbot(false)}
        >
          <div 
            className="max-w-2xl w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <PacZenChatbot 
              onClose={() => setShowChatbot(false)}
              className="shadow-2xl"
            />
          </div>
        </div>
      )}

      {/* Floating Chat Button */}
      {!showChatbot && (
        <button
          onClick={() => setShowChatbot(true)}
          className="fixed bottom-6 right-6 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white p-4 rounded-full shadow-lg transition-all duration-200 transform hover:scale-110 z-40 group"
        >
          <MessageCircle className="w-6 h-6" />
          
          {/* Tooltip */}
          <div className="absolute right-16 top-1/2 transform -translate-y-1/2 bg-slate-800 text-white px-3 py-2 rounded-lg text-sm opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            Hai domande sui PAC? Chiedimi! 💡
          </div>
          
          {/* Notification dot */}
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full animate-pulse"></div>
        </button>
      )}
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
