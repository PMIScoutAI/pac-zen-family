import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { SimulationResult, PACSimulation } from '../types/simulation.types';

export const exportToPDF = async (simulation: PACSimulation, result: SimulationResult) => {
  try {
    // Crea un elemento temporaneo per il contenuto PDF
    const tempDiv = document.createElement('div');
    tempDiv.style.position = 'absolute';
    tempDiv.style.left = '-9999px';
    tempDiv.style.width = '800px';
    tempDiv.style.backgroundColor = 'white';
    tempDiv.style.padding = '40px';
    tempDiv.style.fontFamily = 'Arial, sans-serif';
    
    const formatCurrency = (value: number) => {
      return new Intl.NumberFormat('it-IT', {
        style: 'currency',
        currency: 'EUR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(value);
    };

    const formatDate = (date: Date) => {
      return new Intl.DateTimeFormat('it-IT').format(date);
    };

    const gainPercentage = ((result.totalGain / result.totalInvested) * 100);

    tempDiv.innerHTML = `
      <div style="text-align: center; margin-bottom: 40px;">
        <h1 style="color: #059669; font-size: 28px; margin-bottom: 10px;">🧘‍♂️ Pac-Zen</h1>
        <h2 style="color: #374151; font-size: 20px; margin-bottom: 5px;">Simulazione PAC - ${simulation.name}</h2>
        <p style="color: #6B7280; font-size: 14px;">Generato il ${formatDate(new Date())}</p>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px;">
        <div style="background: #F0FDF4; padding: 20px; border-radius: 8px; border-left: 4px solid #059669;">
          <h3 style="color: #059669; margin: 0 0 10px 0;">Parametri Simulazione</h3>
          <p><strong>Strategia:</strong> ${simulation.strategy.charAt(0).toUpperCase() + simulation.strategy.slice(1)}</p>
          <p><strong>Capitale Iniziale:</strong> ${formatCurrency(simulation.initialAmount)}</p>
          <p><strong>Versamento Mensile:</strong> ${formatCurrency(simulation.monthlyAmount)}</p>
          <p><strong>Durata:</strong> ${simulation.duration} anni</p>
          <p><strong>Rendimento Atteso:</strong> ${simulation.expectedReturn}% annuo</p>
          <p><strong>Inflazione:</strong> ${simulation.inflationRate}%</p>
        </div>

        <div style="background: #EFF6FF; padding: 20px; border-radius: 8px; border-left: 4px solid #3B82F6;">
          <h3 style="color: #3B82F6; margin: 0 0 10px 0;">Risultati Finali</h3>
          <p><strong>Valore Finale:</strong> ${formatCurrency(result.finalValue)}</p>
          <p><strong>Totale Investito:</strong> ${formatCurrency(result.totalInvested)}</p>
          <p><strong>Guadagno Totale:</strong> ${formatCurrency(result.totalGain)}</p>
          <p><strong>Rendimento:</strong> ${gainPercentage.toFixed(1)}%</p>
          <p><strong>Valore Reale:</strong> ${formatCurrency(result.finalValue / Math.pow(1 + simulation.inflationRate / 100, simulation.duration))}</p>
        </div>
      </div>

      <div style="margin-bottom: 30px;">
        <h3 style="color: #374151; margin-bottom: 15px;">📊 Crescita Anno per Anno</h3>
        <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
          <thead>
            <tr style="background: #F9FAFB;">
              <th style="padding: 8px; border: 1px solid #E5E7EB; text-align: left;">Anno</th>
              <th style="padding: 8px; border: 1px solid #E5E7EB; text-align: right;">Investito</th>
              <th style="padding: 8px; border: 1px solid #E5E7EB; text-align: right;">Valore</th>
              <th style="padding: 8px; border: 1px solid #E5E7EB; text-align: right;">Guadagno</th>
              <th style="padding: 8px; border: 1px solid #E5E7EB; text-align: right;">Valore Reale</th>
            </tr>
          </thead>
          <tbody>
            ${result.yearlyBreakdown.map(year => `
              <tr>
                <td style="padding: 8px; border: 1px solid #E5E7EB;">${year.year}</td>
                <td style="padding: 8px; border: 1px solid #E5E7EB; text-align: right;">${formatCurrency(year.invested)}</td>
                <td style="padding: 8px; border: 1px solid #E5E7EB; text-align: right;">${formatCurrency(year.value)}</td>
                <td style="padding: 8px; border: 1px solid #E5E7EB; text-align: right;">${formatCurrency(year.gain)}</td>
                <td style="padding: 8px; border: 1px solid #E5E7EB; text-align: right;">${formatCurrency(year.realValue)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div style="background: #F0F9FF; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h3 style="color: #0369A1; margin: 0 0 15px 0;">💡 Insights della Simulazione</h3>
        <ul style="margin: 0; padding-left: 20px; line-height: 1.6;">
          <li><strong>Potere dell'interesse composto:</strong> Il ${((result.finalValue - result.totalInvested) / result.totalInvested * 100).toFixed(1)}% del valore finale deriva dalla crescita composta.</li>
          <li><strong>Guadagno mensile medio:</strong> ${formatCurrency(result.totalGain / (simulation.duration * 12))} al mese oltre ai versamenti.</li>
          <li><strong>Disciplina premiata:</strong> La costanza genera un patrimonio ${(result.finalValue / result.totalInvested).toFixed(1)}x superiore a quanto investito.</li>
          <li><strong>Protezione inflazione:</strong> Il valore reale finale mantiene un potere d'acquisto significativo.</li>
        </ul>
      </div>

      <div style="text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #E5E7EB;">
        <p style="color: #6B7280; font-style: italic; margin-bottom: 5px;">
          "La pazienza trasforma piccole somme in grandi patrimoni."
        </p>
        <p style="color: #9CA3AF; font-size: 12px;">
          Pac-Zen - Investi con calma, cresci con costanza
        </p>
      </div>

      <div style="margin-top: 20px; padding: 15px; background: #FEF3C7; border-radius: 8px; border-left: 4px solid #F59E0B;">
        <p style="color: #92400E; font-size: 11px; margin: 0;">
          <strong>Avvertenza:</strong> Questa simulazione è a scopo educativo. I rendimenti passati non garantiscono risultati futuri. 
          Consulta sempre un consulente finanziario qualificato prima di prendere decisioni d'investimento.
        </p>
      </div>
    `;

    document.body.appendChild(tempDiv);

    // Genera il canvas dal contenuto HTML
    const canvas = await html2canvas(tempDiv, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff'
    });

    // Rimuovi l'elemento temporaneo
    document.body.removeChild(tempDiv);

    // Crea il PDF
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    
    const imgWidth = 210; // A4 width in mm
    const pageHeight = 295; // A4 height in mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = 0;

    // Aggiungi la prima pagina
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    // Aggiungi pagine aggiuntive se necessario
    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    // Salva il PDF
    const fileName = `pac-zen-${simulation.name.replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.pdf`;
    pdf.save(fileName);

    return true;
  } catch (error) {
    console.error('Errore durante l\'export PDF:', error);
    throw new Error('Impossibile generare il PDF. Riprova più tardi.');
  }
};