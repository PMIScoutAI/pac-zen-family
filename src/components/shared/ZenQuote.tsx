import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import { useQuoteRotation } from '../../hooks/useQuoteRotation';
import { ZenQuote as QuoteType } from '../../data/quotes';

interface ZenQuoteProps {
  quote?: QuoteType;
  showRefresh?: boolean;
  className?: string;
  variant?: 'default' | 'card' | 'footer';
}

export const ZenQuote: React.FC<ZenQuoteProps> = ({ 
  quote, 
  showRefresh = false, 
  className = '',
  variant = 'default'
}) => {
  const { currentQuote, nextQuote } = useQuoteRotation(15000); // Cambia ogni 15 secondi
  const displayQuote = quote || currentQuote;

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'buffett': return 'text-blue-600';
      case 'zen': return 'text-emerald-600';
      case 'housel': return 'text-purple-600';
      case 'investors': return 'text-teal-600';
      case 'paczen': return 'text-orange-600';
      default: return 'text-slate-600';
    }
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'card':
        return 'bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-6 border border-emerald-200';
      case 'footer':
        return 'bg-white/60 backdrop-blur-sm border-t border-emerald-200 py-6';
      default:
        return 'text-center';
    }
  };

  return (
    <div className={`${getVariantStyles()} ${className}`}>
      <AnimatePresence mode="wait">
        <motion.div
          key={displayQuote.text}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
          className="relative"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className={`${
                variant === 'footer' ? 'text-slate-600' : 'text-slate-700'
              } italic ${
                variant === 'card' ? 'text-lg' : 'text-base'
              } mb-2`}>
                "{displayQuote.text}"
              </p>
              <p className={`${getCategoryColor(displayQuote.category)} text-sm font-medium`}>
                - {displayQuote.author}
              </p>
            </div>
            
            {showRefresh && (
              <button
                onClick={nextQuote}
                className="ml-4 p-2 text-slate-400 hover:text-emerald-600 transition-colors duration-200 rounded-full hover:bg-emerald-50"
                title="Nuova citazione"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};