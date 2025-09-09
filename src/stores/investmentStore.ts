import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { RealInvestment, InvestmentGoal, InvestmentStats, InvestmentInsight, InvestmentFormData } from '../types/investment.types';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/supabase';

interface InvestmentState {
  realInvestments: RealInvestment[];
  investmentGoals: InvestmentGoal[];
  
  // Actions
  addRealInvestment: (investment: Omit<RealInvestment, 'id' | 'createdAt' | 'updatedAt'>) => Promise<RealInvestment>;
  updateRealInvestment: (id: string, updates: Partial<RealInvestment>) => Promise<void>;
  deleteRealInvestment: (id: string) => Promise<void>;
  
  addInvestmentGoal: (goal: Omit<InvestmentGoal, 'id' | 'createdAt'>) => void;
  updateInvestmentGoal: (id: string, updates: Partial<InvestmentGoal>) => void;
  
  // Getters
  getUserInvestments: (userId: string) => Promise<RealInvestment[]>;
  getUserGoals: (userId: string) => InvestmentGoal[];
  getInvestmentStats: (userId: string) => Promise<InvestmentStats>;
  getInvestmentInsights: (userId: string) => Promise<InvestmentInsight[]>;
  syncInvestments: (userId: string) => Promise<void>;
}

export const useInvestmentStore = create<InvestmentState>()(
  persist(
    (set, get) => ({
      realInvestments: [],
      investmentGoals: [],
      
      addRealInvestment: async (investment) => {
        try {
          console.log('🔍 Store: Adding investment to Supabase...', investment);
          
          // Validate input
          if (!investment.userId) {
            throw new Error('User ID is required');
          }
          if (!investment.amount || investment.amount <= 0) {
            throw new Error('Valid amount is required');
          }
          
          const { data, error } = await supabase
            .from('real_investments')
            .insert({
              user_id: investment.userId,
              simulation_id: investment.simulationId || null,
              amount: investment.amount,
              investment_date: investment.investmentDate.toISOString().split('T')[0],
              investment_tool: investment.investmentTool,
              notes: investment.notes || null,
              receipt_photo: investment.receiptPhoto || null,
            })
            .select()
            .single();
          
          if (error) {
            console.error('❌ Supabase error:', error);
            throw new Error(`Database error: ${error.message}`);
          }
          
          if (!data) {
            throw new Error('No data returned from database');
          }
          
          console.log('✅ Supabase response:', data);
          
          const newInvestment: RealInvestment = {
            id: data.id,
            userId: data.user_id,
            simulationId: data.simulation_id || undefined,
            amount: data.amount,
            investmentDate: new Date(data.investment_date),
            investmentTool: data.investment_tool as RealInvestment['investmentTool'],
            notes: data.notes || undefined,
            receiptPhoto: data.receipt_photo || undefined,
            createdAt: new Date(data.created_at),
            updatedAt: new Date(data.updated_at),
          };
          
          console.log('✅ New investment object:', newInvestment);
          
          set((state) => ({
            realInvestments: [...state.realInvestments, newInvestment]
          }));
          
          console.log('✅ Investment added to store');
          return newInvestment;
        } catch (error) {
          console.error('❌ Store: Add investment error:', error);
          throw new Error(error instanceof Error ? error.message : 'Failed to add investment');
        }
      },
      
      updateRealInvestment: async (id, updates) => {
        try {
          const { error } = await supabase
            .from('real_investments')
            .update({
              amount: updates.amount,
              investment_date: updates.investmentDate?.toISOString().split('T')[0],
              investment_tool: updates.investmentTool,
              notes: updates.notes,
              receipt_photo: updates.receiptPhoto,
              updated_at: new Date().toISOString(),
            })
            .eq('id', id);
          
          if (error) throw error;
          
          set(state => ({
            realInvestments: state.realInvestments.map(inv =>
              inv.id === id ? { ...inv, ...updates, updatedAt: new Date() } : inv
            )
          }));
        } catch (error) {
          console.error('Update investment error:', error);
          throw error;
        }
      },
      
      deleteRealInvestment: async (id) => {
        try {
          const { error } = await supabase
            .from('real_investments')
            .delete()
            .eq('id', id);
          
          if (error) throw error;
          
          set(state => ({
            realInvestments: state.realInvestments.filter(inv => inv.id !== id)
          }));
        } catch (error) {
          console.error('Delete investment error:', error);
          throw error;
        }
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
      
      getUserInvestments: async (userId) => {
        try {
          const { data, error } = await supabase
            .from('real_investments')
            .select('*')
            .eq('user_id', userId)
            .order('investment_date', { ascending: false });
          
          if (error) throw error;
          
          return (data || []).map(inv => ({
            id: inv.id,
            userId: inv.user_id,
            simulationId: inv.simulation_id,
            amount: inv.amount,
            investmentDate: new Date(inv.investment_date),
            investmentTool: inv.investment_tool as RealInvestment['investmentTool'],
            notes: inv.notes,
            receiptPhoto: inv.receipt_photo,
            createdAt: new Date(inv.created_at),
            updatedAt: new Date(inv.updated_at),
          }));
        } catch (error) {
          console.error('Get user investments error:', error);
          return [];
        }
      },
      
      getUserGoals: (userId) => {
        return get().investmentGoals.filter(goal => goal.userId === userId);
      },
      
      getInvestmentStats: async (userId) => {
        const investments = await get().getUserInvestments(userId);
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
      
      getInvestmentInsights: async (userId) => {
        const stats = await get().getInvestmentStats(userId);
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
      },
      syncInvestments: async (userId) => {
        try {
          const investments = await get().getUserInvestments(userId);
          set({ realInvestments: investments });
        } catch (error) {
          console.error('Sync investments error:', error);
        }
      },
    }),
    {
      name: 'pac-zen-investment-storage'
    }
  )
);