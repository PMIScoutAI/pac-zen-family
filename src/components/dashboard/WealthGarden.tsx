import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Target, Calendar, Scaling as Seedling } from 'lucide-react';
import { useUserStore } from '../../stores/userStore';
import { useSimulationStore } from '../../stores/simulationStore';
import { useLocalAchievementStore } from '../../stores/localAchievementStore';
import { useLocalInvestmentStore } from '../../stores/localInvestmentStore';
import { ZenButton } from '../shared/ZenButton';
import { Link } from 'react-router-dom';

export const WealthGarden: React.FC = () => {
  const { user } = useUserStore();
  const { simulations, syncSimulations } = useSimulationStore();
  const { userStats, getCurrentLevel, getNextLevelProgress, updateUserStats } = useLocalAchievementStore();
  const { getStats } = useLocalInvestmentStore();
  
  React.useEffect(() => {
    if (user) {
      syncSimulations(user.id);
    }
  }, [user, syncSimulations]);

  // Sync simulation count with achievements when simulations change
  React.useEffect(() => {
    if (user && simulations.length > 0) {
      const userSimulationsCount = simulations.filter(sim => sim.userId === user.id).length;
      if (userSimulationsCount !== userStats.totalSimulations) {
        updateUserStats({
          totalSimulations: userSimulationsCount
        });
      }
    }
  }, [simulations, user, userStats.totalSimulations, updateUserStats]);

  const userSimulations = user ? (simulations || []).filter(sim => sim.userId === user.id) : [];
  const investmentStats = getStats();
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
            Benvenuto nel tuo Giardino degli Investimenti, {user.username}
          </h1>
          <p className="text-emerald-100 mb-6">
            Dove la pazienza fa crescere la ricchezza con serenità
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold">{formatCurrency(investmentStats.total)}</div>
              <div className="text-emerald-200">Investito Realmente</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">{userStats.totalSimulations}</div>
              <div className="text-emerald-200">Simulazioni Create</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">{userStats.totalZenPoints}</div>
              <div className="text-emerald-200">Punti Zen</div>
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
            <h2 className="text-xl font-semibold text-slate-800">Livello di Consapevolezza</h2>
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-emerald-500"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm">Simulazioni Attive</p>
              <p className="text-2xl font-bold text-slate-800">{userStats.totalSimulations}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-emerald-500" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-teal-500"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm">Patrimonio Virtuale</p>
              <p className="text-2xl font-bold text-slate-800">{formatCurrency(investmentStats.total)}</p>
            </div>
            <Target className="w-8 h-8 text-teal-500" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-cyan-500"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm">Tempo Investimento</p>
              <p className="text-2xl font-bold text-slate-800">
                {userSimulations.length > 0 ? Math.max(...userSimulations.map(s => s.duration)) : 0} anni
              </p>
            </div>
            <Calendar className="w-8 h-8 text-cyan-500" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-blue-500"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm">Strategia Preferita</p>
              <p className="text-lg font-semibold text-slate-800 capitalize">
                {userSimulations.length > 0 ? userSimulations[0]?.strategy || 'Nessuna' : 'Nessuna'}
              </p>
            </div>
            <Seedling className="w-8 h-8 text-blue-500" />
          </div>
        </motion.div>
      </div>

      {/* Call to Action */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-gradient-to-r from-slate-50 to-emerald-50 rounded-xl p-8 border border-emerald-200"
      >
        <div className="text-center">
          <h3 className="text-2xl font-bold text-slate-800 mb-4">
            Pronto per il Prossimo Passo?
          </h3>
          <p className="text-slate-600 mb-6 max-w-2xl mx-auto">
            Esplora nuovi scenari di investimento e scopri come far crescere il tuo patrimonio
            con la saggezza del tempo e la potenza dell'interesse composto.
          </p>
          <div className="flex justify-center space-x-4">
            <Link to="/simulator">
              <ZenButton variant="primary" size="lg">
                Inizia una Nuova Simulazione
              </ZenButton>
            </Link>
            <Link to="/journey">
              <ZenButton variant="zen" size="lg">
                Traccia i Tuoi Investimenti
              </ZenButton>
            </Link>
            <Link to="/achievements">
              <ZenButton variant="outline" size="lg">
                Visualizza Traguardi
              </ZenButton>
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
};