import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Target, Calendar, Zap, Award, Clock } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useInvestmentStore } from '../../stores/investmentStore';
import { useUserStore } from '../../stores/userStore';

export const InvestmentStats: React.FC = () => {
  const { user } = useUserStore();
  const realInvestments = useInvestmentStore((state) => state.realInvestments);
  const syncInvestments = useInvestmentStore((state) => state.syncInvestments);
  const [stats, setStats] = React.useState<any>(null);
  const [insights, setInsights] = React.useState<any[]>([]);
  
  React.useEffect(() => {
    if (user) {
      console.log('🔍 STATS: Loading investments for user:', user.id);
      
      // Carica direttamente da Supabase e calcola le statistiche
      const loadStats = async () => {
        try {
          const { data, error } = await supabase
            .from('real_investments')
            .select('*')
            .eq('user_id', user.id)
            .order('investment_date', { ascending: false });
          
          if (error) {
            console.error('❌ STATS: Error loading investments:', error);
            return;
          }
          
          console.log('✅ STATS: Loaded investments from real_investments:', data);
          
          const investments = data || [];
          const totalInvestedAllTime = investments.reduce((sum: number, inv: any) => sum + Number(inv.amount), 0);
          const currentYear = new Date().getFullYear();
          const thisYearInvestments = investments.filter((inv: any) => 
            new Date(inv.investment_date).getFullYear() === currentYear
          );
          const totalInvestedThisYear = thisYearInvestments.reduce((sum: number, inv: any) => sum + Number(inv.amount), 0);
          
          setStats({
            totalInvestedThisYear,
            totalInvestedAllTime,
            averageMonthlyAmount: investments.length > 0 ? totalInvestedAllTime / investments.length : 0,
            currentStreak: 0, // Simplified for now
            lastInvestmentDate: investments[0]?.investment_date,
            investmentsThisMonth: 0, // Simplified for now
            targetThisMonth: 1
          });
          
          setInsights([]);
          
        } catch (error) {
          console.error('❌ STATS: Error in loadStats:', error);
        }
      };
      
      loadStats();
    }
  }, [user]);

  if (!stats) return null;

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
      value: formatCurrency(stats.totalInvestedThisYear),
      icon: TrendingUp,
      color: 'emerald',
      bgGradient: 'from-emerald-500 to-teal-600'
    },
    {
      title: 'Serie Consecutiva',
      value: `${stats.currentStreak} mesi`,
      icon: Zap,
      color: 'orange',
      bgGradient: 'from-orange-500 to-red-600'
    },
    {
      title: 'Media Mensile',
      value: formatCurrency(stats.averageMonthlyAmount),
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
              {stats.investmentsThisMonth} di {stats.targetThisMonth} versamenti completati
            </p>
          </div>
          <Award className="w-8 h-8 text-emerald-500" />
        </div>
        
        <div className="w-full bg-slate-200 rounded-full h-3 mb-2">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min((stats.investmentsThisMonth / stats.targetThisMonth) * 100, 100)}%` }}
            transition={{ delay: 0.6, duration: 1 }}
            className="h-3 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full"
          />
        </div>
        
        <div className="flex justify-between text-sm text-slate-600">
          <span>0</span>
          <span className="font-medium text-emerald-600">
            {Math.round((stats.investmentsThisMonth / stats.targetThisMonth) * 100)}%
          </span>
          <span>{stats.targetThisMonth}</span>
        </div>
      </motion.div>

      {/* Insights */}
      {insights.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="space-y-3"
        >
          <h3 className="text-lg font-semibold text-slate-800">💡 I Tuoi Insights</h3>
          {insights.map((insight, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 + index * 0.1 }}
              className={`p-4 rounded-lg border-l-4 ${
                insight.type === 'success' 
                  ? 'bg-emerald-50 border-emerald-500' 
                  : insight.type === 'warning'
                  ? 'bg-amber-50 border-amber-500'
                  : 'bg-blue-50 border-blue-500'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-slate-800">{insight.title}</h4>
                  <p className="text-sm text-slate-600">{insight.description}</p>
                </div>
                {insight.value && (
                  <div className="text-right">
                    <p className="font-bold text-slate-800">{insight.value}</p>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
};