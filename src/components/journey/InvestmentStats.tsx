import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Target, Calendar, Zap, Award, Clock } from 'lucide-react';
import { useUserStore } from '../../stores/userStore';

// Tipi per i dati investimenti
interface RealInvestment {
  id: string;
  amount: number;
  investment_date: string;
  investment_tool: string;
  notes?: string;
  created_at: string;
}

interface InvestmentStats {
  total: number;
  count: number;
  average: number;
  thisYear: number;
  thisMonth: number;
}

export const InvestmentStats: React.FC = () => {
  const { user } = useUserStore();
  const [investments, setInvestments] = useState<RealInvestment[]>([]);
  const [loading, setLoading] = useState(true);

  // Carica investimenti da API
  const loadInvestments = useCallback(async () => {
    if (!user) {
      setInvestments([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`/api/investments/get?user_id=${user.id}`);
      const result = await response.json();
      
      if (response.ok && result.success) {
        setInvestments(result.data.investments || []);
      } else {
        console.error('Errore nel caricamento investimenti:', result.error);
        setInvestments([]);
      }
    } catch (error) {
      console.error('Errore nel caricamento investimenti:', error);
      setInvestments([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Carica investimenti all'inizio
  useEffect(() => {
    loadInvestments();
  }, [loadInvestments]);

  // Ascolta eventi di nuovi investimenti
  useEffect(() => {
    const handleInvestmentAdded = () => {
      loadInvestments();
    };

    window.addEventListener('investmentAdded', handleInvestmentAdded);
    return () => window.removeEventListener('investmentAdded', handleInvestmentAdded);
  }, [loadInvestments]);
  
// Ascolta eventi di investimenti eliminati
  useEffect(() => {
    const handleInvestmentDeleted = () => {
      loadInvestments();
    };

    window.addEventListener('investmentDeleted', handleInvestmentDeleted);
    return () => window.removeEventListener('investmentDeleted', handleInvestmentDeleted);
  }, [loadInvestments]);
  // Calcola statistiche dai dati
  const getStats = (): InvestmentStats => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    const total = investments.reduce((sum, inv) => sum + inv.amount, 0);
    const count = investments.length;
    const average = count > 0 ? total / count : 0;

    const thisYear = investments
      .filter(inv => new Date(inv.investment_date).getFullYear() === currentYear)
      .reduce((sum, inv) => sum + inv.amount, 0);

    const thisMonth = investments
      .filter(inv => {
        const date = new Date(inv.investment_date);
        return date.getFullYear() === currentYear && date.getMonth() === currentMonth;
      })
      .reduce((sum, inv) => sum + inv.amount, 0);

    return { total, count, average, thisYear, thisMonth };
  };

  const stats = getStats();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('it-IT', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getDaysUntilNextMonth = () => {
    const now = new Date();
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const diffTime = nextMonth.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const statsCards = [
    {
      title: 'Investito Quest\'Anno',
      value: loading ? '...' : formatCurrency(stats.thisYear),
      icon: TrendingUp,
      color: 'emerald',
      bgGradient: 'from-emerald-500 to-teal-600'
    },
    {
      title: 'Serie Consecutiva',
      value: loading ? '...' : `${Math.floor(stats.count / 12)} anni`,
      icon: Zap,
      color: 'orange',
      bgGradient: 'from-orange-500 to-red-600'
    },
    {
      title: 'Media Mensile',
      value: loading ? '...' : formatCurrency(stats.average),
      icon: Target,
      color: 'blue',
      bgGradient: 'from-blue-500 to-indigo-600'
    },
    {
      title: 'Prossimo Versamento',
      value: `${getDaysUntilNextMonth()} giorni`,
      icon: Clock,
      color: 'purple',
      bgGradient: 'from-purple-500 to-pink-600'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsCards.map((stat, index) => {
          const IconComponent = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`bg-gradient-to-br ${stat.bgGradient} rounded-xl p-4 text-white`}
            >
              <div className="flex items-center justify-between mb-2">
                <IconComponent className="w-6 h-6" />
                <div className="text-right">
                  <p className="text-2xl font-bold">{stat.value}</p>
                </div>
              </div>
              <p className="text-sm opacity-90">{stat.title}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Progress Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-800">Progresso Mensile</h3>
            <p className="text-sm text-slate-600">
              {loading ? 'Caricamento...' : `${stats.thisMonth > 0 ? '1' : '0'} di 1 versamenti completati questo mese`}
            </p>
          </div>
          <Award className="w-8 h-8 text-emerald-500" />
        </div>
        
        <div className="w-full bg-slate-200 rounded-full h-3 mb-2">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: loading ? '0%' : `${stats.thisMonth > 0 ? 100 : 0}%` }}
            transition={{ delay: 0.6, duration: 1 }}
            className="h-3 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full"
          />
        </div>
        
        <div className="flex justify-between text-sm text-slate-600">
          <span>0</span>
          <span className="font-medium text-emerald-600">
            {loading ? '...' : `${stats.thisMonth > 0 ? 100 : 0}%`}
          </span>
          <span>1</span>
        </div>
      </motion.div>

      {/* Database Storage Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-emerald-50 border border-emerald-200 rounded-lg p-4"
      >
        <h3 className="text-lg font-semibold text-slate-800 mb-2">
          🗄️ Archiviazione Cloud
        </h3>
        <p className="text-sm text-slate-600 mb-2">
          I tuoi investimenti sono salvati in modo sicuro nel database cloud. 
          Accessibili da qualsiasi dispositivo.
        </p>
        <p className="text-xs text-slate-500">
          {loading ? (
            'Caricamento dati...'
          ) : (
            <>
              Totale investimenti salvati: <strong>{stats.count}</strong> • 
              Valore totale: <strong>{formatCurrency(stats.total)}</strong>
            </>
          )}
        </p>
      </motion.div>
    </div>
  );
};
