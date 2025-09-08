import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Award } from 'lucide-react';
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
    }, 5000);

    return () => clearTimeout(timer);
  }, [notification.id, onDismiss]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -100, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -100, scale: 0.8 }}
      className="fixed top-4 right-4 z-50 max-w-sm"
    >
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl p-4 text-white shadow-2xl border border-emerald-400">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-xl">
              {notification.achievement.icon}
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-1">
                <Award className="w-4 h-4" />
                <span className="text-sm font-medium">Traguardo Sbloccato!</span>
              </div>
              <h3 className="font-bold text-lg">{notification.achievement.name}</h3>
              <p className="text-emerald-100 text-sm">{notification.achievement.description}</p>
              <div className="mt-2 flex items-center space-x-2">
                <div className="bg-white/20 px-2 py-1 rounded-full text-xs font-medium">
                  +{notification.achievement.points} Punti Zen
                </div>
              </div>
            </div>
          </div>
          <button
            onClick={() => onDismiss(notification.id)}
            className="text-white/80 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
      
      {/* Celebration Effect */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 1, scale: 0 }}
            animate={{ 
              opacity: 0, 
              scale: 1,
              x: Math.random() * 200 - 100,
              y: Math.random() * 200 - 100
            }}
            transition={{ duration: 2, delay: i * 0.1 }}
            className="absolute top-1/2 left-1/2 w-2 h-2 bg-yellow-400 rounded-full"
          />
        ))}
      </div>
    </motion.div>
  );
};