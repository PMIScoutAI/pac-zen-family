import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { PACSimulation, SimulationResult } from '../types/simulation.types';
import { useAchievementStore } from './achievementStore';

interface SimulationState {
  simulations: PACSimulation[];
  currentSimulation: PACSimulation | null;
  currentResult: SimulationResult | null;
  
  // Actions
  addSimulation: (simulation: PACSimulation) => void;
  updateSimulation: (id: string, updates: Partial<PACSimulation>) => void;
  deleteSimulation: (id: string) => void;
  setCurrentSimulation: (simulation: PACSimulation | null) => void;
  setCurrentResult: (result: SimulationResult | null) => void;
  getUserSimulations: (userId: string) => PACSimulation[];
}

export const useSimulationStore = create<SimulationState>()(
  persist(
    (set, get) => ({
      simulations: [],
      currentSimulation: null,
      currentResult: null,
      
      addSimulation: (simulation) => set((state) => ({
        simulations: [...state.simulations, simulation]
      })),
      
      updateSimulation: (id, updates) => set((state) => ({
        simulations: state.simulations.map(sim => 
          sim.id === id ? { ...sim, ...updates } : sim
        )
      })),
      
      deleteSimulation: (id) => set((state) => ({
        simulations: state.simulations.filter(sim => sim.id !== id)
      })),
      
      setCurrentSimulation: (simulation) => set({ currentSimulation: simulation }),
      
      setCurrentResult: (result) => set({ currentResult: result }),
      
      getUserSimulations: (userId) => get().simulations.filter(sim => sim.userId === userId)
    }),
    {
      name: 'pac-zen-simulation-storage'
    }
  )
);