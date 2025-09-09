import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface LocalInvestment {
  id: string;
  amount: number;
  investmentDate: string;
  investmentTool: 'ETF' | 'Fondo' | 'Azioni' | 'Obbligazioni' | 'Crypto' | 'Altro';
  notes?: string;
  receiptPhoto?: string;
  createdAt: string;
}

interface LocalInvestmentState {
  investments: LocalInvestment[];
  
  // Actions
  addInvestment: (investment: Omit<LocalInvestment, 'id' | 'createdAt'>) => void;
  updateInvestment: (id: string, updates: Partial<LocalInvestment>) => void;
  deleteInvestment: (id: string) => void;
  clearAllInvestments: () => void;
  importFromCSV: (csvData: string) => void;
  exportToCSV: () => void;
  
  // Getters
  getTotalInvested: () => number;
  getInvestmentsByYear: (year: number) => LocalInvestment[];
  getInvestmentsByMonth: (year: number, month: number) => LocalInvestment[];
  getStats: () => {
    total: number;
    count: number;
    average: number;
    thisYear: number;
    thisMonth: number;
  };
}

export const useLocalInvestmentStore = create<LocalInvestmentState>()(
  persist(
    (set, get) => ({
      investments: [],
      
      addInvestment: (investment) => {
        const newInvestment: LocalInvestment = {
          ...investment,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        
        set((state) => ({
          investments: [...state.investments, newInvestment]
        }));
      },
      
      updateInvestment: (id, updates) => {
        set((state) => ({
          investments: state.investments.map(inv =>
            inv.id === id ? { ...inv, ...updates } : inv
          )
        }));
      },
      
      deleteInvestment: (id) => {
        set((state) => ({
          investments: state.investments.filter(inv => inv.id !== id)
        }));
      },
      
      clearAllInvestments: () => {
        set({ investments: [] });
      },
      
      importFromCSV: (csvData) => {
        try {
          const lines = csvData.split('\n').filter(line => line.trim());
          const headers = lines[0].split(',');
          
          const newInvestments: LocalInvestment[] = [];
          
          for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',');
            if (values.length >= 3) {
              const investment: LocalInvestment = {
                id: crypto.randomUUID(),
                investmentDate: values[0]?.trim() || new Date().toISOString().split('T')[0],
                amount: parseFloat(values[1]?.trim() || '0'),
                investmentTool: (values[2]?.trim() as LocalInvestment['investmentTool']) || 'ETF',
                notes: values[3]?.trim() || undefined,
                createdAt: new Date().toISOString(),
              };
              
              if (investment.amount > 0) {
                newInvestments.push(investment);
              }
            }
          }
          
          set((state) => ({
            investments: [...state.investments, ...newInvestments]
          }));
        } catch (error) {
          console.error('Error importing CSV:', error);
          throw new Error('Errore durante l\'importazione del CSV');
        }
      },
      
      exportToCSV: () => {
        const investments = get().investments;
        
        if (investments.length === 0) {
          throw new Error('Nessun investimento da esportare');
        }
        
        const headers = 'Data,Importo,Strumento,Note';
        const csvContent = investments
          .sort((a, b) => new Date(b.investmentDate).getTime() - new Date(a.investmentDate).getTime())
          .map(inv => 
            `${inv.investmentDate},${inv.amount},${inv.investmentTool},"${inv.notes || ''}"`
          )
          .join('\n');
        
        const fullCsv = `${headers}\n${csvContent}`;
        const blob = new Blob([fullCsv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `pac-zen-investimenti-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      },
      
      getTotalInvested: () => {
        return get().investments.reduce((sum, inv) => sum + inv.amount, 0);
      },
      
      getInvestmentsByYear: (year) => {
        return get().investments.filter(inv => 
          new Date(inv.investmentDate).getFullYear() === year
        );
      },
      
      getInvestmentsByMonth: (year, month) => {
        return get().investments.filter(inv => {
          const date = new Date(inv.investmentDate);
          return date.getFullYear() === year && date.getMonth() === month;
        });
      },
      
      getStats: () => {
        const investments = get().investments;
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth();
        
        const total = investments.reduce((sum, inv) => sum + inv.amount, 0);
        const count = investments.length;
        const average = count > 0 ? total / count : 0;
        
        const thisYear = investments
          .filter(inv => new Date(inv.investmentDate).getFullYear() === currentYear)
          .reduce((sum, inv) => sum + inv.amount, 0);
        
        const thisMonth = investments
          .filter(inv => {
            const date = new Date(inv.investmentDate);
            return date.getFullYear() === currentYear && date.getMonth() === currentMonth;
          })
          .reduce((sum, inv) => sum + inv.amount, 0);
        
        return { total, count, average, thisYear, thisMonth };
      },
    }),
    {
      name: 'pac-zen-local-investments',
      version: 1,
    }
  )
);