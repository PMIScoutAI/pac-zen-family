import React from 'react';
import { motion } from 'framer-motion';
import { Leaf, User, Settings, LogOut } from 'lucide-react';
import { ZenQuote } from './ZenQuote';
import { useUserStore } from '../../stores/userStore';
import { Link, useNavigate } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useUserStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();  // Aspetta che il logout completi
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
      // Forza la navigazione anche in caso di errore
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Navigation Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-emerald-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/dashboard" className="flex items-center space-x-2">
              <motion.div
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                <Leaf className="w-8 h-8 text-emerald-600" />
              </motion.div>
              <span className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Pac-Zen
              </span>
            </Link>
            
            <nav className="hidden md:flex space-x-8">
              <Link 
                to="/dashboard" 
                className="text-slate-600 hover:text-emerald-600 transition-colors duration-200"
              >
                Giardino
              </Link>
              <Link 
                to="/simulator" 
                className="text-slate-600 hover:text-emerald-600 transition-colors duration-200"
              >
                Simulatore
              </Link>
              <Link 
                to="/journey" 
                className="text-slate-600 hover:text-emerald-600 transition-colors duration-200"
              >
                Traccia Investimenti
              </Link>
              <Link 
                to="/portfolio-lab" 
                className="text-slate-600 hover:text-emerald-600 transition-colors duration-200"
              >
                PortfolioLab
              </Link>
              <Link 
                to="/achievements" 
                className="text-slate-600 hover:text-emerald-600 transition-colors duration-200"
              >
                Traguardi
              </Link>
            </nav>

            {user && (
              <div className="flex items-center space-x-4">
                <div className="hidden sm:flex items-center space-x-2">
                  <span className="text-sm text-slate-600">Ciao, {user.username}</span>
                  <div className="w-8 h-8 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                    {user.username.charAt(0).toUpperCase()}
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-slate-400 hover:text-slate-600 transition-colors duration-200"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {children}
        </motion.div>
      </main>

      {/* Simple Footer */}
      <footer className="bg-white/60 backdrop-blur-sm border-t border-emerald-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center">
            <p className="text-sm text-slate-500">
              Pac-Zen - Investi con calma, cresci con costanza
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
