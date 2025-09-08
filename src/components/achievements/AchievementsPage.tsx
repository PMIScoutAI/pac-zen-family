import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, Filter, Trophy, Star, Target, Zap, Search, Eye } from 'lucide-react';
import { useUserStore } from '../../stores/userStore';
import { useAchievementStore } from '../../stores/achievementStore';
import { AchievementCard } from './AchievementCard';
import { AchievementNotification } from './AchievementNotification';
import { achievements } from '../../data/achievements';

export const AchievementsPage: React.FC = () => {
  const { user } = useUserStore();
  const { 
    userStats, 
    getUserAchievements, 
    getCompletedAchievements,
    getUserLevel,
    getNextLevelProgress,
    notifications,
    dismissNotification,
    initializeUserStats
  } = useAchievementStore();

  const [filter, setFilter] = useState<'all' | 'knowledge' | 'consistency' | 'exploration' | 'real_investment' | 'secret'>('all');
  const [showCompleted, setShowCompleted] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (user) {
      initializeUserStats(user.id);
    }
  }, [user, initializeUserStats]);

  if (!user || !userStats) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Award className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <p className="text-slate-600">Caricamento traguardi...</p>
        </div>
      </div>
    );
  }

  const userAchievements = getUserAchievements(user.id);
  const completedAchievements = getCompletedAchievements(user.id);
  const currentLevel = getUserLevel(user.id);
  const nextLevelProgress = getNextLevelProgress(user.id);

  const filteredAchievements = achievements.filter(achievement => {
    // Filter by category
    if (filter !== 'all' && achievement.category !== filter) return false;
    
    // Filter by search term
    if (searchTerm && !achievement.name.toLowerCase().includes(searchTerm.toLowerCase()) && 
        !achievement.description.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    
    // Filter by completion status
    const userAchievement = userAchievements.find(ua => ua.achievementId === achievement.id);
    const isCompleted = !!userAchievement?.completedAt;
    
    if (!showCompleted && isCompleted) return false;
    
    return true;
  });

  const categoryIcons = {
    knowledge: Search,
    consistency: Zap,
    exploration: Target,
    real_investment: Trophy,
    secret: Star
  };

  const categoryLabels = {
    knowledge: 'Conoscenza',
    consistency: 'Costanza',
    exploration: 'Esplorazione',
    real_investment: 'Investimenti Reali',
    secret: 'Segreti'
  };

  return (
    <div className="space-y-8">
      {/* Notifications */}
      <AnimatePresence>
        {notifications.map(notification => (
          <AchievementNotification
            key={notification.id}
            notification={notification}
            onDismiss={dismissNotification}
          />
        ))}
      </AnimatePresence>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="flex items-center justify-center mb-4">
          <div className={`w-16 h-16 bg-gradient-to-r ${currentLevel.color} rounded-full flex items-center justify-center mr-4 text-2xl`}>
            {currentLevel.icon}
          </div>
          <div className="text-left">
            <h1 className="text-3xl font-bold text-slate-800">Traguardi Zen</h1>
            <p className="text-slate-600">Il tuo percorso di crescita finanziaria</p>
          </div>
        </div>
      </motion.div>

      {/* Stats Header */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`bg-gradient-to-br ${currentLevel.color} rounded-xl p-6 text-white`}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-white/80 text-sm">Livello Attuale</p>
              <p className="text-2xl font-bold">{currentLevel.name}</p>
            </div>
            <div className="text-3xl">{currentLevel.icon}</div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progresso</span>
              <span>{nextLevelProgress.percentage}%</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${nextLevelProgress.percentage}%` }}
                transition={{ delay: 0.5, duration: 1 }}
                className="h-2 bg-white rounded-full"
              />
            </div>
            <p className="text-xs text-white/80">
              {nextLevelProgress.current}/{nextLevelProgress.target} punti
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl p-6 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-emerald-100 text-sm">Punti Zen Totali</p>
              <p className="text-3xl font-bold">{userStats.totalZenPoints}</p>
            </div>
            <Award className="w-8 h-8 text-emerald-200" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl p-6 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Traguardi Completati</p>
              <p className="text-3xl font-bold">{completedAchievements.length}</p>
            </div>
            <Trophy className="w-8 h-8 text-blue-200" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl p-6 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Serie Attuale</p>
              <p className="text-3xl font-bold">{userStats.currentStreakDays}</p>
            </div>
            <Zap className="w-8 h-8 text-purple-200" />
          </div>
        </motion.div>
      </div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          {/* Category Filters */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === 'all'
                  ? 'bg-emerald-500 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Filter className="w-4 h-4 inline mr-2" />
              Tutti ({achievements.length})
            </button>
            
            {Object.entries(categoryLabels).map(([key, label]) => {
              const IconComponent = categoryIcons[key as keyof typeof categoryIcons];
              const count = achievements.filter(a => a.category === key).length;
              
              return (
                <button
                  key={key}
                  onClick={() => setFilter(key as any)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filter === key
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <IconComponent className="w-4 h-4 inline mr-2" />
                  {label} ({count})
                </button>
              );
            })}
          </div>

          {/* Search and Toggle */}
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Cerca traguardi..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>
            
            <button
              onClick={() => setShowCompleted(!showCompleted)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                showCompleted
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              <Eye className="w-4 h-4" />
              <span>Completati</span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Achievements Grid */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {filteredAchievements.map((achievement, index) => {
          const userAchievement = userAchievements.find(ua => ua.achievementId === achievement.id);
          
          return (
            <motion.div
              key={achievement.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + index * 0.1 }}
            >
              <AchievementCard
                achievement={achievement}
                userAchievement={userAchievement}
                userLevel={currentLevel.level}
              />
            </motion.div>
          );
        })}
      </motion.div>

      {/* Empty State */}
      {filteredAchievements.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16"
        >
          <Award className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-800 mb-2">
            Nessun traguardo trovato
          </h3>
          <p className="text-slate-600">
            Prova a modificare i filtri o continua a usare l'app per sbloccare nuovi traguardi!
          </p>
        </motion.div>
      )}

      {/* Zen Quote */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-6 border border-emerald-200 text-center"
      >
        <p className="text-slate-700 italic text-lg">
          "Ogni traguardo raggiunto è un passo verso la maestria finanziaria. Celebra i piccoli successi, costruiscono grandi risultati."
        </p>
        <p className="text-slate-500 text-sm mt-2">- Filosofia Pac-Zen</p>
      </motion.div>
    </div>
  );
};