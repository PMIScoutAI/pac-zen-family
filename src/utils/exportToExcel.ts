import * as XLSX from 'xlsx';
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

export const exportToExcel = (data: ExportData) => {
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

    // Create workbook
    const workbook = XLSX.utils.book_new();

    // ======================
    // SHEET 1: Piano Famiglia
    // ======================
    const pianoFamigliaData = [
      ['🏠 PAC-ZEN FAMILY - PIANO DI INVESTIMENTO', '', '', ''],
      ['', '', '', ''],
      ['📋 INFORMAZIONI PIANO', '', '', ''],
      ['Nome Piano:', simulation.name, '', ''],
      ['Data Creazione:', formatDate(new Date(data.exportDate)), '', ''],
      ['', '', '', ''],
      
      ['👶 DATI FAMIGLIA', '', '', ''],
      ['Età Attuale Figlio/a:', familyData?.childAge ? `${familyData.childAge} anni` : 'Non specificata', '', ''],
      ['Età Obiettivo:', familyData?.targetAge ? `${familyData.targetAge} anni` : 'Non specificata', '', ''],
      ['Anni di Investimento:', `${simulation.duration} anni`, '', ''],
      ['Tipo Obiettivo:', familyData?.goalType === 'university' ? 'Università' : 
                          familyData?.goalType === 'house' ? 'Prima Casa' : 
                          familyData?.goalType === 'security_fund' ? 'Fondo Sicurezza' : 'Personalizzato', '', ''],
      ['Importo Obiettivo:', familyData?.goalAmount ? formatCurrency(familyData.goalAmount) : 'Non specificato', '', ''],
      ['', '', '', ''],
      
      ['💰 PARAMETRI INVESTIMENTO', '', '', ''],
      ['Capitale Iniziale:', formatCurrency(simulation.initialAmount), '', ''],
      ['Versamento Mensile:', formatCurrency(simulation.monthlyAmount), '', ''],
      ['Durata Piano:', `${simulation.duration} anni`, '', ''],
      ['Strategia:', simulation.strategy.charAt(0).toUpperCase() + simulation.strategy.slice(1), '', ''],
      ['Rendimento Atteso:', formatPercentage(simulation.expectedReturn), '', ''],
      ['Tasso Inflazione:', formatPercentage(simulation.inflationRate), '', ''],
      ['', '', '', ''],
      
      ['📊 RISULTATI FINALI', '', '', ''],
      ['Valore Finale:', formatCurrency(result.finalValue), '← Capitale disponibile a ' + (familyData?.targetAge || 'età obiettivo'), ''],
      ['Totale Investito:', formatCurrency(result.totalInvested), '← Somma di tutti i versamenti', ''],
      ['Guadagno Totale:', formatCurrency(result.totalGain), '← Crescita grazie agli investimenti', ''],
      ['Rendimento %:', formatPercentage((result.totalGain / result.totalInvested) * 100), '← Percentuale di guadagno sul versato', ''],
      ['', '', '', ''],
      ['Valore Reale (inflazione):', formatCurrency(result.finalValue / Math.pow(1 + simulation.inflationRate / 100, simulation.duration)), '← Potere d\'acquisto attuale', ''],
      ['', '', '', ''],
      
      ['✨ INSIGHTS PIANO FAMIGLIA', '', '', ''],
      ['Guadagno Mensile Medio:', formatCurrency(result.totalGain / (simulation.duration * 12)), '← Extra mensile dalla crescita', ''],
      ['Moltiplicatore:', `${(result.finalValue / result.totalInvested).toFixed(1)}x`, '← Quante volte hai moltiplicato i soldi', ''],
      ['Crescita Composta:', formatPercentage((result.finalValue - result.totalInvested) / result.totalInvested * 100), '← Potere dell\'interesse composto', ''],
      ['', '', '', ''],
      
      ['⚠️ AVVERTENZE', '', '', ''],
      ['• Simulazione educativa per pianificazione familiare', '', '', ''],
      ['• I rendimenti passati non garantiscono risultati futuri', '', '', ''],
      ['• Consulta un consulente finanziario per decisioni importanti', '', '', ''],
      ['• Considera sempre la tua situazione finanziaria personale', '', '', '']
    ];

    const pianoFamigliaSheet = XLSX.utils.aoa_to_sheet(pianoFamigliaData);
    
    // Formattazione Sheet 1
    pianoFamigliaSheet['!cols'] = [
      { width: 25 }, // Colonna A - Labels
      { width: 20 }, // Colonna B - Values  
      { width: 35 }, // Colonna C - Comments
      { width: 10 }  // Colonna D - Extra space
    ];

    // Merge cells per il titolo
    pianoFamigliaSheet['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 3 } } // Merge titolo
    ];

    XLSX.utils.book_append_sheet(workbook, pianoFamigliaSheet, 'Piano Famiglia');

    // ======================
    // SHEET 2: Dettaglio Annuale  
    // ======================
    const dettaglioHeaders = [
      ['📅 CRESCITA ANNO PER ANNO', '', '', '', '', ''],
      ['', '', '', '', '', ''],
      ['Anno', 'Età Figlio/a', 'Totale Investito', 'Valore Portafoglio', 'Guadagno Cumulativo', 'Valore Reale*']
    ];

    const dettaglioData = result.yearlyBreakdown.map((year, index) => [
      year.year,
      familyData?.childAge ? familyData.childAge + year.year : '-',
      year.invested,
      year.value,  
      year.gain,
      year.realValue
    ]);

    const dettaglioFooter = [
      ['', '', '', '', '', ''],
      ['TOTALI', '', result.totalInvested, result.finalValue, result.totalGain, ''],
      ['', '', '', '', '', ''],
      ['*Valore Reale = Potere d\'acquisto considerando l\'inflazione', '', '', '', '', ''],
      ['', '', '', '', '', ''],
      ['📈 MILESTONE FAMILIARI', '', '', '', '', ''],
      ['• A 10 anni:', '', '', '', '', ''],
      ['  Il tuo bambino è alle elementari', '', '', '', '', ''],  
      ['  Capitale accumulato: ' + (result.yearlyBreakdown[Math.min(8, result.yearlyBreakdown.length - 1)]?.value ? 
        formatCurrency(result.yearlyBreakdown[Math.min(8, result.yearlyBreakdown.length - 1)].value) : 'N/A'), '', '', '', '', ''],
      ['', '', '', '', '', ''],
      ['• A 18 anni:', '', '', '', '', ''],
      ['  Diploma e scelte universitarie', '', '', '', '', ''],
      ['  Capitale finale: ' + formatCurrency(result.finalValue), '', '', '', '', '']
    ];

    const allDettaglioData = [...dettaglioHeaders, ...dettaglioData, ...dettaglioFooter];
    const dettaglioSheet = XLSX.utils.aoa_to_sheet(allDettaglioData);

    // Formattazione Sheet 2
    dettaglioSheet['!cols'] = [
      { width: 8 },  // Anno
      { width: 12 }, // Età
      { width: 18 }, // Investito
      { width: 18 }, // Valore
      { width: 18 }, // Guadagno
      { width: 18 }  // Valore Reale
    ];

    // Merge per titolo
    dettaglioSheet['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 5 } }
    ];

    XLSX.utils.book_append_sheet(workbook, dettaglioSheet, 'Dettaglio Annuale');

    // ======================
    // SHEET 3: Confronto Obiettivi
    // ======================
    const confrontoData = [
      ['🎯 CONFRONTO OBIETTIVI FAMIGLIA', '', '', ''],
      ['', '', '', ''],
      ['Obiettivo', 'Importo Necessario', 'Con il Tuo Piano', 'Differenza'],
      ['', '', '', ''],
      ['🎓 Università Pubblica', '€30.000', formatCurrency(result.finalValue), formatCurrency(result.finalValue - 30000)],
      ['⭐ Università Privata', '€50.000', formatCurrency(result.finalValue), formatCurrency(result.finalValue - 50000)],
      ['🏠 Anticipo Prima Casa', '€75.000', formatCurrency(result.finalValue), formatCurrency(result.finalValue - 75000)],
      ['💰 Fondo Sicurezza', '€100.000', formatCurrency(result.finalValue), formatCurrency(result.finalValue - 100000)],
      ['', '', '', ''],
      ['✅ RACCOMANDAZIONI', '', '', ''],
      ['', '', '', ''],
      result.finalValue >= 30000 ? ['✓ Università pubblica: COPERTA', '', '', ''] : ['✗ Università pubblica: Serve più tempo/importo', '', '', ''],
      result.finalValue >= 50000 ? ['✓ Università privata: COPERTA', '', '', ''] : ['✗ Università privata: Serve più tempo/importo', '', '', ''],
      result.finalValue >= 75000 ? ['✓ Prima casa: COPERTA', '', '', ''] : ['✗ Prima casa: Serve più tempo/importo', '', '', ''],
      ['', '', '', ''],
      ['💡 SUGGERIMENTI PER LA FAMIGLIA:', '', '', ''],
      ['• Iniziare il prima possibile massimizza i risultati', '', '', ''],
      ['• La costanza è più importante dell\'importo', '', '', ''],
      ['• Coinvolgere il bambino nei progressi del piano', '', '', ''],
      ['• Rivedere il piano ogni 2-3 anni', '', '', '']
    ];

    const confrontoSheet = XLSX.utils.aoa_to_sheet(confrontoData);
    
    // Formattazione Sheet 3
    confrontoSheet['!cols'] = [
      { width: 25 }, // Obiettivo
      { width: 20 }, // Necessario
      { width: 20 }, // Il tuo piano
      { width: 20 }  // Differenza
    ];

    // Merge per titolo
    confrontoSheet['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 3 } }
    ];

    XLSX.utils.book_append_sheet(workbook, confrontoSheet, 'Confronto Obiettivi');

    // ======================
    // GENERAZIONE FILE
    // ======================
    const fileName = `piano-famiglia-${simulation.name.replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.xlsx`;
    
    // Scrivi e scarica il file
    XLSX.writeFile(workbook, fileName);

    return { success: true, fileName };

  } catch (error) {
    console.error('Errore durante l\'export Excel:', error);
    return { success: false, error: 'Impossibile generare il file Excel. Riprova più tardi.' };
  }
};
