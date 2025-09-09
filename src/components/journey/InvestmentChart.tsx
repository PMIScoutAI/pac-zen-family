import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { BarChart3, TrendingUp } from 'lucide-react';
import { useLocalInvestmentStore } from '../../stores/localInvestmentStore';
import { useUserStore } from '../../stores/userStore';

export const InvestmentChart: React.FC = () => {
  const { user } = useUserStore();
  const investments = useLocalInvestmentStore((state) => state.investments);
  const [chartType, setChartType] = useState<'cumulative' | 'monthly'>('cumulative');

  // Listen for new investments
  React.useEffect(() => {
    const handleInvestmentAdded = () => {
      // Force re-render by updating chart type
      setChartType(prev => prev);
    };

    window.addEventListener('investmentAdded', handleInvestmentAdded);
    return () => window.removeEventListener('investmentAdded', handleInvestmentAdded);
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('it-IT', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  // Prepara i dati per il grafico cumulativo
  const getCumulativeData = () => {
    const sortedInvestments = [...investments].sort(
      (a, b) => new Date(a.investmentDate).getTime() - new Date(b.investmentDate).getTime()
    );

    let cumulative = 0;
    return sortedInvestments.map((investment, index) => {
      cumulative += investment.amount;
      return {
        date: new Date(investment.investmentDate).toLocaleDateString('it-IT', { 
          month: 'short', 
          year: '2-digit' 
        }),
        cumulative,
        amount: investment.amount,
        fullDate: new Date(investment.investmentDate).toLocaleDateString('it-IT')
      };
    });
  };

  // Prepara i dati per il grafico mensile
  const getMonthlyData = () => {
    const monthlyTotals = new Map<string, number>();
    
    investments.forEach(investment => {
      const date = new Date(investment.investmentDate);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthLabel = date.toLocaleDateString('it-IT', { month: 'short', year: '2-digit' });
      
      if (!monthlyTotals.has(monthKey)) {
        monthlyTotals.set(monthKey, 0);
      }
      monthlyTotals.set(monthKey, monthlyTotals.get(monthKey)! + investment.amount);
    });

    return Array.from(monthlyTotals.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, total]) => {
        const [year, month] = key.split('-');
        const date = new Date(parseInt(year), parseInt(month) - 1);
        return {
          month: date.toLocaleDateString('it-IT', { month: 'short', year: '2-digit' }),
          total,
          fullMonth: date.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })
        };
      });
  };

  const cumulativeData = getCumulativeData();
  const monthlyData = getMonthlyData();

  if (investments.length === 0) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100">
        <div className="text-center py-8">
          <BarChart3 className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-800 mb-2">
            Il Tuo Grafico di Crescita
          </h3>
          <p className="text-slate-600">
            Registra il primo versamento per vedere la tua crescita nel tempo
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <TrendingUp className="w-6 h-6 text-emerald-600 mr-2" />
          <div>
            <h3 className="text-xl font-semibold text-slate-800">Crescita del Patrimonio</h3>
            <p className="text-sm text-slate-600">
              {chartType === 'cumulative' ? 'Andamento cumulativo' : 'Versamenti mensili'}
            </p>
          </div>
        </div>
        
        <div className="flex bg-slate-100 rounded-lg p-1">
          <button
            onClick={() => setChartType('cumulative')}
            className={`px-3 py-1 rounded text-sm transition-colors ${
              chartType === 'cumulative'
                ? 'bg-emerald-500 text-white'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            Cumulativo
          </button>
          <button
            onClick={() => setChartType('monthly')}
            className={`px-3 py-1 rounded text-sm transition-colors ${
              chartType === 'monthly'
                ? 'bg-emerald-500 text-white'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            Mensile
          </button>
        </div>
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'cumulative' ? (
            <LineChart data={cumulativeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis 
                dataKey="date"
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 12 }}
              />
              <YAxis
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickFormatter={(value) => `€${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(value: number) => [formatCurrency(value), 'Totale Investito']}
                labelFormatter={(label) => `Data: ${label}`}
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px'
                }}
              />
              <Line
                type="monotone"
                dataKey="cumulative"
                stroke="#10b981"
                strokeWidth={3}
                dot={{ fill: '#10b981', strokeWidth: 2, r: 5 }}
                activeDot={{ r: 7, stroke: '#10b981', strokeWidth: 2 }}
              />
            </LineChart>
          ) : (
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis 
                dataKey="month"
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 12 }}
              />
              <YAxis
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickFormatter={(value) => `€${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(value: number) => [formatCurrency(value), 'Versamenti del Mese']}
                labelFormatter={(label) => `Mese: ${label}`}
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px'
                }}
              />
              <Bar 
                dataKey="total" 
                fill="#10b981"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Quick Stats */}
      <div className="mt-4 pt-4 border-t border-slate-200">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-sm text-slate-600">Totale Investito</p>
            <p className="font-semibold text-slate-800">
              {formatCurrency(investments.reduce((sum, inv) => sum + inv.amount, 0))}
            </p>
          </div>
          <div>
            <p className="text-sm text-slate-600">Versamenti</p>
            <p className="font-semibold text-slate-800">{investments.length}</p>
          </div>
          <div>
            <p className="text-sm text-slate-600">Media</p>
            <p className="font-semibold text-slate-800">
              {formatCurrency(investments.reduce((sum, inv) => sum + inv.amount, 0) / investments.length)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
    }
  }
  )

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('it-IT', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  // Prepara i dati per il grafico cumulativo
  const getCumulativeData = () => {
    const sortedInvestments = [...investments].sort(
      (a, b) => new Date(a.investmentDate).getTime() - new Date(b.investmentDate).getTime()
    );

    let cumulative = 0;
    return sortedInvestments.map((investment, index) => {
      cumulative += investment.amount;
      return {
        date: new Date(investment.investmentDate).toLocaleDateString('it-IT', { 
          month: 'short', 
          year: '2-digit' 
        }),
        cumulative,
        amount: investment.amount,
        fullDate: new Date(investment.investmentDate).toLocaleDateString('it-IT')
      };
    });
  };

  // Prepara i dati per il grafico mensile
  const getMonthlyData = () => {
    const monthlyTotals = new Map<string, number>();
    
    investments.forEach(investment => {
      const date = new Date(investment.investmentDate);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthLabel = date.toLocaleDateString('it-IT', { month: 'short', year: '2-digit' });
      
      if (!monthlyTotals.has(monthKey)) {
        monthlyTotals.set(monthKey, 0);
      }
      monthlyTotals.set(monthKey, monthlyTotals.get(monthKey)! + investment.amount);
    });

    return Array.from(monthlyTotals.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, total]) => {
        const [year, month] = key.split('-');
        const date = new Date(parseInt(year), parseInt(month) - 1);
        return {
          month: date.toLocaleDateString('it-IT', { month: 'short', year: '2-digit' }),
          total,
          fullMonth: date.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })
        };
      });
  };

  const cumulativeData = getCumulativeData();
  const monthlyData = getMonthlyData();

  if (investments.length === 0) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100">
        <div className="text-center py-8">
          <BarChart3 className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-800 mb-2">
            Il Tuo Grafico di Crescita
          </h3>
          <p className="text-slate-600">
            Registra il primo versamento per vedere la tua crescita nel tempo
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg border border-emerald-100">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <TrendingUp className="w-6 h-6 text-emerald-600 mr-2" />
          <div>
            <h3 className="text-xl font-semibold text-slate-800">Crescita del Patrimonio</h3>
            <p className="text-sm text-slate-600">
              {chartType === 'cumulative' ? 'Andamento cumulativo' : 'Versamenti mensili'}
            </p>
          </div>
        </div>
        
        <div className="flex bg-slate-100 rounded-lg p-1">
          <button
            onClick={() => setChartType('cumulative')}
            className={`px-3 py-1 rounded text-sm transition-colors ${
              chartType === 'cumulative'
                ? 'bg-emerald-500 text-white'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            Cumulativo
          </button>
          <button
            onClick={() => setChartType('monthly')}
            className={`px-3 py-1 rounded text-sm transition-colors ${
              chartType === 'monthly'
                ? 'bg-emerald-500 text-white'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            Mensile
          </button>
        </div>
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'cumulative' ? (
            <LineChart data={cumulativeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis 
                dataKey="date"
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 12 }}
              />
              <YAxis
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickFormatter={(value) => `€${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(value: number) => [formatCurrency(value), 'Totale Investito']}
                labelFormatter={(label) => `Data: ${label}`}
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px'
                }}
              />
              <Line
                type="monotone"
                dataKey="cumulative"
                stroke="#10b981"
                strokeWidth={3}
                dot={{ fill: '#10b981', strokeWidth: 2, r: 5 }}
                activeDot={{ r: 7, stroke: '#10b981', strokeWidth: 2 }}
              />
            </LineChart>
          ) : (
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis 
                dataKey="month"
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 12 }}
              />
              <YAxis
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 12 }}
                tickFormatter={(value) => `€${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(value: number) => [formatCurrency(value), 'Versamenti del Mese']}
                labelFormatter={(label) => `Mese: ${label}`}
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px'
                }}
              />
              <Bar 
                dataKey="total" 
                fill="#10b981"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Quick Stats */}
      <div className="mt-4 pt-4 border-t border-slate-200">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-sm text-slate-600">Totale Investito</p>
            <p className="font-semibold text-slate-800">
              {formatCurrency(investments.reduce((sum, inv) => sum + inv.amount, 0))}
            </p>
          </div>
          <div>
            <p className="text-sm text-slate-600">Versamenti</p>
            <p className="font-semibold text-slate-800">{investments.length}</p>
          </div>
          <div>
            <p className="text-sm text-slate-600">Media</p>
            <p className="font-semibold text-slate-800">
              {formatCurrency(investments.reduce((sum, inv) => sum + inv.amount, 0) / investments.length)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};