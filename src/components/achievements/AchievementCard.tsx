import React from 'react';
import { motion } from 'framer-motion';
import { Lock, CheckCircle, Clock } from 'lucide-react';
import { Achievement, UserAchievement } from '../../types/achievement.types';

interface AchievementCardProps {
  achievement: Achievement;
  userAchievement?: UserAchievement;
  userLevel: number;
}

export const AchievementCard: React.FC<AchievementCardProps> = ({
  achievement,
  userAchievement,
  userLevel
}) => {
  const isLocked = userLevel < achievement.unlockLevel && !userAchievement;
  const isCompleted = !!userAchievement?.completedAt;
  const isInProgress = userAchievement && !isCompleted;
  
  const progress = userAchievement ? userAchievement.progressCurrent : 0;
  const progressPercentage = Math.min((progress / achievement.progressTarget) * 100, 100);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'knowledge': return 'emerald';
      case 'consistency': return 'orange';
      case 'exploration': return 'blue';
      case 'real_investment': return 'purple';
      case 'secret': return 'gray';
      default: return 'slate';
    }
  };

  const getCategoryBg = (category: string) => {
    switch (category) {
      case 'knowledge': return 'from-emerald-500 to-green-600';
      case 'consistency': return 'from-orange-500 to-red-600';
      case 'exploration': return 'from-blue-500 to-indigo-600';
      case 'real_investment': return 'from-purple-500 to-pink-600';
      case 'secret': return 'from-gray-500 to-slate-600';
      default: return 'from-slate-500 to-gray-600';
    }
  };

  const color = getCategoryColor(achievement.category);
  const bgGradient = getCategoryBg(achievement.category);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: isLocked ? 1 : 1.02 }}
      className={`relative rounded-xl p-4 border-2 transition-all duration-300 ${
        isCompleted
          ? `border-${color}-500 bg-gradient-to-br ${bgGradient} text-white shadow-lg`
          : isInProgress
          ? `border-${color}-300 bg-white hover:border-${color}-400 shadow-md`
          : isLocked
          ? 'border-slate-200 bg-slate-50 opacity-60'
          : `border-slate-200 bg-white hover:border-${color}-200 shadow-sm`
      }`}
    >
      {/* Achievement Icon */}
      <div className="flex items-start justify-between mb-3">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl ${
          isCompleted
            ? 'bg-white/20'
            : isLocked
            ? 'bg-slate-200'
            : `bg-${color}-100`
        }`}>
          {isLocked ? (
            <Lock className="w-6 h-6 text-slate-400" />
          ) : (
            <span>{achievement.icon}</span>
          )}
        </div>
        
        {/* Status Icon */}
        <div className="flex items-center space-x-2">
          {isCompleted && (
            <CheckCircle className="w-5 h-5 text-white" />
          )}
          {isInProgress && (
            <Clock className={`w-5 h-5 text-${color}-500`} />
          )}
          
          {/* Points Badge */}
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${
            isCompleted
              ? 'bg-white/20 text-white'
              : `bg-${color}-100 text-${color}-700`
          }`}>
            +{achievement.points}
          </div>
        </div>
      </div>

      {/* Achievement Info */}
      <div className="mb-3">
        <h3 className={`font-semibold text-lg mb-1 ${
          isCompleted ? 'text-white' : isLocked ? 'text-slate-400' : 'text-slate-800'
        }`}>
          {isLocked ? '???' : achievement.name}
        </h3>
        <p className={`text-sm ${
          isCompleted ? 'text-white/90' : isLocked ? 'text-slate-400' : 'text-slate-600'
        }`}>
          {isLocked ? `Raggiungi il livello ${achievement.unlockLevel} per sbloccare` : achievement.description}
        </p>
      </div>

      {/* Progress Bar */}
      {!isLocked && achievement.progressTarget > 1 && (
        <div className="mb-2">
          <div className="flex justify-between text-xs mb-1">
            <span className={isCompleted ? 'text-white/90' : 'text-slate-600'}>
              Progresso
            </span>
            <span className={isCompleted ? 'text-white' : `text-${color}-600`}>
              {progress}/{achievement.progressTarget}
            </span>
          </div>
          <div className={`w-full h-2 rounded-full ${
            isCompleted ? 'bg-white/20' : 'bg-slate-200'
          }`}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 1, delay: 0.2 }}
              className={`h-2 rounded-full ${
                isCompleted ? 'bg-white' : `bg-${color}-500`
              }`}
            />
          </div>
        </div>
      )}

      {/* Completion Date */}
      {isCompleted && userAchievement?.completedAt && (
        <div className="text-xs text-white/80">
          Completato il {new Date(userAchievement.completedAt).toLocaleDateString('it-IT')}
        </div>
      )}

      {/* Secret Badge */}
      {achievement.isHidden && !isLocked && (
        <div className="absolute -top-2 -right-2">
          <div className="bg-yellow-500 text-white text-xs px-2 py-1 rounded-full font-medium shadow-lg">
            🎁 Segreto
          </div>
        </div>
      )}
    </motion.div>
  );
};