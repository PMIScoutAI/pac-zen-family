import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { ZenQuote } from './components/shared/ZenQuote';
import { useUserStore } from './stores/userStore';
import { supabase } from './lib/supabase';
import { PacZenChatbot } from './components/chat/PacZenChatbot';
import CookieBanner from './components/CookieBanner';

// Components
import { Layout } from './components/shared/Layout';
import { AuthLayout } from './components/auth/AuthLayout';
import { LoginForm } from './components/auth/LoginForm';
import { RegisterForm } from './components/auth/RegisterForm';
import { WealthGarden } from './components/dashboard/WealthGarden';
import { PACSimulator } from './components/simulator/PACSimulator';
import { PACJourney } from './components/journey/PACJourney';
import { AchievementsPage } from './components/achievements/AchievementsPage';
import { PortfolioLab } from './components/PortfolioLab'; // 👈 AGGIUNTO

// Landing Page Component
const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 relative overflow-hidden">
      {/* Hero Section con gradiente migliorato */}
      <div className="relative">
        {/* Background pattern */}
        <div className="absolute inset-0 bg-grid-slate-100/[0.03] bg-[size:20px_20px]"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
          <div className="text-center relative z-10">
            <div className="flex items-center justify-center mb-4">
              <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17,8C8,10 5.9,16.17 3.82,21.34L5.71,22L6.66,19.7C7.14,19.87 7.64,20 8,20C19,20 22,3 22,3C21,5 14,5.25 9,6.25C4,7.25 2,11.5 2,13.5C2,15.5 3.75,17.25 3.75,17.25C7,8 17,8 17,8Z"/>
                </svg>
              </div>
              <h1 className="text-5xl md:text-6xl font-bold text-slate-900 tracking-tight">
                Pac-Zen Family
              </h1>
            </div>
            <p className="text-xl md:text-2xl text-slate-600 mb-4 max-w-2xl mx-auto font-medium">
              Il piano sereno per il futuro dei tuoi figli
            </p>
            <p className="text-lg text-slate-500 mb-8 max-w-xl mx-auto">
              Investi per dare un futuro a chi ami.
            </p>
            <p className="text-base text-slate-400 mb-8 max-w-lg mx-auto">
              Dalla prima nascita all'università: costruisci il loro domani con serenità
            </p>
            
            {/* CTA Buttons con design moderno */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
              <a
                href="/register"
                className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 hover:from-emerald-700 hover:to-teal-700"
              >
                <span className="relative">Inizia il Piano per i Tuoi Figli</span>
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </a>
              
              <a
                href="/login"
                className="inline-flex items-center px-8 py-4 text-lg font-semibold text-emerald-700 bg-white/80 backdrop-blur-sm border border-emerald-200 rounded-xl hover:bg-white hover:border-emerald-300 transition-all duration-300 shadow-sm hover:shadow-md"
              >
                Accedi al tuo piano famiglia
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Social Proof Section */}
<div className="relative bg-white py-12">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div className="text-center mb-8">
      <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
        Famiglie che già pianificano con serenità
      </h2>
      <p className="text-lg text-slate-600 max-w-2xl mx-auto">
        Genitori come te stanno già costruendo il futuro dei loro figli. Ecco cosa dicono.
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {/* Testimonial 1 */}
      <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-8 border border-emerald-100 shadow-lg">
        <div className="flex items-center mb-6">
          <img 
            src="https://images.unsplash.com/photo-1541089404510-5c9a779841fc?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&h=150&q=80"
            alt="Marco e Elena"
            className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-md mr-4"
          />
          <div>
            <h4 className="font-semibold text-slate-800 text-lg">Marco & Elena</h4>
            <p className="text-slate-600 text-sm">Genitori di Luca (8 anni) e Sofia (5 anni)</p>
            <div className="flex text-yellow-400 mt-2">
              ⭐⭐⭐⭐⭐
            </div>
          </div>
        </div>
        <blockquote className="text-slate-700 italic mb-4">
          "Finalmente un piano che ci fa dormire tranquilli. Sapere che stiamo mettendo da parte per l'università dei nostri figli ci dà una serenità incredibile. Il simulatore ci ha aperto gli occhi su quanto costa davvero il futuro."
        </blockquote>
        <p className="text-sm text-slate-500 font-medium">
          📍 Milano
        </p>
      </div>

      {/* Testimonial 2 */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-100 shadow-lg">
        <div className="flex items-center mb-6">
          <img 
            src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&h=150&q=80"
            alt="Andrea"
            className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-md mr-4"
          />
          <div>
            <h4 className="font-semibold text-slate-800 text-lg">Andrea</h4>
            <p className="text-slate-600 text-sm">Papà single di Matteo (12 anni)</p>
            <div className="flex text-yellow-400 mt-2">
              ⭐⭐⭐⭐⭐
            </div>
          </div>
        </div>
        <blockquote className="text-slate-700 italic mb-4">
          "Come genitore single, ogni euro conta. PAC-Zen mi ha aiutato a capire che anche con 150€ al mese posso garantire a mio figlio una buona università. L'approccio zen mi ha tolto l'ansia degli investimenti."
        </blockquote>
        <p className="text-sm text-slate-500 font-medium">
          📍 Torino
        </p>
      </div>

      {/* Testimonial 3 */}
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8 border border-purple-100 shadow-lg">
        <div className="flex items-center mb-6">
          <img 
            src="https://images.unsplash.com/photo-1475503572774-15a45e5d60b9?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&h=150&q=80"
            alt="Francesca e Roberto"
            className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-md mr-4"
          />
          <div>
            <h4 className="font-semibold text-slate-800 text-lg">Francesca & Roberto</h4>
            <p className="text-slate-600 text-sm">Genitori di Alice (3 anni) e in attesa</p>
            <div className="flex text-yellow-400 mt-2">
              ⭐⭐⭐⭐⭐
            </div>
          </div>
        </div>
        <blockquote className="text-slate-700 italic mb-4">
          "Abbiamo iniziato con i Pac quando Alice aveva 2 anni. Ora che è in arrivo il secondo figlio, sappiamo già come organizzarci. È bellissimo vedere crescere il loro futuro mese dopo mese."
        </blockquote>
        <p className="text-sm text-slate-500 font-medium">
          📍 Roma
        </p>
      </div>
    </div>
  </div>
</div>

      {/* Video Demo Section */}
      <div className="relative bg-gradient-to-br from-slate-50 to-emerald-50 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Guarda PAC-Zen Family in azione
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Scopri in 20 secondi come pianificare serenamente il futuro dei tuoi figli
            </p>
          </div>

          <div className="relative max-w-4xl mx-auto">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-white p-2">
              <video
                className="w-full h-auto rounded-xl"
                autoPlay
                muted
                loop
                playsInline
                controls
                style={{ aspectRatio: '16/9' }}
              >
                <source 
                  src="https://antoniozennaro.it/wp-content/uploads/2025/09/video-output-92406EE8-DCC7-4329-AA7E-9D230F6BFBC0.mp4" 
                  type="video/mp4" 
                />
                <p className="text-slate-600 text-center py-8">
                  Il tuo browser non supporta il video. 
                  <a 
                    href="https://antoniozennaro.it/wp-content/uploads/2025/09/video-output-92406EE8-DCC7-4329-AA7E-9D230F6BFBC0.mp4" 
                    className="text-emerald-600 hover:text-emerald-700 underline ml-1"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Clicca qui per guardarlo
                  </a>
                </p>
              </video>
            </div>
            
            {/* Decorative elements */}
            <div className="absolute -top-4 -left-4 w-24 h-24 bg-emerald-200 rounded-full opacity-20 blur-xl"></div>
            <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-teal-200 rounded-full opacity-20 blur-xl"></div>
          </div>

          <div className="text-center mt-8">
            <a
              href="/register"
              className="inline-flex items-center px-6 py-3 text-base font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              Inizia anche tu il Piano Famiglia
            </a>
          </div>
        </div>
      </div>

      {/* Sezione Chat - Design moderno aggiornato */}
      <div className="relative bg-white/60 backdrop-blur-sm py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Citazione Ispiratrice */}
          <div className="mb-8 text-center">
            <ZenQuote variant="card" showRefresh={true} />
          </div>
          
          {/* Container principale chat */}
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {/* Colonna sinistra - Informazioni */}
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6">
                  Il futuro dei tuoi figli <span className="text-emerald-600">inizia con una domanda</span>
                </h2>
                <p className="text-xl text-slate-600 mb-8 leading-relaxed">
                  L'assistente AI ti aiuterà a capire come fare per garantire università, casa e sicurezza economica ai tuoi figli.
                </p>
              </div>

              {/* Features */}
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">💰</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">Quanto costa davvero il futuro?</h3>
                    <p className="text-slate-600">Calcola università, casa, viaggi studio per i tuoi figli</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">📊</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">Piani realistici per ogni famiglia</h3>
                    <p className="text-slate-600">Simulazioni basate sull'età dei tuoi figli e i tuoi obiettivi</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-cyan-100 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">🧘</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">Investi con serenità, non con ansia</h3>
                    <p className="text-slate-600">Pianifica il futuro senza stress, un piccolo passo alla volta</p>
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

      {/* Tech Stack Section */}
      <div className="relative bg-gradient-to-r from-slate-100 to-emerald-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-sm font-medium text-slate-600 mb-6">
              Sviluppato con tecnologie di sicurezza enterprise
            </p>
            <div className="flex items-center justify-center space-x-8 md:space-x-12">
              {/* Supabase Logo */}
              <div className="flex items-center space-x-3 bg-white/80 backdrop-blur-sm rounded-xl px-6 py-3 shadow-sm border border-slate-200/50">
                <svg className="w-8 h-8" viewBox="0 0 109 113" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M63.7076 110.284C60.8481 113.885 55.0502 111.912 54.9813 107.314L53.9738 40.0627L99.1935 40.0627C107.384 40.0627 111.952 49.5228 106.859 55.9374L63.7076 110.284Z" fill="url(#paint0_linear)"/>
                  <path d="M63.7076 110.284C60.8481 113.885 55.0502 111.912 54.9813 107.314L53.9738 40.0627L99.1935 40.0627C107.384 40.0627 111.952 49.5228 106.859 55.9374L63.7076 110.284Z" fill="url(#paint1_linear)" fillOpacity="0.2"/>
                  <path d="M45.317 2.07103C48.1765 -1.53037 53.9745 0.442937 54.0434 5.041L54.4849 72.2922H9.83113C1.64038 72.2922 -2.92775 62.8321 2.1655 56.4175L45.317 2.07103Z" fill="#3ECF8E"/>
                  <defs>
                    <linearGradient id="paint0_linear" x1="53.9738" y1="54.974" x2="94.1635" y2="71.8295" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#249361"/>
                      <stop offset="1" stopColor="#3ECF8E"/>
                    </linearGradient>
                    <linearGradient id="paint1_linear" x1="36.1558" y1="30.578" x2="54.4844" y2="65.0806" gradientUnits="userSpaceOnUse">
                      <stop/>
                      <stop offset="1" stopOpacity="0"/>
                    </linearGradient>
                  </defs>
                </svg>
                <div className="text-left">
                  <p className="text-xs font-semibold text-slate-800">Supabase</p>
                  <p className="text-xs text-slate-600">Database Sicuro</p>
                </div>
              </div>

              {/* Vercel Logo */}
              <div className="flex items-center space-x-3 bg-white/80 backdrop-blur-sm rounded-xl px-6 py-3 shadow-sm border border-slate-200/50">
                <svg className="w-8 h-8" viewBox="0 0 116 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" clipRule="evenodd" d="M57.5 0L115 100H0L57.5 0Z" fill="currentColor"/>
                </svg>
                <div className="text-left">
                  <p className="text-xs font-semibold text-slate-800">Vercel</p>
                  <p className="text-xs text-slate-600">Hosting Veloce</p>
                </div>
              </div>
            </div>
            
            {/* Trust Badges */}
            <div className="flex items-center justify-center space-x-6 mt-6 text-xs text-slate-500">
              <div className="flex items-center space-x-1">
                <span className="text-green-600">🔒</span>
                <span>Crittografia SSL</span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="text-blue-600">🛡️</span>
                <span>GDPR Compliant</span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="text-purple-600">🚀</span>
                <span>99.9% Uptime</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Disclaimer Section */}
      <div className="bg-slate-50 py-12">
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
                  Importante per i Genitori che Pianificano
                </h3>
                <p className="text-sm text-slate-700 mb-6 font-medium">
                  PAC-Zen Family è uno strumento di simulazione educativa dedicato alle famiglie che vogliono pianificare il futuro dei propri figli.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-600">
                  <div className="space-y-4">
                    <p>
                      <strong className="text-slate-700">Strumento educativo familiare:</strong> Le simulazioni ti aiutano a capire quanto mettere da parte per i tuoi figli
                    </p>
                    <p>
                      <strong className="text-slate-700">Rischi degli investimenti:</strong> Ogni investimento comporta il rischio di perdite. I rendimenti passati non sono indicativi di quelli futuri
                    </p>
                    <p>
                      <strong className="text-slate-700">Ogni famiglia è unica:</strong> Consulta sempre un consulente per decisioni importanti sui tuoi risparmi
                    </p>
                  </div>
                  <div className="space-y-4">
                    <p>
                      <strong className="text-slate-700">Crescita graduale:</strong> I PAC sono uno strumento, non l'unica soluzione per il futuro dei tuoi figli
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
                title="Bentornato nel Tuo Piano Famiglia" 
                subtitle="Continua a costruire il futuro dei tuoi figli"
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
                title="Inizia il Piano per i Tuoi Figli" 
                subtitle="Scopri come garantire università, casa e sicurezza ai tuoi figli"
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

        <Route 
          path="/portfolio-lab" 
          element={
            <ProtectedRoute>
              <PortfolioLab />
            </ProtectedRoute>
          } 
        />

        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      
      <CookieBanner />
    </Router>
  );
}

export default App;
