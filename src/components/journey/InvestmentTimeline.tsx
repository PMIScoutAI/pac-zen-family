import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Euro, Edit3, Trash2, FileText, Camera, Download, Upload } from 'lucide-react';
import { useUserStore } from '../../stores/userStore';
import { useLocalAchievementStore } from '../../stores/localAchievementStore';
import { ZenButton } from '../shared/ZenButton';

// Tipi per i dati investimenti
interface RealInvestment {
  id: string;
  amount: number;
  investment_date: string;
  investment_tool: string;
  notes?: string;
  receipt_photo?: string;
  created_at: string;
}

interface InvestmentStats {
  total: number;
  count: number;
  averageAmount: number;
}

export const InvestmentTimeline: React.FC = () => {
  const { user } = useUserStore();
  const { checkAchievements } = useLocalAchievementStore();
  
  const [investments, setInvestments] = useState<RealInvestment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'thisMonth' | 'thisYear'>('all');
  const [importMessage, setImportMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Carica investimenti da API
  const loadInvestments = useCallback(async () => {
    if (!user) {
      setInvestments([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`/api/investments/get?user_id=${user.id}`);
      const result = await response.json();
      
      if (response.ok && result.success) {
        setInvestments(result.data.investments || []);
      } else {
        console.error('Errore nel caricamento investimenti:', result.error);
        setInvestments([]);
      }
    } catch (error) {
      console.error('Errore nel caricamento investimenti:', error);
      setInvestments([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Carica investimenti all'inizio
  useEffect(() => {
    loadInvestments();
  }, [loadInvestments]);

  // Ascolta eventi di nuovi investimenti
  useEffect(() => {
    const handleInvestmentAdded = () => {
      loadInvestments();
    };

    window.addEventListener('investmentAdded', handleInvestmentAdded);
    return () => window.removeEventListener('investmentAdded', handleInvestmentAdded);
  }, [loadInvestments]);

  // Calcola statistiche
  const getStats = (): InvestmentStats => {
    const total = investments.reduce((sum, inv) => sum + inv.amount, 0);
    const count = investments.length;
    const averageAmount = count > 0 ? total / count : 0;
    
    return { total, count, averageAmount };
  };

  const stats = getStats();

  // Export CSV
  const handleExportCSV = () => {
    try {
      if (investments.length === 0) {
        setImportMessage({ type: 'error', text: 'Nessun investimento da esportare' });
        return;
      }

      const headers = ['Data', 'Importo', 'Strumento', 'Note'];
      const csvData = [
        headers.join(','),
        ...investments.map(inv => [
          inv.investment_date,
          inv.amount.toString(),
          inv.investment_tool,
          `"${inv.notes || ''}"`
        ].join(','))
      ].join('\n');

      const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `investimenti_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Check for export achievement
      checkAchievements({
        type: 'export',
        data: {
          exportType: 'csv',
          time: new Date()
        }
      });

      setImportMessage({ type: 'success', text: 'CSV esportato con successo!' });
    } catch (error) {
      console.error('Export error:', error);
      setImportMessage({ type: 'error', text: 'Errore durante l\'export' });
    }
  };

  // Import CSV (placeholder - would need API endpoint)
  const handleImportCSV = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // For now, show message that this feature requires API implementation
    setImportMessage({ 
      type: 'error', 
      text: 'Import CSV non ancora disponibile. Usa il form per aggiungere investimenti.' 
    });
    event.target.value = ''; // Reset file input
  };
  
  // Delete investment
  const handleDelete = async (id: string) => {
    if (!window.confirm('Sei sicuro di voler eliminare questo versamento?')) {
      return;
    }

    try {
      const response = await fetch('/api/investments/delete', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, user_id: user?.id })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        // Remove from local state
        setInvestments(prev => prev.filter(inv => inv.id !== id));
        setImportMessage({ type: 'success', text: 'Investimento eliminato con successo!' });
        
        // Trigger custom event for other components to refresh
        window.dispatchEvent(new CustomEvent('investmentDeleted', { 
          detail: { id } 
        }));
      } else {
        throw new Error(result.error || 'Errore nella cancellazione');
      }
    } catch (error) {
      console.error('Delete error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Errore durante la cancellazione';
      setImportMessage({ 
        type: 'error', 
        text: errorMessage
      });
    }
  };

  const getFilteredInvestments = () => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    switch (filter) {
      case 'thisMonth':
        return investments.filter(inv => {
          const date = new Date(inv.investment_date);
          return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
        });
      case 'thisYear':
        return investments.filter(inv => {
          const date = new Date(inv.investment_date);
          return date.getFullYear() === currentYear;
        });
      default:
        return investments;
    }
  };

  const filteredInvestments = getFilteredInvestments();

  const formatDate = (date: string) => {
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

  const getToolIcon = (tool: string) => {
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

  // Clear import message after 5 seconds
  useEffect(() => {
    if (importMessage) {
      const timer = setTimeout(() => setImportMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [importMessage]);

  if (loading) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100">
        <div className="text-center py-8">
          <div className="animate-spin w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-slate-600">Caricamento cronologia...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-slate-800">Cronologia Versamenti</h2>
          <p className="text-sm text-slate-600">
            {filteredInvestments.length} versamenti registrati • {formatCurrency(stats.total)} totale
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

      {/* Import/Export Controls */}
      <div className="mb-6 p-4 bg-slate-50 rounded-lg">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-3 sm:space-y-0">
          <div>
            <h3 className="font-medium text-slate-800">Gestione Dati</h3>
            <p className="text-sm text-slate-600">Esporta i tuoi investimenti (import in sviluppo)</p>
          </div>
          <div className="flex space-x-2">
            <ZenButton
              onClick={handleExportCSV}
              variant="outline"
              size="sm"
              disabled={investments.length === 0}
            >
              <Download className="w-4 h-4 mr-2" />
              Esporta CSV
            </ZenButton>
            <label className="cursor-pointer">
              <input
                type="file"
                accept=".csv"
                onChange={handleImportCSV}
                className="hidden"
              />
              <div className="inline-flex items-center px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-400 bg-slate-100 cursor-not-allowed">
                <Upload className="w-4 h-4 mr-2" />
                Importa CSV
              </div>
            </label>
          </div>
        </div>
        
        {/* Import/Export Message */}
        {importMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mt-3 p-2 rounded text-sm ${
              importMessage.type === 'success' 
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            {importMessage.text}
          </motion.div>
        )}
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
                    {getToolIcon(investment.investment_tool)}
                  </div>
                  <p className="text-xs text-slate-500 text-center mt-1">
                    {new Date(investment.investment_date).getDate()}
                  </p>
                </div>

                {/* Content */}
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-semibold text-slate-800">
                      {formatCurrency(investment.amount)}
                    </h3>
                    <span className="text-sm text-slate-600">
                      {formatDate(investment.investment_date)}
                    </span>
                  </div>
                  
                  <div className="flex items-center text-sm text-slate-600 mb-1">
                    <span className="bg-slate-200 px-2 py-1 rounded text-xs mr-2">
                      {investment.investment_tool}
                    </span>
                    {investment.receipt_photo && (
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
                    title="Modifica (in sviluppo)"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(investment.id)}
                    className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                    title="Elimina"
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
