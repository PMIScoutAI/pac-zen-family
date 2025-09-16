import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Target } from 'lucide-react';
import { AchievementNotification as NotificationType } from '../../types/achievement.types';

interface AchievementNotificationProps {
  notification: NotificationType;
  onDismiss: (id: string) => void;
}

export const AchievementNotification: React.FC<AchievementNotificationProps> = ({
  notification,
  onDismiss
}) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(notification.id);
    }, 4000); // Ridotto da 5s a 4s - meno invadente

    return () => clearTimeout(timer);
  }, [notification.id, onDismiss]);

  // Messaggi rispettosi basati su categoria - focus su impegno e tenacia
  const getCategoryMessage = (category: string) => {
    switch (category) {
      case 'family_planning':
      case 'knowledge':
        return 'La pianificazione accurata ripaga sempre';
      case 'parenting_consistency':
      case 'consistency':
        return 'La costanza è una virtù rara';
      case 'goal_exploration':
      case 'exploration':
        return 'Ogni analisi ti rende più esperto';
      case 'family_investment':
      case 'real_investment':
        return 'La disciplina finanziaria sta crescendo';
      case 'milestone_celebration':
      case 'secret':
        return 'Il tempo riconosce la tua dedizione';
      default:
        return 'La tenacia sta dando risultati';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -100, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -100, scale: 0.9 }}
      className="fixed top-4 right-4 z-50 max-w-sm"
    >
      {/* Design più sobrio - sfondo bianco invece del gradiente colorato */}
      <div className="bg-white rounded-xl p-4 shadow-2xl border border-slate-200">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3">
            {/* Icona con sfondo emerald sobrio */}
            <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-xl">
              {notification.achievement.icon}
            </div>
            <div className="flex-1">
              {/* Header più sobrio */}
              <div className="flex items-center space-x-2 mb-1">
                <Target className="w-4 h-4 text-emerald-600" />
                <span className="text-sm font-medium text-slate-800">Traguardo raggiunto</span>
              </div>
              
              {/* Nome achievement */}
              <h3 className="font-bold text-slate-900 mb-1">
                {notification.achievement.name}
              </h3>
              
              {/* Messaggio rispettoso basato su categoria */}
              <p className="text-emerald-600 text-sm mb-2">
                {getCategoryMessage(notification.achievement.category)}
              </p>
              
              {/* Badge punti più discreto */}
              <div className="bg-emerald-50 px-2 py-1 rounded-full text-xs font-medium text-emerald-700 inline-block">
                +{notification.achievement.points} Punti Zen
              </div>
            </div>
          </div>
          
          {/* Pulsante chiusura più discreto */}
          <button
            onClick={() => onDismiss(notification.id)}
            className="text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
