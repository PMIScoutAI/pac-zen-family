import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, Target, Calendar, Scaling as Seedling, X, GraduationCap, Home, Plane } from 'lucide-react';
import { useUserStore } from '../../stores/userStore';
import { useSimulationStore } from '../../stores/simulationStore';
import { useLocalAchievementStore } from '../../stores/localAchievementStore';
import { useLocalInvestmentStore } from '../../stores/localInvestmentStore';
import { ZenButton } from '../shared/ZenButton';
import { Link } from 'react-router-dom';

// Tipi per i dati investimenti reali
interface RealInvestment {
  id: string;
  amount: number;
  investment_date: string;
  investment_tool: string;
  notes?: string;
  created_at: string;
}

interface RealInvestmentStats {
  total: number;
  count: number;
  average: number;
  thisYear: number;
  thisMonth: number;
}

// Import del form investimenti
const InvestmentForm: React.FC<{ userId: string; onInvestmentCreated: (data: any) => void }> = ({ userId, onInvestmentCreated }) => {
  const [formData, setFormData] = useState({
    amount: '',
    investment_date: new Date().toISOString().split('T')[0],
    investment_tool: 'ETF',
    notes: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setSuccess(null);

    if (!formData.amount || !formData.investment_date || !formData.investment_tool) {
      setError("Per favore, compila tutti i campi obbligatori.");
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch('/api/investments/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: userId,
          amount: formData.amount,
          investment_date: formData.investment_date,
          investment_tool: formData.investment_tool,
          notes: formData.notes,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Si è verificato un errore.');
      }
      
      setSuccess('Investimento salvato con successo!');
      onInvestmentCreated(result.data);
      
      setFormData({
        amount: '',
        investment_date: new Date().toISOString().split('T')[0],
        investment_tool: 'ETF',
        notes: '',
      });

    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">
            Importo (€)
          </label>
          <input
            type="number"
            id="amount"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            placeholder="Es. 1000"
            required
            step="0.01"
          />
        </div>

        <div>
          <label htmlFor="investment_date" className="block text-sm font-medium text-gray-700 mb-1">
            Data Investimento
          </label>
          <input
            type="date"
            id="investment_date"
            name="investment_date"
            value={formData.investment_date}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            required
          />
        </div>

        <div>
          <label htmlFor="investment_tool" className="block text-sm font-medium text-gray-700 mb-1">
            Strumento Finanziario
          </label>
          <select 
            name="investment_tool" 
            id="investment_tool" 
            value={formData.investment_tool} 
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          >
            <option value="ETF">ETF</option>
            <option value="Azioni">Azioni</option>
            <option value="Obbligazioni">Obbligazioni</option>
            <option value="Fondo">Fondo</option>
            <option value="Crypto">Crypto</option>
            <option value="Altro">Altro</option>
          </select>
        </div>

        <div>
          <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
            Note (opzionale)
          </label>
          <textarea
            id="notes"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            placeholder="Es. PAC mensile, acquisto singolo..."
          ></textarea>
        </div>

        <div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-emerald-600 text-white font-bold py-3 px-4 rounded-md hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-300"
          >
            {isSubmitting ? 'Salvataggio...' : 'Salva Investimento'}
          </button>
        </div>
      </form>
      
      <div className="mt-4 text-center">
        {error && <p className="text-red-600 bg-red-100 p-3 rounded-md">{error}</p>}
        {success && <p className="text-green-600 bg-green-100 p-3 rounded-md">{success}</p>}
      </div>
    </div>
  );
};

export const WealthGarden: React.FC = () => {
  const { user } = useUserStore();
  const { userStats, getCurrentLevel, getNextLevelProgress, updateUserStats, getCompletedAchievements } = useLocalAchievementStore();
  const { getStats } = useLocalInvestmentStore();
  
  // Stati per gestire investimenti reali e modale
  const [realInvestments, setRealInvestments] = useState<RealInvestment[]>([]);
  const [realInvestmentsLoading, setRealInvestmentsLoading] = useState(true);
  const [showInvestmentModal, setShowInvestmentModal] = useState(false);

  // Carica investimenti reali da API
  const loadRealInvestments = useCallback(async () => {
    if (!user) {
      setRealInvestments([]);
      setRealInvestmentsLoading(false);
      return;
    }

    try {
      setRealInvestmentsLoading(true);
      const response = await fetch(`/api/investments/get?user_id=${user.id}`);
      const result = await response.json();
      
      if (response.ok && result.success) {
        setRealInvestments(result.data.investments || []);
      } else {
        console.error('Errore nel caricamento investimenti:', result.error);
        setRealInvestments([]);
      }
    } catch (error) {
      console.error('Errore nel caricamento investimenti:', error);
      setRealInvestments([]);
    } finally {
      setRealInvestmentsLoading(false);
    }
  }, [user]);

  // Carica investimenti all'inizio
  useEffect(() => {
    loadRealInvestments();
  }, [loadRealInvestments]);

  // Ascolta eventi di nuovi investimenti
  useEffect(() => {
    const handleInvestmentAdded = () => {
      loadRealInvestments();
    };

    window.addEventListener('investmentAdded', handleInvestmentAdded);
    return () => window.removeEventListener('investmentAdded', handleInvestmentAdded);
  }, [loadRealInvestments]);

  // Calcola statistiche investimenti reali
  const getRealInvestmentStats = (): RealInvestmentStats => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    const total = realInvestments.reduce((sum, inv) => sum + inv.amount, 0);
    const count = realInvestments.length;
    const average = count > 0 ? total / count : 0;

    const thisYear = realInvestments
      .filter(inv => new Date(inv.investment_date).getFullYear() === currentYear)
      .reduce((sum, inv) => sum + inv.amount, 0);

    const thisMonth = realInvestments
      .filter(inv => {
        const date = new Date(inv.investment_date);
        return date.getFullYear() === currentYear && date.getMonth() === currentMonth;
      })
      .reduce((sum, inv) => sum + inv.amount, 0);

    return { total, count, average, thisYear, thisMonth };
  };
  
  const investmentStats = getStats(); // Stats locali (simulazioni)
  const realStats = getRealInvestmentStats(); // Stats reali (da API)
  const currentLevel = getCurrentLevel();
  const nextLevelProgress = getNextLevelProgress();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('it-IT', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handleInvestmentCreated = (data: any) => {
    console.log('Nuovo investimento creato:', data);
    // Qui potresti aggiornare lo store locale o ricaricare i dati
    // Per ora chiudiamo la modale
    setShowInvestmentModal(false);
  };

  if (!user) return null;

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-emerald-500 via-teal-600 to-cyan-700 rounded-2xl p-8 text-white overflow-hidden relative"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent"></div>
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">
            Il Tuo Piano Famiglia, {user.username}
          </h1>
          <p className="text-emerald-100 mb-6">
            Stai costruendo il futuro dei tuoi figli - ogni versamento è un passo verso i loro sogni
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold">
                {realInvestmentsLoading ? '...' : formatCurrency(realStats.total)}
              </div>
              <div className="text-emerald-200">Obiettivi Familiari</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">
                {realInvestmentsLoading ? '...' : formatCurrency(realStats.thisYear)}
              </div>
              <div className="text-emerald-200">Investito Quest'Anno</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">{userStats.totalZenPoints}</div>
              <div className="text-emerald-200">Punti Serenità</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Level Progress */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-800">Livello di Pianificazione Familiare</h2>
            <p className="text-slate-600">{currentLevel.name}</p>
          </div>
          <div className={`w-16 h-16 bg-gradient-to-r ${currentLevel.color} rounded-full flex items-center justify-center text-2xl`}>
            {currentLevel.icon}
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-slate-600">
            <span>Progresso verso il prossimo livello</span>
            <span>{nextLevelProgress.percentage}%</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${nextLevelProgress.percentage}%` }}
              transition={{ delay: 0.5, duration: 1 }}
              className={`h-2 bg-gradient-to-r ${currentLevel.color} rounded-full`}
            ></motion.div>
          </div>
          <div className="text-xs text-slate-500">
            {nextLevelProgress.current}/{nextLevelProgress.target} punti
          </div>
        </div>
      </motion.div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-teal-500"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm">Obiettivi Familiari</p>
              <p className="text-2xl font-bold text-slate-800">
                {realInvestmentsLoading ? '...' : formatCurrency(realStats.total)}
              </p>
              <p className="text-xs text-slate-500">Investimenti per i figli</p>
            </div>
            <Target className="w-8 h-8 text-teal-500" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-cyan-500"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm">Costanza nel Piano</p>
              <p className="text-2xl font-bold text-slate-800">
                {Math.max(1, Math.floor((userStats.totalSimulations + realStats.count + userStats.exportsGenerated) / 3))} mesi
              </p>
              <p className="text-xs text-slate-500">Attività costante</p>
            </div>
            <Calendar className="w-8 h-8 text-cyan-500" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-blue-500"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm">Passi Concreti</p>
              <p className="text-2xl font-bold text-slate-800">
                {userStats.totalSimulations + realStats.count + userStats.exportsGenerated + getCompletedAchievements().length}
              </p>
              <p className="text-xs text-slate-500">Azioni per la famiglia</p>
            </div>
            <Seedling className="w-8 h-8 text-blue-500" />
          </div>
        </motion.div>
      </div>

{/* Obiettivi Familiari Preview */}
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: 0.6 }}
  className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100"
>
  <div className="flex justify-between items-center mb-6">
    <h3 className="text-xl font-semibold text-slate-800">Obiettivi per i Tuoi Figli</h3>
    <Link to="/simulator">
      <ZenButton variant="zen" size="sm">
        Calcola Piani
      </ZenButton>
    </Link>
  </div>
  
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
    {/* Università */}
    <Link to="/simulator?goal=university" className="block transform hover:scale-105 transition-transform duration-200">
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200 hover:border-blue-300 cursor-pointer h-full">
        <div className="flex items-center mb-3">
          <GraduationCap className="w-6 h-6 text-blue-600 mr-2" />
          <h4 className="font-semibold text-slate-800">Università</h4>
        </div>
        <p className="text-sm text-slate-600 mb-2">Garantisci ai tuoi figli l'istruzione che meritano</p>
        <p className="text-xs text-slate-500 mb-2">Da €30.000 (Italia) a €80.000 (Estero)</p>
        <div className="flex items-center text-xs text-blue-600 font-medium">
          <span>Simula piano →</span>
        </div>
      </div>
    </Link>

    {/* Prima Casa */}
    <Link to="/simulator?goal=house" className="block transform hover:scale-105 transition-transform duration-200">
      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-4 border border-green-200 hover:border-green-300 cursor-pointer h-full">
        <div className="flex items-center mb-3">
          <Home className="w-6 h-6 text-green-600 mr-2" />
          <h4 className="font-semibold text-slate-800">Prima Casa</h4>
        </div>
        <p className="text-sm text-slate-600 mb-2">Un anticipo per la loro indipendenza</p>
        <p className="text-xs text-slate-500 mb-2">Da €50.000 a €150.000</p>
        <div className="flex items-center text-xs text-green-600 font-medium">
          <span>Simula piano →</span>
        </div>
      </div>
    </Link>

    {/* Esperienze */}
    <Link to="/simulator?goal=experiences" className="block transform hover:scale-105 transition-transform duration-200">
      <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-lg p-4 border border-orange-200 hover:border-orange-300 cursor-pointer h-full">
        <div className="flex items-center mb-3">
          <Plane className="w-6 h-6 text-orange-600 mr-2" />
          <h4 className="font-semibold text-slate-800">Esperienze</h4>
        </div>
        <p className="text-sm text-slate-600 mb-2">Viaggi studio, Erasmus, master</p>
        <p className="text-xs text-slate-500 mb-2">Da €10.000 a €25.000</p>
        <div className="flex items-center text-xs text-orange-600 font-medium">
          <span>Simula piano →</span>
        </div>
      </div>
    </Link>
  </div>

  <div className="mt-6 text-center">
    <p className="text-sm text-slate-600 mb-3">
      Ogni obiettivo ha i suoi tempi e importi. Scopri quanto versare ogni mese.
    </p>
    <Link to="/simulator">
      <ZenButton variant="outline" size="md">
        Vai al Simulatore Completo
      </ZenButton>
    </Link>
  </div>
</motion.div>

      {/* Call to Action */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-gradient-to-r from-slate-50 to-emerald-50 rounded-xl p-8 border border-emerald-200"
      >
        <div className="text-center">
          <h3 className="text-2xl font-bold text-slate-800 mb-4">
            Pianifica il Futuro dei Tuoi Figli
          </h3>
          <p className="text-slate-600 mb-6 max-w-2xl mx-auto">
            Università, casa, viaggi studio: scopri come garantire le loro opportunità con serenità.
            Ogni piccolo versamento oggi diventa una grande opportunità domani.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/simulator">
              <ZenButton variant="primary" size="lg">
                Simula Obiettivi per i Tuoi Figli
              </ZenButton>
            </Link>
            <ZenButton 
              variant="zen" 
              size="lg"
              onClick={() => setShowInvestmentModal(true)}
            >
              Pianifica il Loro Futuro
            </ZenButton>
            <Link to="/achievements">
              <ZenButton variant="outline" size="lg">
                Visualizza Progressi Famiglia
              </ZenButton>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Modal per form investimenti */}
      <AnimatePresence>
        {showInvestmentModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={() => setShowInvestmentModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Registra Investimento per la Famiglia</h2>
                <button
                  onClick={() => setShowInvestmentModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <InvestmentForm 
                userId={user.id} 
                onInvestmentCreated={handleInvestmentCreated}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
