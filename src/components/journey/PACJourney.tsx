import React from 'react';
import { motion } from 'framer-motion';
import { Compass, TrendingUp, Target } from 'lucide-react';
import { InvestmentForm } from './InvestmentForm';
import { InvestmentTimeline } from './InvestmentTimeline';
import { InvestmentStats } from './InvestmentStats';
import { InvestmentChart } from './InvestmentChart';

export const PACJourney: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="flex items-center justify-center mb-4">
          <div className="w-16 h-16 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full flex items-center justify-center mr-4">
            <Compass className="w-8 h-8 text-white" />
          </div>
          <div className="text-left">
            <h1 className="text-3xl font-bold text-slate-800">Il Mio Sentiero del PAC</h1>
            <p className="text-slate-600">Traccia i tuoi investimenti reali e osserva la crescita</p>
          </div>
        </div>
      </motion.div>

      {/* Stats Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <InvestmentStats />
      </motion.div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Form Column */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2"
        >
          <InvestmentForm />
        </motion.div>

        {/* Timeline & Chart Column */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="lg:col-span-3 space-y-6"
        >
          <InvestmentChart />
          <InvestmentTimeline />
        </motion.div>
      </div>

      {/* Zen Quote */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-6 border border-emerald-200 text-center"
      >
        <p className="text-slate-700 italic text-lg">
          "Il sentiero più lungo inizia con un singolo passo. Ogni versamento è un passo verso la libertà finanziaria."
        </p>
        <p className="text-slate-500 text-sm mt-2">- Filosofia Pac-Zen</p>
      </motion.div>
    </div>
  );
};