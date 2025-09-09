import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { PACSimulation, SimulationResult } from '../types/simulation.types';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/supabase';

interface SimulationState {
  simulations: PACSimulation[];
  currentSimulation: PACSimulation | null;
  currentResult: SimulationResult | null;
  
  // Actions
  addSimulation: (simulation: PACSimulation) => Promise<void>;
  updateSimulation: (id: string, updates: Partial<PACSimulation>) => Promise<void>;
  deleteSimulation: (id: string) => Promise<void>;
  setCurrentSimulation: (simulation: PACSimulation | null) => void;
  setCurrentResult: (result: SimulationResult | null) => void;
  getUserSimulations: (userId: string) => Promise<PACSimulation[]>;
  syncSimulations: (userId: string) => Promise<void>;
}

export const useSimulationStore = create<SimulationState>()(
  persist(
    (set, get) => ({
      simulations: [],
      currentSimulation: null,
      currentResult: null,
      
      addSimulation: async (simulation) => {
        try {
          const { data, error } = await supabase
            .from('simulations')
            .insert({
              user_id: simulation.userId,
              name: simulation.name,
              monthly_amount: simulation.monthlyAmount,
              duration: simulation.duration,
              expected_return: simulation.expectedReturn,
              inflation_rate: simulation.inflationRate,
              initial_amount: simulation.initialAmount,
              strategy: simulation.strategy,
            })
            .select()
            .single();
          
          if (error) throw error;
          
          const newSimulation: PACSimulation = {
            id: data.id,
            name: data.name,
            monthlyAmount: data.monthly_amount,
            duration: data.duration,
            expectedReturn: data.expected_return,
            inflationRate: data.inflation_rate,
            initialAmount: data.initial_amount,
            strategy: data.strategy as PACSimulation['strategy'],
            createdAt: new Date(data.created_at),
            userId: data.user_id,
          };
          set((state) => ({
            simulations: [...state.simulations, newSimulation]
          }));
        } catch (error) {
          console.error('Add simulation error:', error);
          throw error;
        }
      },
      
      updateSimulation: async (id, updates) => {
        try {
          const { error } = await supabase
            .from('simulations')
            .update({
              name: updates.name,
              monthly_amount: updates.monthlyAmount,
              duration: updates.duration,
              expected_return: updates.expectedReturn,
              inflation_rate: updates.inflationRate,
              initial_amount: updates.initialAmount,
              strategy: updates.strategy,
            })
            .eq('id', id);
          
          if (error) throw error;
          
          set((state) => ({
            simulations: state.simulations.map(sim => 
              sim.id === id ? { ...sim, ...updates } : sim
            )
          }));
        } catch (error) {
          console.error('Update simulation error:', error);
          throw error;
        }
      },
      
      deleteSimulation: async (id) => {
        try {
          const { error } = await supabase
            .from('simulations')
            .delete()
            .eq('id', id);
          
          if (error) throw error;
          
          set((state) => ({
            simulations: state.simulations.filter(sim => sim.id !== id)
          }));
        } catch (error) {
          console.error('Delete simulation error:', error);
          throw error;
        }
      },
      
      setCurrentSimulation: (simulation) => set({ currentSimulation: simulation }),
      
      setCurrentResult: (result) => set({ currentResult: result }),
      
      getUserSimulations: async (userId) => {
        try {
          // Check if Supabase client is properly configured
          if (!supabase) {
            console.error('Supabase client not initialized');
            return [];
          }

          const { data, error } = await supabase
            .from('simulations')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });
          
          if (error) throw error;
          
          return (data || []).map(sim => ({
            id: sim.id,
            name: sim.name,
            monthlyAmount: sim.monthly_amount,
            duration: sim.duration,
            expectedReturn: sim.expected_return,
            inflationRate: sim.inflation_rate,
            initialAmount: sim.initial_amount,
            strategy: sim.strategy as PACSimulation['strategy'],
            createdAt: new Date(sim.created_at),
            userId: sim.user_id,
          }));
        } catch (error) {
          console.error('Get user simulations error:', error);
          
          // More specific error handling
          if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
            console.error('Network error: Unable to connect to Supabase. Check your internet connection and Supabase configuration.');
          }
          
          return [];
        }
      },
      syncSimulations: async (userId) => {
        try {
          if (!userId) {
            console.warn('No userId provided for sync');
            return;
          }
          
          const simulations = await get().getUserSimulations(userId);
          set({ simulations });
        } catch (error) {
          console.error('Sync simulations error:', error);
          // Don't throw error, just log it to prevent app crashes
        }
      },
    }),
    {
      name: 'pac-zen-simulation-storage'
    }
  )
);