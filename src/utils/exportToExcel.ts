import ExcelJS from 'exceljs';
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

export const exportToExcel = async (data: ExportData) => {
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
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'PAC-Zen Family';
    workbook.created = new Date();

    // ======================
    // SHEET 1: Piano Famiglia
    // ======================
    const pianoSheet = workbook.addWorksheet('Piano Famiglia');
    
    // Imposta larghezza colonne
    pianoSheet.columns = [
      { width: 25 }, // A - Labels
      { width: 20 }, // B - Values
      { width: 35 }, // C - Comments
      { width: 10 }  // D - Extra
    ];

    // Titolo principale
    pianoSheet.mergeCells('A1:D1');
    const titleCell = pianoSheet.getCell('A1');
    titleCell.value = '🏠 PAC-ZEN FAMILY - PIANO DI INVESTIMENTO';
    titleCell.font = { bold: true, size: 16, color: { argb: '059669' } };
    titleCell.alignment = { horizontal: 'center' };

    let currentRow = 3;

    // Sezione Informazioni Piano
    pianoSheet.getCell(`A${currentRow}`).value = '📋 INFORMAZIONI PIANO';
    pianoSheet.getCell(`A${currentRow}`).font = { bold: true, color: { argb: '374151' } };
    currentRow++;

    const infoData = [
      ['Nome Piano:', simulation.name],
      ['Data Creazione:', formatDate(new Date(data.exportDate))],
    ];

    infoData.forEach(([label, value]) => {
      pianoSheet.getCell(`A${currentRow}`).value = label;
      pianoSheet.getCell(`B${currentRow}`).value = value;
      currentRow++;
    });
    currentRow++;

    // Sezione Dati Famiglia
    pianoSheet.getCell(`A${currentRow}`).value = '👶 DATI FAMIGLIA';
    pianoSheet.getCell(`A${currentRow}`).font = { bold: true, color: { argb: '374151' } };
    currentRow++;

    const familyData2 = [
      ['Età Attuale Figlio/a:', familyData?.childAge ? `${familyData.childAge} anni` : 'Non specificata'],
      ['Età Obiettivo:', familyData?.targetAge ? `${familyData.targetAge} anni` : 'Non specificata'],
      ['Anni di Investimento:', `${simulation.duration} anni`],
      ['Tipo Obiettivo:', familyData?.goalType === 'university' ? 'Università' : 
                          familyData?.goalType === 'house' ? 'Prima Casa' : 
                          familyData?.goalType === 'security_fund' ? 'Fondo Sicurezza' : 'Personalizzato'],
      ['Importo Obiettivo:', familyData?.goalAmount ? formatCurrency(familyData.goalAmount) : 'Non specificato'],
    ];

    familyData2.forEach(([label, value]) => {
      pianoSheet.getCell(`A${currentRow}`).value = label;
      pianoSheet.getCell(`B${currentRow}`).value = value;
      currentRow++;
    });
    currentRow++;

    // Sezione Parametri Investimento
    pianoSheet.getCell(`A${currentRow}`).value = '💰 PARAMETRI INVESTIMENTO';
    pianoSheet.getCell(`A${currentRow}`).font = { bold: true, color: { argb: '374151' } };
    currentRow++;

    const parameterData = [
      ['Capitale Iniziale:', formatCurrency(simulation.initialAmount)],
      ['Versamento Mensile:', formatCurrency(simulation.monthlyAmount)],
      ['Durata Piano:', `${simulation.duration} anni`],
      ['Strategia:', simulation.strategy.charAt(0).toUpperCase() + simulation.strategy.slice(1)],
      ['Rendimento Atteso:', formatPercentage(simulation.expectedReturn)],
      ['Tasso Inflazione:', formatPercentage(simulation.inflationRate)],
    ];

    parameterData.forEach(([label, value]) => {
      pianoSheet.getCell(`A${currentRow}`).value = label;
      pianoSheet.getCell(`B${currentRow}`).value = value;
      currentRow++;
    });
    currentRow++;

    // Sezione Risultati Finali
    pianoSheet.getCell(`A${currentRow}`).value = '📊 RISULTATI FINALI';
    pianoSheet.getCell(`A${currentRow}`).font = { bold: true, color: { argb: '374151' } };
    currentRow++;

    const resultsData = [
      ['Valore Finale:', formatCurrency(result.finalValue), `← Capitale disponibile a ${familyData?.targetAge || 'età obiettivo'}`],
      ['Totale Investito:', formatCurrency(result.totalInvested), '← Somma di tutti i versamenti'],
      ['Guadagno Totale:', formatCurrency(result.totalGain), '← Crescita grazie agli investimenti'],
      ['Rendimento %:', formatPercentage((result.totalGain / result.totalInvested) * 100), '← Percentuale di guadagno sul versato'],
      ['', '', ''],
      ['Valore Reale (inflazione):', formatCurrency(result.finalValue / Math.pow(1 + simulation.inflationRate / 100, simulation.duration)), '← Potere d\'acquisto attuale'],
    ];

    resultsData.forEach(([label, value, comment]) => {
      pianoSheet.getCell(`A${currentRow}`).value = label;
      pianoSheet.getCell(`B${currentRow}`).value = value;
      pianoSheet.getCell(`C${currentRow}`).value = comment;
      currentRow++;
    });

    // ======================
    // SHEET 2: Dettaglio Annuale
    // ======================
    const dettaglioSheet = workbook.addWorksheet('Dettaglio Annuale');
    
    // Imposta larghezza colonne
    dettaglioSheet.columns = [
      { width: 8 },  // Anno
      { width: 12 }, // Età
      { width: 18 }, // Investito
      { width: 18 }, // Valore
      { width: 18 }, // Guadagno
      { width: 18 }  // Valore Reale
    ];

    // Titolo
    dettaglioSheet.mergeCells('A1:F1');
    const dettaglioTitle = dettaglioSheet.getCell('A1');
    dettaglioTitle.value = '📅 CRESCITA ANNO PER ANNO';
    dettaglioTitle.font = { bold: true, size: 14, color: { argb: '059669' } };
    dettaglioTitle.alignment = { horizontal: 'center' };

    // Headers
    const headers = ['Anno', 'Età Figlio/a', 'Totale Investito', 'Valore Portafoglio', 'Guadagno Cumulativo', 'Valore Reale*'];
    dettaglioSheet.addRow([]); // Riga vuota
    const headerRow = dettaglioSheet.addRow(headers);
    headerRow.font = { bold: true };
    headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'F3F4F6' } };

    // Dati anno per anno
    result.yearlyBreakdown.forEach((year) => {
      dettaglioSheet.addRow([
        year.year,
        familyData?.childAge ? familyData.childAge + year.year : '-',
        formatCurrency(year.invested),
        formatCurrency(year.value),
        formatCurrency(year.gain),
        formatCurrency(year.realValue)
      ]);
    });

    // Totali
    dettaglioSheet.addRow([]); // Riga vuota
    const totalRow = dettaglioSheet.addRow([
      'TOTALI', '', 
      formatCurrency(result.totalInvested), 
      formatCurrency(result.finalValue), 
      formatCurrency(result.totalGain), 
      ''
    ]);
    totalRow.font = { bold: true };

    // ======================
    // SHEET 3: Confronto Obiettivi
    // ======================
    const confrontoSheet = workbook.addWorksheet('Confronto Obiettivi');
    
    confrontoSheet.columns = [
      { width: 25 }, // Obiettivo
      { width: 20 }, // Necessario
      { width: 20 }, // Il tuo piano
      { width: 20 }  // Differenza
    ];

    // Titolo
    confrontoSheet.mergeCells('A1:D1');
    const confrontoTitle = confrontoSheet.getCell('A1');
    confrontoTitle.value = '🎯 CONFRONTO OBIETTIVI FAMIGLIA';
    confrontoTitle.font = { bold: true, size: 14, color: { argb: '059669' } };
    confrontoTitle.alignment = { horizontal: 'center' };

    confrontoSheet.addRow([]); // Riga vuota
    confrontoSheet.addRow(['Obiettivo', 'Importo Necessario', 'Con il Tuo Piano', 'Differenza']);
    confrontoSheet.addRow([]); // Riga vuota

    const obiettivi = [
      ['🎓 Università Pubblica', 30000],
      ['⭐ Università Privata', 50000],
      ['🏠 Anticipo Prima Casa', 75000],
      ['💰 Fondo Sicurezza', 100000]
    ];

    obiettivi.forEach(([nome, importo]) => {
      const differenza = result.finalValue - (importo as number);
      confrontoSheet.addRow([
        nome,
        formatCurrency(importo as number),
        formatCurrency(result.finalValue),
        formatCurrency(differenza)
      ]);
    });

    // ======================
    // GENERAZIONE E DOWNLOAD
    // ======================
    const fileName = `piano-famiglia-${simulation.name.replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.xlsx`;
    
    // Genera il buffer
    const buffer = await workbook.xlsx.writeBuffer();
    
    // Crea e scarica il file
    const blob = new Blob([buffer], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    });
    
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    return { success: true, fileName };

  } catch (error) {
    console.error('Errore durante l\'export Excel:', error);
    return { success: false, error: 'Impossibile generare il file Excel. Riprova più tardi.' };
  }
};
