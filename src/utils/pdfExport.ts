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
    tempDiv.style.fontFamily = 'system-ui, -apple-system, sans-serif'; // Font più sicuro
    tempDiv.style.lineHeight = '1.5';
    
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
    
    // Calcoli aggiuntivi per insights più precisi
    const compoundPower = ((result.finalValue - result.totalInvested) / result.totalInvested * 100);
    const monthlyAvgGain = result.totalGain / (simulation.duration * 12);
    const multiplier = result.finalValue / result.totalInvested;
    const realFinalValue = result.finalValue / Math.pow(1 + simulation.inflationRate / 100, simulation.duration);
    
    // Limita la tabella a massimo 15 anni per evitare overflow
    const maxYearsToShow = Math.min(result.yearlyBreakdown.length, 15);
    const yearlyData = result.yearlyBreakdown.slice(0, maxYearsToShow);
    const hasMoreYears = result.yearlyBreakdown.length > maxYearsToShow;

    tempDiv.innerHTML = `
      <div style="text-align: center; margin-bottom: 40px;">
        <h1 style="color: #059669; font-size: 28px; margin-bottom: 10px; font-weight: bold;">🧘‍♂️ Pac-Zen</h1>
        <h2 style="color: #374151; font-size: 20px; margin-bottom: 5px; font-weight: 600;">${simulation.name}</h2>
        <p style="color: #6B7280; font-size: 14px; margin: 0;">Simulazione generata il ${formatDate(new Date())}</p>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px;">
        <div style="background: #F0FDF4; padding: 20px; border-radius: 8px; border-left: 4px solid #059669;">
          <h3 style="color: #059669; margin: 0 0 15px 0; font-weight: 600;">📊 Parametri Simulazione</h3>
          <div style="font-size: 13px; line-height: 1.8;">
            <p style="margin: 5px 0;"><strong>Strategia:</strong> ${simulation.strategy.charAt(0).toUpperCase() + simulation.strategy.slice(1)}</p>
            <p style="margin: 5px 0;"><strong>Capitale Iniziale:</strong> ${formatCurrency(simulation.initialAmount)}</p>
            <p style="margin: 5px 0;"><strong>Versamento Mensile:</strong> ${formatCurrency(simulation.monthlyAmount)}</p>
            <p style="margin: 5px 0;"><strong>Durata:</strong> ${simulation.duration} anni</p>
            <p style="margin: 5px 0;"><strong>Rendimento Atteso:</strong> ${simulation.expectedReturn}% annuo</p>
            <p style="margin: 5px 0;"><strong>Tasso Inflazione:</strong> ${simulation.inflationRate}% annuo</p>
          </div>
        </div>

        <div style="background: #EFF6FF; padding: 20px; border-radius: 8px; border-left: 4px solid #3B82F6;">
          <h3 style="color: #3B82F6; margin: 0 0 15px 0; font-weight: 600;">🎯 Risultati Finali</h3>
          <div style="font-size: 13px; line-height: 1.8;">
            <p style="margin: 5px 0;"><strong>Valore Finale:</strong> <span style="color: #059669; font-weight: bold;">${formatCurrency(result.finalValue)}</span></p>
            <p style="margin: 5px 0;"><strong>Totale Investito:</strong> ${formatCurrency(result.totalInvested)}</p>
            <p style="margin: 5px 0;"><strong>Guadagno Totale:</strong> <span style="color: #059669; font-weight: bold;">${formatCurrency(result.totalGain)}</span></p>
            <p style="margin: 5px 0;"><strong>Rendimento Totale:</strong> <span style="color: #059669; font-weight: bold;">+${gainPercentage.toFixed(1)}%</span></p>
            <p style="margin: 5px 0;"><strong>Valore Reale:</strong> ${formatCurrency(realFinalValue)}</p>
            <p style="margin: 5px 0; font-size: 12px; color: #6B7280;">(al netto dell'inflazione)</p>
          </div>
        </div>
      </div>

      <div style="margin-bottom: 30px;">
        <h3 style="color: #374151; margin-bottom: 15px; font-weight: 600;">📈 Crescita Anno per Anno${hasMoreYears ? ` (primi ${maxYearsToShow} anni)` : ''}</h3>
        <div style="overflow-x: auto;">
          <table style="width: 100%; border-collapse: collapse; font-size: 11px; min-width: 600px;">
            <thead>
              <tr style="background: #F9FAFB;">
                <th style="padding: 10px 8px; border: 1px solid #E5E7EB; text-align: left; font-weight: 600;">Anno</th>
                <th style="padding: 10px 8px; border: 1px solid #E5E7EB; text-align: right; font-weight: 600;">Investito</th>
                <th style="padding: 10px 8px; border: 1px solid #E5E7EB; text-align: right; font-weight: 600;">Valore</th>
                <th style="padding: 10px 8px; border: 1px solid #E5E7EB; text-align: right; font-weight: 600;">Guadagno</th>
                <th style="padding: 10px 8px; border: 1px solid #E5E7EB; text-align: right; font-weight: 600;">V. Reale</th>
              </tr>
            </thead>
            <tbody>
              ${yearlyData.map((year, index) => `
                <tr style="${index % 2 === 0 ? 'background: #FAFAFA;' : ''}">
                  <td style="padding: 8px; border: 1px solid #E5E7EB; font-weight: 500;">${year.year}</td>
                  <td style="padding: 8px; border: 1px solid #E5E7EB; text-align: right;">${formatCurrency(year.invested)}</td>
                  <td style="padding: 8px; border: 1px solid #E5E7EB; text-align: right; font-weight: 500;">${formatCurrency(year.value)}</td>
                  <td style="padding: 8px; border: 1px solid #E5E7EB; text-align: right; color: #059669;">${formatCurrency(year.gain)}</td>
                  <td style="padding: 8px; border: 1px solid #E5E7EB; text-align: right;">${formatCurrency(year.realValue)}</td>
                </tr>
              `).join('')}
              ${hasMoreYears ? `
                <tr>
                  <td colspan="5" style="padding: 8px; border: 1px solid #E5E7EB; text-align: center; color: #6B7280; font-style: italic;">
                    ... e altri ${result.yearlyBreakdown.length - maxYearsToShow} anni
                  </td>
                </tr>
              ` : ''}
            </tbody>
          </table>
        </div>
      </div>

      <div style="background: #F0F9FF; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h3 style="color: #0369A1; margin: 0 0 15px 0; font-weight: 600;">💡 Insights della Simulazione</h3>
        <ul style="margin: 0; padding-left: 20px; line-height: 1.8; font-size: 13px;">
          <li style="margin-bottom: 8px;"><strong>Potere dell'interesse composto:</strong> Il ${compoundPower.toFixed(1)}% del valore finale deriva dai rendimenti composti.</li>
          <li style="margin-bottom: 8px;"><strong>Guadagno mensile medio:</strong> ${formatCurrency(monthlyAvgGain)} al mese oltre ai tuoi versamenti.</li>
          <li style="margin-bottom: 8px;"><strong>Crescita del patrimonio:</strong> La costanza genera un patrimonio ${multiplier.toFixed(1)}x superiore a quanto investito.</li>
          <li style="margin-bottom: 8px;"><strong>Protezione dall'inflazione:</strong> Il valore reale finale mantiene ${((realFinalValue/result.totalInvested)*100).toFixed(0)}% del potere d'acquisto.</li>
          ${simulation.duration >= 10 ? `<li><strong>Effetto tempo:</strong> Investire per ${simulation.duration} anni amplifica significativamente i risultati.</li>` : ''}
        </ul>
      </div>

      <div style="background: #FEFCE8; padding: 20px; border-radius: 8px; border-left: 4px solid #EAB308; margin-bottom: 20px;">
        <h3 style="color: #A16207; margin: 0 0 15px 0; font-weight: 600;">⚡ Punti Chiave</h3>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; font-size: 13px;">
          <div>
            <p style="margin: 5px 0;"><strong>Versamento totale:</strong><br>${formatCurrency(result.totalInvested)}</p>
            <p style="margin: 5px 0;"><strong>Guadagno complessivo:</strong><br><span style="color: #059669; font-weight: bold;">${formatCurrency(result.totalGain)}</span></p>
          </div>
          <div>
            <p style="margin: 5px 0;"><strong>Rendimento annuo medio:</strong><br>${(gainPercentage / simulation.duration).toFixed(2)}%</p>
            <p style="margin: 5px 0;"><strong>Crescita mensile media:</strong><br>${formatCurrency((result.finalValue - result.totalInvested) / (simulation.duration * 12))}</p>
          </div>
        </div>
      </div>

      <div style="text-align: center; margin-top: 40px; padding-top: 20px; border-top: 2px solid #E5E7EB;">
        <p style="color: #6B7280; font-style: italic; margin-bottom: 5px; font-size: 16px; font-weight: 500;">
          "La pazienza trasforma piccole somme in grandi patrimoni."
        </p>
        <p style="color: #9CA3AF; font-size: 12px; margin: 5px 0;">
          Pac-Zen - Investi con calma, cresci con costanza
        </p>
      </div>

      <div style="margin-top: 25px; padding: 15px; background: #FEF3C7; border-radius: 8px; border-left: 4px solid #F59E0B;">
        <p style="color: #92400E; font-size: 10px; margin: 0; line-height: 1.4;">
          <strong>⚠️ Avvertenza Importante:</strong> Questa simulazione è puramente educativa e non costituisce consulenza finanziaria. 
          I rendimenti passati non garantiscono risultati futuri. Le performance degli investimenti possono variare significativamente. 
          Consulta sempre un consulente finanziario qualificato prima di prendere decisioni d'investimento. 
          I calcoli sono basati su assunzioni teoriche che potrebbero non riflettere le condizioni reali del mercato.
        </p>
      </div>
    `;

    document.body.appendChild(tempDiv);

    // Aspetta che il DOM sia renderizzato
    await new Promise(resolve => setTimeout(resolve, 100));

    // Genera il canvas dal contenuto HTML con opzioni ottimizzate
    const canvas = await html2canvas(tempDiv, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      removeContainer: true,
      logging: false,
      width: tempDiv.scrollWidth,
      height: tempDiv.scrollHeight
    });

    // Rimuovi l'elemento temporaneo
    document.body.removeChild(tempDiv);

    // Crea il PDF con gestione pagine migliorata
    const imgData = canvas.toDataURL('image/png', 0.95);
    const pdf = new jsPDF('p', 'mm', 'a4');
    
    const pdfWidth = 210; // A4 width in mm
    const pdfHeight = 297; // A4 height in mm
    const imgWidth = pdfWidth - 20; // Margini laterali
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    
    let yPosition = 10; // Margine superiore
    let remainingHeight = imgHeight;

    // Aggiungi immagine con gestione pagine
    while (remainingHeight > 0) {
      const pageHeight = Math.min(remainingHeight, pdfHeight - 20); // Margini
      
      pdf.addImage(
        imgData, 
        'PNG', 
        10, // Margine sinistro
        yPosition, 
        imgWidth, 
        imgHeight,
        undefined,
        'FAST'
      );

      remainingHeight -= (pdfHeight - 20);
      
      if (remainingHeight > 0) {
        pdf.addPage();
        yPosition = -(pdfHeight - 20) * (Math.ceil((imgHeight - remainingHeight) / (pdfHeight - 20)) - 1);
      }
    }

    // Nome file più descrittivo
    const strategyMap = {
      'conservativo': 'Conservativo',
      'moderato': 'Moderato', 
      'aggressivo': 'Aggressivo'
    };
    
    const fileName = `pac-zen-${strategyMap[simulation.strategy] || simulation.strategy}-${simulation.monthlyAmount}eur-${simulation.duration}anni-${new Date().toISOString().split('T')[0]}.pdf`;
    
    pdf.save(fileName);

    return true;
  } catch (error) {
    console.error('Errore durante l\'export PDF:', error);
    
    // Errore più specifico basato sul tipo di errore
    if (error.name === 'SecurityError') {
      throw new Error('Errore di sicurezza durante la generazione del PDF. Riprova.');
    } else if (error.message?.includes('html2canvas')) {
      throw new Error('Errore nella generazione dell\'immagine. Verifica che il browser supporti questa funzione.');
    } else {
      throw new Error('Impossibile generare il PDF. Riprova più tardi.');
    }
  }
};
