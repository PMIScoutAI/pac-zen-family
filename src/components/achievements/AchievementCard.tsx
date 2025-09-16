import React from 'react';
import { motion } from 'framer-motion';
import { Lock, CheckCircle, Clock } from 'lucide-react';
import { LocalAchievement } from '../../stores/localAchievementStore';

interface AchievementCardProps {
  achievement: LocalAchievement;
  userLevel: number;
}

export const AchievementCard: React.FC<AchievementCardProps> = ({
  achievement,
  userLevel
}) => {
  const isLocked = userLevel < achievement.unlockLevel && !achievement.completedAt;
  const isCompleted = !!achievement.completedAt;
  const isInProgress = achievement.progressCurrent > 0 && !isCompleted;
  
  const progress = achievement.progressCurrent;
  const progressPercentage = Math.min((progress / achievement.progressTarget) * 100, 100);

  // AGGIORNATO: Supporto per nuove categorie family + backward compatibility
  const getCategoryColor = (category: string) => {
    switch (category) {
      // Nuove categorie family-themed
      case 'family_planning': return 'emerald';
      case 'parenting_consistency': return 'blue';
      case 'goal_exploration': return 'amber';
      case 'family_investment': return 'purple';
      case 'milestone_celebration': return 'pink';
      
      // Categorie esistenti (backward compatibility)
      case 'knowledge': return 'emerald';
      case 'consistency': return 'blue';
      case 'exploration': return 'amber';
      case 'real_investment': return 'purple';
      case 'secret': return 'pink';
      
      default: return 'slate';
    }
  };

  // AGGIORNATO: Gradienti family-friendly
  const getCategoryBg = (category: string) => {
    switch (category) {
      // Nuove categorie family-themed con colori warm
      case 'family_planning': return 'from-emerald-500 to-teal-600';
      case 'parenting_consistency': return 'from-blue-500 to-indigo-600';
      case 'goal_exploration': return 'from-amber-500 to-orange-600';
      case 'family_investment': return 'from-purple-500 to-violet-600';
      case 'milestone_celebration': return 'from-pink-500 to-rose-600';
      
      // Categorie esistenti
      case 'knowledge': return 'from-emerald-500 to-teal-600';
      case 'consistency': return 'from-blue-500 to-indigo-600';
      case 'exploration': return 'from-amber-500 to-orange-600';
      case 'real_investment': return 'from-purple-500 to-violet-600';
      case 'secret': return 'from-pink-500 to-rose-600';
      
      default: return 'from-slate-500 to-gray-600';
    }
  };

  // NUOVO: Messaggi di sblocco più family-friendly
  const getUnlockMessage = (category: string, unlockLevel: number) => {
    const baseMessage = `Raggiungi il livello ${unlockLevel} per sbloccare`;
    
    // Messaggi contestualizzati per le categorie family
    switch (category) {
      case 'family_planning':
        return `Continua a pianificare per sbloccare (Livello ${unlockLevel})`;
      case 'parenting_consistency':
        return `Mantieni la costanza per sbloccare (Livello ${unlockLevel})`;
      case 'goal_exploration':
        return `Esplora di più per sbloccare (Livello ${unlockLevel})`;
      case 'family_investment':
        return `Affina le tue strategie per sbloccare (Livello ${unlockLevel})`;
      case 'milestone_celebration':
        return `Traguardo speciale - Livello ${unlockLevel} richiesto`;
      default:
        return baseMessage;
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
          {isLocked 
            ? getUnlockMessage(achievement.category, achievement.unlockLevel)
            : achievement.description
          }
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
      {isCompleted && achievement.completedAt && (
        <div className="text-xs text-white/80">
          Completato il {new Date(achievement.completedAt).toLocaleDateString('it-IT')}
        </div>
      )}

      {/* Secret Badge - AGGIORNATO con emoji più family-friendly */}
      {achievement.isHidden && !isLocked && (
        <div className="absolute -top-2 -right-2">
          <div className="bg-amber-500 text-white text-xs px-2 py-1 rounded-full font-medium shadow-lg">
            ⭐ Speciale
          </div>
        </div>
      )}
    </motion.div>
  );
};
