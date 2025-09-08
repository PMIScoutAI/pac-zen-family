import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { RealInvestment, InvestmentGoal, InvestmentStats, InvestmentInsight } from '../types/investment.types';

interface InvestmentState {
  realInvestments: RealInvestment[];
  investmentGoals: InvestmentGoal[];
  
  // Actions
  addRealInvestment: (investment: Omit<RealInvestment, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateRealInvestment: (id: string, updates: Partial<RealInvestment>) => void;
  deleteRealInvestment: (id: string) => void;
  
  addInvestmentGoal: (goal: Omit<InvestmentGoal, 'id' | 'createdAt'>) => void;
  updateInvestmentGoal: (id: string, updates: Partial<InvestmentGoal>) => void;
  
  // Getters
  getUserInvestments: (userId: string) => RealInvestment[];
  getUserGoals: (userId: string) => InvestmentGoal[];
  getInvestmentStats: (userId: string) => InvestmentStats;
  getInvestmentInsights: (userId: string) => InvestmentInsight[];
}

export const useInvestmentStore = create<InvestmentState>()(
  persist(
    (set, get) => ({
      realInvestments: [],
      investmentGoals: [],
      
      addRealInvestment: (investment) => {
        const newInvestment: RealInvestment = {
          ...investment,
          id: crypto.randomUUID(),
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        set(state => ({
          realInvestments: [...state.realInvestments, newInvestment]
        }));
      },
      
      updateRealInvestment: (id, updates) => {
        set(state => ({
          realInvestments: state.realInvestments.map(inv =>
            inv.id === id ? { ...inv, ...updates, updatedAt: new Date() } : inv
          )
        }));
      },
      
      deleteRealInvestment: (id) => {
        set(state => ({
          realInvestments: state.realInvestments.filter(inv => inv.id !== id)
        }));
      },
      
      addInvestmentGoal: (goal) => {
        const newGoal: InvestmentGoal = {
          ...goal,
          id: crypto.randomUUID(),
          createdAt: new Date()
        };
        
        set(state => ({
          investmentGoals: [...state.investmentGoals, newGoal]
        }));
      },
      
      updateInvestmentGoal: (id, updates) => {
        set(state => ({
          investmentGoals: state.investmentGoals.map(goal =>
            goal.id === id ? { ...goal, ...updates } : goal
          )
        }));
      },
      
      getUserInvestments: (userId) => {
        return get().realInvestments
          .filter(inv => inv.userId === userId)
          .sort((a, b) => new Date(b.investmentDate).getTime() - new Date(a.investmentDate).getTime());
      },
      
      getUserGoals: (userId) => {
        return get().investmentGoals.filter(goal => goal.userId === userId);
      },
      
      getInvestmentStats: (userId) => {
        const investments = get().getUserInvestments(userId);
        const currentYear = new Date().getFullYear();
        const currentMonth = new Date().getMonth();
        
        const thisYearInvestments = investments.filter(
          inv => new Date(inv.investmentDate).getFullYear() === currentYear
        );
        
        const thisMonthInvestments = investments.filter(inv => {
          const date = new Date(inv.investmentDate);
          return date.getFullYear() === currentYear && date.getMonth() === currentMonth;
        });
        
        const totalInvestedThisYear = thisYearInvestments.reduce((sum, inv) => sum + inv.amount, 0);
        const totalInvestedAllTime = investments.reduce((sum, inv) => sum + inv.amount, 0);
        
        // Calcola streak (versamenti consecutivi mensili)
        let currentStreak = 0;
        const monthlyTotals = new Map<string, number>();
        
        investments.forEach(inv => {
          const date = new Date(inv.investmentDate);
          const monthKey = `${date.getFullYear()}-${date.getMonth()}`;
          monthlyTotals.set(monthKey, (monthlyTotals.get(monthKey) || 0) + inv.amount);
        });
        
        // Calcola streak partendo dal mese corrente
        let checkDate = new Date();
        while (true) {
          const monthKey = `${checkDate.getFullYear()}-${checkDate.getMonth()}`;
          if (monthlyTotals.has(monthKey)) {
            currentStreak++;
            checkDate.setMonth(checkDate.getMonth() - 1);
          } else {
            break;
          }
        }
        
        const averageMonthlyAmount = investments.length > 0 
          ? totalInvestedAllTime / Math.max(1, Math.ceil(investments.length / 12))
          : 0;
        
        return {
          totalInvestedThisYear,
          totalInvestedAllTime,
          averageMonthlyAmount,
          currentStreak,
          lastInvestmentDate: investments[0]?.investmentDate,
          investmentsThisMonth: thisMonthInvestments.length,
          targetThisMonth: 1 // Questo dovrebbe venire dai goals
        };
      },
      
      getInvestmentInsights: (userId) => {
        const stats = get().getInvestmentStats(userId);
        const insights: InvestmentInsight[] = [];
        
        if (stats.currentStreak >= 3) {
          insights.push({
            type: 'success',
            title: 'Streak Fantastico! 🔥',
            description: `${stats.currentStreak} mesi consecutivi di investimenti`,
            value: `${stats.currentStreak} mesi`
          });
        }
        
        if (stats.lastInvestmentDate) {
          const daysSinceLastInvestment = Math.floor(
            (Date.now() - new Date(stats.lastInvestmentDate).getTime()) / (1000 * 60 * 60 * 24)
          );
          
          if (daysSinceLastInvestment > 45) {
            insights.push({
              type: 'warning',
              title: 'Tempo di Investire 💰',
              description: `Ultimo versamento ${daysSinceLastInvestment} giorni fa`,
              value: `${daysSinceLastInvestment} giorni`
            });
          }
        }
        
        if (stats.totalInvestedThisYear > 0) {
          insights.push({
            type: 'info',
            title: 'Progresso Annuale 📈',
            description: 'Patrimonio in crescita costante',
            value: `€${stats.totalInvestedThisYear.toLocaleString()}`
          });
        }
        
        return insights;
      }
    }),
    {
      name: 'pac-zen-investment-storage'
    }
  )
);