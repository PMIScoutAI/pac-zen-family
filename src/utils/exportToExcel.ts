import { SimulationResult, PACSimulation } from '../types/simulation.types';

interface ExportData {
  simulation: PACSimulation;
  result: SimulationResult;
  familyData?: {
    childAge: number;
    targetAge: number;
    goalAmount: number;
    goalType?: string;
  };
  exportDate: string;
}

export const exportToCSV = (data: ExportData) => {
  try {
    const { simulation, result, familyData } = data;
    
    // Helper functions
    const formatCurrency = (value: number): string => {
      return new Intl.NumberFormat('it-IT', {
        style: 'currency',
        currency: 'EUR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(value);
    };

    const formatDate = (date: Date): string => {
      return new Intl.DateTimeFormat('it-IT').format(date);
    };

    const formatPercentage = (value: number): string => {
      return `${value.toFixed(1)}%`;
    };

    // Escape CSV values (handle commas, quotes, newlines)
    const escapeCSV = (value: string | number): string => {
      const stringValue = String(value);
      if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
        return `"${stringValue.replace(/"/g, '""')}"`;
      }
      return stringValue;
    };

    // Build CSV content
    let csvContent = '';

    // Header - Piano Famiglia
    csvContent += '=== PAC-ZEN FAMILY - PIANO DI INVESTIMENTO ===\n';
    csvContent += `Data Creazione,${formatDate(new Date(data.exportDate))}\n`;
    csvContent += '\n';

    // Dati Famiglia
    csvContent += '=== DATI FAMIGLIA ===\n';
    csvContent += `Nome Piano,${escapeCSV(simulation.name)}\n`;
    csvContent += `Età Attuale Figlio/a,${familyData?.childAge ? familyData.childAge + ' anni' : 'Non specificata'}\n`;
    csvContent += `Età Obiettivo,${familyData?.targetAge ? familyData.targetAge + ' anni' : 'Non specificata'}\n`;
    csvContent += `Anni di Investimento,${simulation.duration} anni\n`;
    
    const goalTypeText = familyData?.goalType === 'university' ? 'Università' : 
                         familyData?.goalType === 'house' ? 'Prima Casa' : 
                         familyData?.goalType === 'security_fund' ? 'Fondo Sicurezza' : 'Personalizzato';
    csvContent += `Tipo Obiettivo,${goalTypeText}\n`;
    csvContent += `Importo Obiettivo,${familyData?.goalAmount ? formatCurrency(familyData.goalAmount) : 'Non specificato'}\n`;
    csvContent += '\n';

    // Parametri Investimento
    csvContent += '=== PARAMETRI INVESTIMENTO ===\n';
    csvContent += `Capitale Iniziale,${formatCurrency(simulation.initialAmount)}\n`;
    csvContent += `Versamento Mensile,${formatCurrency(simulation.monthlyAmount)}\n`;
    csvContent += `Durata Piano,${simulation.duration} anni\n`;
    csvContent += `Strategia,${simulation.strategy.charAt(0).toUpperCase() + simulation.strategy.slice(1)}\n`;
    csvContent += `Rendimento Atteso,${formatPercentage(simulation.expectedReturn)}\n`;
    csvContent += `Tasso Inflazione,${formatPercentage(simulation.inflationRate)}\n`;
    csvContent += '\n';

    // Risultati Finali
    csvContent += '=== RISULTATI FINALI ===\n';
    csvContent += `Valore Finale,${formatCurrency(result.finalValue)}\n`;
    csvContent += `Totale Investito,${formatCurrency(result.totalInvested)}\n`;
    csvContent += `Guadagno Totale,${formatCurrency(result.totalGain)}\n`;
    csvContent += `Rendimento Percentuale,${formatPercentage((result.totalGain / result.totalInvested) * 100)}\n`;
    csvContent += `Valore Reale (considerando inflazione),${formatCurrency(result.finalValue / Math.pow(1 + simulation.inflationRate / 100, simulation.duration))}\n`;
    csvContent += '\n';

    // Insights
    csvContent += '=== INSIGHTS PIANO FAMIGLIA ===\n';
    csvContent += `Guadagno Mensile Medio,${formatCurrency(result.totalGain / (simulation.duration * 12))}\n`;
    csvContent += `Moltiplicatore Investimento,${(result.finalValue / result.totalInvested).toFixed(1)}x\n`;
    csvContent += `Crescita da Interesse Composto,${formatPercentage((result.finalValue - result.totalInvested) / result.totalInvested * 100)}\n`;
    csvContent += '\n';

    // Dettaglio Anno per Anno
    csvContent += '=== CRESCITA ANNO PER ANNO ===\n';
    csvContent += 'Anno,Età Figlio/a,Totale Investito,Valore Portafoglio,Guadagno Cumulativo,Valore Reale\n';
    
    result.yearlyBreakdown.forEach((year) => {
      const etaFiglio = familyData?.childAge ? (familyData.childAge + year.year) : '-';
      csvContent += `${year.year},${etaFiglio},${formatCurrency(year.invested)},${formatCurrency(year.value)},${formatCurrency(year.gain)},${formatCurrency(year.realValue)}\n`;
    });

    csvContent += '\n';

    // Confronto Obiettivi
    csvContent += '=== CONFRONTO OBIETTIVI FAMIGLIA ===\n';
    csvContent += 'Obiettivo,Importo Necessario,Con il Tuo Piano,Differenza,Stato\n';
    
    const obiettivi = [
      ['🎓 Università Pubblica', 30000],
      ['⭐ Università Privata', 50000],  
      ['🏠 Anticipo Prima Casa', 75000],
      ['💰 Fondo Sicurezza', 100000]
    ];

    obiettivi.forEach(([nome, importo]) => {
      const differenza = result.finalValue - (importo as number);
      const stato = differenza >= 0 ? '✅ COPERTO' : '❌ INSUFFICIENTE';
      csvContent += `${escapeCSV(nome as string)},${formatCurrency(importo as number)},${formatCurrency(result.finalValue)},${formatCurrency(differenza)},${stato}\n`;
    });

    csvContent += '\n';

    // Suggerimenti
    csvContent += '=== SUGGERIMENTI PER LA FAMIGLIA ===\n';
    csvContent += '• Iniziare il prima possibile massimizza i risultati\n';
    csvContent += '• La costanza è più importante dell\'importo\n';
    csvContent += '• Coinvolgere il bambino nei progressi del piano\n';
    csvContent += '• Rivedere il piano ogni 2-3 anni\n';
    csvContent += '\n';

    // Avvertenze
    csvContent += '=== AVVERTENZE ===\n';
    csvContent += '• Simulazione educativa per pianificazione familiare\n';
    csvContent += '• I rendimenti passati non garantiscono risultati futuri\n';
    csvContent += '• Consulta un consulente finanziario per decisioni importanti\n';
    csvContent += '• Considera sempre la tua situazione finanziaria personale\n';

    // Create and download file
    const fileName = `piano-famiglia-${simulation.name.replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.csv`;
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', fileName);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }

    return { success: true, fileName };

  } catch (error) {
    console.error('Errore durante l\'export CSV:', error);
    return { success: false, error: 'Impossibile generare il file CSV. Riprova più tardi.' };
  }
};
