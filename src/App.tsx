import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useUserStore } from './stores/userStore';

// Components
import { Layout } from './components/shared/Layout';
import { AuthLayout } from './components/auth/AuthLayout';
import { LoginForm } from './components/auth/LoginForm';
import { RegisterForm } from './components/auth/RegisterForm';
import { WealthGarden } from './components/dashboard/WealthGarden';
import { PACSimulator } from './components/simulator/PACSimulator';

// Landing Page Component
const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-slate-900 mb-6">
            Pac-Zen
          </h1>
          <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto">
            Il Simulatore PAC che Porta Serenità ai Tuoi Investimenti
          </p>
          <p className="text-lg text-slate-600 mb-12">
            Investi con calma. Cresci con costanza.
          </p>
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
          path="/achievements" 
          element={
            <ProtectedRoute>
              <div className="text-center py-16">
                <h1 className="text-3xl font-bold text-slate-800 mb-4">
                  Traguardi Zen 🏆
                </h1>
                <p className="text-slate-600">
                  Sezione in arrivo - I tuoi traguardi di investimento sereno
                </p>
              </div>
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