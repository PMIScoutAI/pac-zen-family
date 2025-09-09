import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Euro, Edit3, Trash2, FileText, Camera } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useInvestmentStore } from '../../stores/investmentStore';
import { useUserStore } from '../../stores/userStore';
import { RealInvestment } from '../../types/investment.types';

export const InvestmentTimeline: React.FC = () => {
  const { user } = useUserStore();
  const realInvestments = useInvestmentStore((state) => state.realInvestments);
  const deleteRealInvestment = useInvestmentStore((state) => state.deleteRealInvestment);
  const syncInvestments = useInvestmentStore((state) => state.syncInvestments);
  const [filter, setFilter] = useState<'all' | 'thisMonth' | 'thisYear'>('all');
  
  const [investments, setInvestments] = React.useState<any[]>([]);

  React.useEffect(() => {
    if (user) {
      console.log('🔍 TIMELINE: Loading investments for user:', user.id);
      
      // Carica direttamente da Supabase per essere sicuri
      const loadInvestments = async () => {
        try {
          const { data, error } = await supabase
            .from('real_investments')
            .select('*')
            .eq('user_id', user.id)
            .order('investment_date', { ascending: false });
          
          if (error) {
            console.error('❌ TIMELINE: Error loading investments:', error);
            return;
          }
          
          console.log('✅ TIMELINE: Loaded investments from real_investments:', data);
          
          const formattedInvestments = (data || []).map(inv => ({
            id: inv.id,
            userId: inv.user_id,
            simulationId: inv.simulation_id || undefined,
            amount: Number(inv.amount),
            investmentDate: inv.investment_date, // Keep as string for display
            investmentTool: inv.investment_tool,
            notes: inv.notes || undefined,
            receiptPhoto: inv.receipt_photo || undefined,
            createdAt: new Date(inv.created_at),
            updatedAt: new Date(inv.updated_at),
          }));
          
          setInvestments(formattedInvestments);
          
        } catch (error) {
          console.error('❌ TIMELINE: Error in loadInvestments:', error);
        }
      };
      
      loadInvestments();
    }
  }, [user]);
  
  const getFilteredInvestments = () => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    switch (filter) {
      case 'thisMonth':
        return investments.filter(inv => {
          const date = new Date(inv.investmentDate);
          return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
        });
      case 'thisYear':
        return investments.filter(inv => {
          const date = new Date(inv.investmentDate);
          return date.getFullYear() === currentYear;
        });
      default:
        return investments;
    }
  };

  const filteredInvestments = getFilteredInvestments();

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('it-IT', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(new Date(date));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('it-IT', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  };

  const getToolIcon = (tool: RealInvestment['investmentTool']) => {
    const icons = {
      'ETF': '📊',
      'Fondo': '🏦',
      'Azioni': '📈',
      'Obbligazioni': '📋',
      'Crypto': '₿',
      'Altro': '🔧'
    };
    return icons[tool] || '💰';
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Sei sicuro di voler eliminare questo versamento?')) {
      deleteRealInvestment(id);
    }
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-slate-800">Cronologia Versamenti</h2>
          <p className="text-sm text-slate-600">
            {filteredInvestments.length} versamenti registrati
          </p>
        </div>
        
        {/* Filtri */}
        <div className="flex bg-slate-100 rounded-lg p-1">
          {[
            { key: 'all', label: 'Tutti' },
            { key: 'thisMonth', label: 'Questo Mese' },
            { key: 'thisYear', label: 'Quest\'Anno' }
          ].map((filterOption) => (
            <button
              key={filterOption.key}
              onClick={() => setFilter(filterOption.key as any)}
              className={`px-3 py-1 rounded text-sm transition-colors ${
                filter === filterOption.key
                  ? 'bg-emerald-500 text-white'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              {filterOption.label}
            </button>
          ))}
        </div>
      </div>

      {filteredInvestments.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-slate-400 mb-4">
            <Calendar className="w-16 h-16 mx-auto" />
          </div>
          <p className="text-slate-600">
            {filter === 'all' 
              ? 'Nessun versamento registrato ancora'
              : `Nessun versamento in ${filter === 'thisMonth' ? 'questo mese' : 'quest\'anno'}`
            }
          </p>
        </div>
      ) : (
        <div className="space-y-4 max-h-96 overflow-y-auto">
          <AnimatePresence>
            {filteredInvestments.map((investment, index) => (
              <motion.div
                key={investment.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
              >
                {/* Icon & Date */}
                <div className="flex-shrink-0 mr-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full flex items-center justify-center text-white text-lg">
                    {getToolIcon(investment.investmentTool)}
                  </div>
                  <p className="text-xs text-slate-500 text-center mt-1">
                    {new Date(investment.investmentDate).getDate()}
                  </p>
                </div>

                {/* Content */}
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-semibold text-slate-800">
                      {formatCurrency(investment.amount)}
                    </h3>
                    <span className="text-sm text-slate-600">
                      {formatDate(investment.investmentDate)}
                    </span>
                  </div>
                  
                  <div className="flex items-center text-sm text-slate-600 mb-1">
                    <span className="bg-slate-200 px-2 py-1 rounded text-xs mr-2">
                      {investment.investmentTool}
                    </span>
                    {investment.receiptPhoto && (
                      <Camera className="w-4 h-4 text-emerald-600 mr-1" />
                    )}
                  </div>
                  
                  {investment.notes && (
                    <p className="text-sm text-slate-600 italic">
                      <FileText className="w-3 h-3 inline mr-1" />
                      {investment.notes}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex-shrink-0 ml-4 flex space-x-2">
                  <button
                    onClick={() => {/* TODO: Implement edit */}}
                    className="p-2 text-slate-400 hover:text-emerald-600 transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(investment.id)}
                    className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Summary */}
      {filteredInvestments.length > 0 && (
        <div className="mt-6 pt-4 border-t border-slate-200">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-slate-600">Totale Periodo</p>
              <p className="font-semibold text-slate-800">
                {formatCurrency(filteredInvestments.reduce((sum, inv) => sum + inv.amount, 0))}
              </p>
            </div>
            <div>
              <p className="text-slate-600">Media per Versamento</p>
              <p className="font-semibold text-slate-800">
                {formatCurrency(filteredInvestments.reduce((sum, inv) => sum + inv.amount, 0) / filteredInvestments.length)}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};