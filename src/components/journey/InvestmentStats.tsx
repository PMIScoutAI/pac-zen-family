import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Target, Calendar, Zap, Award, Clock } from 'lucide-react';
import { useLocalInvestmentStore } from '../../stores/localInvestmentStore';
import { useUserStore } from '../../stores/userStore';

export const InvestmentStats: React.FC = () => {
  const { user } = useUserStore();
  const { investments, getStats } = useLocalInvestmentStore();
  const stats = getStats();
  
  // Listen for new investments
  React.useEffect(() => {
    const handleInvestmentAdded = () => {
      // Stats will automatically update due to Zustand reactivity
    }

    window.addEventListener('investmentAdded', handleInvestmentAdded);
    return () => window.removeEventListener('investmentAdded', handleInvestmentAdded);
  }, []);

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
      value: formatCurrency(stats.thisYear),
      icon: TrendingUp,
      color: 'emerald',
      bgGradient: 'from-emerald-500 to-teal-600'
    },
    {
      title: 'Serie Consecutiva',
      value: `${Math.floor(stats.count / 12)} anni`, // Simplified
      icon: Zap,
      color: 'orange',
      bgGradient: 'from-orange-500 to-red-600'
    },
    {
      title: 'Media Mensile',
      value: formatCurrency(stats.average),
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
              {stats.thisMonth > 0 ? '1' : '0'} di 1 versamenti completati questo mese
            </p>
          </div>
          <Award className="w-8 h-8 text-emerald-500" />
        </div>
        
        <div className="w-full bg-slate-200 rounded-full h-3 mb-2">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${stats.thisMonth > 0 ? 100 : 0}%` }}
            transition={{ delay: 0.6, duration: 1 }}
            className="h-3 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full"
          />
        </div>
        
        <div className="flex justify-between text-sm text-slate-600">
          <span>0</span>
          <span className="font-medium text-emerald-600">
            {stats.thisMonth > 0 ? 100 : 0}%
          </span>
          <span>1</span>
        </div>
      </motion.div>

      {/* Local Storage Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-blue-50 border border-blue-200 rounded-lg p-4"
      >
        <h3 className="text-lg font-semibold text-slate-800 mb-2">💾 Archiviazione Locale</h3>
        <p className="text-sm text-slate-600 mb-2">
          I tuoi investimenti sono salvati localmente nel browser. Usa l'export CSV per fare backup.
        </p>
        <p className="text-xs text-slate-500">
          Totale investimenti salvati: <strong>{stats.count}</strong> • Valore totale: <strong>{formatCurrency(stats.total)}</strong>
        </p>
      </motion.div>
    </div>
  );
};