import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, Filter, Trophy, Star, Target, Zap, Search, Eye, Heart, Home, Clock, TrendingUp } from 'lucide-react';
import { ZenQuote } from '../shared/ZenQuote';
import { useUserStore } from '../../stores/userStore';
import { useLocalAchievementStore } from '../../stores/localAchievementStore';
import { AchievementCard } from './AchievementCard';
import { AchievementNotification } from './AchievementNotification';

// AGGIORNATO: Type per includere nuove categorie family
type FilterType = 'all' | 'family_planning' | 'parenting_consistency' | 'goal_exploration' | 'family_investment' | 'milestone_celebration' | 'knowledge' | 'consistency' | 'exploration' | 'real_investment' | 'secret';

export const AchievementsPage: React.FC = () => {
  const { user } = useUserStore();
  const { 
    achievements,
    userStats,
    getCompletedAchievements,
    getCurrentLevel,
    getNextLevelProgress,
    notifications,
    dismissNotification
  } = useLocalAchievementStore();

  const [filter, setFilter] = useState<FilterType>('all');
  const [showCompleted, setShowCompleted] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Award className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <p className="text-slate-600">Effettua il login per vedere i tuoi traguardi</p>
        </div>
      </div>
    );
  }

  const completedAchievements = getCompletedAchievements();
  const currentLevel = getCurrentLevel();
  const nextLevelProgress = getNextLevelProgress();

  const filteredAchievements = achievements.filter(achievement => {
    // Filter by category
    if (filter !== 'all' && achievement.category !== filter) return false;
    
    // Filter by search term
    if (searchTerm && !achievement.name.toLowerCase().includes(searchTerm.toLowerCase()) && 
        !achievement.description.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    
    // Filter by completion status
    const isCompleted = !!achievement.completedAt;
    
    if (!showCompleted && isCompleted) return false;
    
    return true;
  });

  // AGGIORNATO: Icone family-themed + backward compatibility
  const categoryIcons = {
    // Nuove categorie family
    family_planning: Target,
    parenting_consistency: Clock,
    goal_exploration: Search,
    family_investment: TrendingUp,
    milestone_celebration: Trophy,
    
    // Categorie esistenti (backward compatibility)
    knowledge: Search,
    consistency: Zap,
    exploration: Target,
    real_investment: Trophy,
    secret: Star
  };

  // AGGIORNATO: Labels family-friendly + backward compatibility  
  const categoryLabels = {
    // Nuove categorie family
    family_planning: 'Pianificazione',
    parenting_consistency: 'Costanza',
    goal_exploration: 'Esplorazione',
    family_investment: 'Investimenti',
    milestone_celebration: 'Celebrazione',
    
    // Categorie esistenti
    knowledge: 'Conoscenza',
    consistency: 'Costanza',
    exploration: 'Esplorazione',
    real_investment: 'Investimenti Reali',
    secret: 'Speciali'
  };

  // NUOVO: Conta achievement per categoria (unificando vecchie + nuove)
  const getCategoryCount = (category: FilterType) => {
    if (category === 'all') return achievements.length;
    
    // Unifica categorie simili per il conteggio
    const unifiedCategories = {
      family_planning: ['family_planning', 'knowledge'],
      parenting_consistency: ['parenting_consistency', 'consistency'], 
      goal_exploration: ['goal_exploration', 'exploration'],
      family_investment: ['family_investment', 'real_investment'],
      milestone_celebration: ['milestone_celebration', 'secret']
    };
    
    const categoriesToCount = unifiedCategories[category as keyof typeof unifiedCategories] || [category];
    return achievements.filter(a => categoriesToCount.includes(a.category)).length;
  };

  // NUOVO: Prioritize nuove categorie family nei filtri
  const priorityCategories = [
    'family_planning',
    'parenting_consistency', 
    'goal_exploration',
    'family_investment',
    'milestone_celebration'
  ];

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

      {/* Header - AGGIORNATO con focus family */}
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
            <h1 className="text-3xl font-bold text-slate-800">Traguardi Famiglia</h1>
            <p className="text-slate-600">Il tuo percorso nella pianificazione familiare</p>
          </div>
        </div>
      </motion.div>

      {/* Stats Header */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Livello Attuale - AGGIORNATO con livelli temporali */}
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
              <p className="text-emerald-100 text-sm">Punti Famiglia</p>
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
              <p className="text-purple-100 text-sm">Serie Costanza</p>
              <p className="text-3xl font-bold">{userStats.currentStreakDays}</p>
            </div>
            <Zap className="w-8 h-8 text-purple-200" />
          </div>
        </motion.div>
      </div>

      {/* Filters - AGGIORNATO con nuove categorie */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          {/* Category Filters */}
          <div className="flex flex-wrap gap-2">
            {/* Pulsante "Tutti" */}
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
            
            {/* AGGIORNATO: Mostra prima le categorie family, poi le altre */}
            {priorityCategories.map((key) => {
              const IconComponent = categoryIcons[key as keyof typeof categoryIcons];
              const label = categoryLabels[key as keyof typeof categoryLabels];
              const count = getCategoryCount(key as FilterType);
              
              // Mostra solo se ci sono achievement in questa categoria
              if (count === 0) return null;
              
              return (
                <button
                  key={key}
                  onClick={() => setFilter(key as FilterType)}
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
          return (
            <motion.div
              key={achievement.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + index * 0.1 }}
            >
              <AchievementCard
                achievement={achievement}
                userLevel={currentLevel.level}
              />
            </motion.div>
          );
        })}
      </motion.div>

      {/* Empty State - AGGIORNATO con tono family-friendly */}
      {filteredAchievements.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16"
        >
          <Heart className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-800 mb-2">
            Nessun traguardo trovato
          </h3>
          <p className="text-slate-600">
            Continua a pianificare per la tua famiglia per sbloccare nuovi traguardi!
          </p>
        </motion.div>
      )}

      {/* NUOVO: Motivational Quote */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="text-center"
      >
        <ZenQuote />
      </motion.div>
    </div>
  );
};
