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
    tempDiv.style.fontFamily = 'system-ui, -apple-system, sans-serif';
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
    const compoundPower = ((result.finalValue - result.totalInvested) / result.totalInvested * 100);
    const monthlyAvgGain = result.totalGain / (simulation.duration * 12);
    const multiplier = result.finalValue / result.totalInvested;
    
    // Calcola percentuali per il grafico a torta
    const investedPercentage = (result.totalInvested / result.finalValue * 100);
    const gainPercentage2 = (result.totalGain / result.finalValue * 100);

    tempDiv.innerHTML = `
      <div style="text-align: center; margin-bottom: 40px;">
        <h1 style="color: #059669; font-size: 32px; margin-bottom: 10px; font-weight: bold;">🧘‍♂️ Pac-Zen</h1>
        <h2 style="color: #374151; font-size: 22px; margin-bottom: 8px; font-weight: 600;">${simulation.name}</h2>
        <p style="color: #6B7280; font-size: 15px; margin: 0;">Simulazione generata il ${formatDate(new Date())}</p>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 25px; margin-bottom: 35px;">
        <div style="background: #F0FDF4; padding: 25px; border-radius: 12px; border-left: 5px solid #059669;">
          <h3 style="color: #059669; margin: 0 0 18px 0; font-weight: 600; font-size: 18px;">📊 Parametri Simulazione</h3>
          <div style="font-size: 14px; line-height: 2;">
            <p style="margin: 6px 0;"><strong>Strategia:</strong> ${simulation.strategy.charAt(0).toUpperCase() + simulation.strategy.slice(1)}</p>
            <p style="margin: 6px 0;"><strong>Capitale Iniziale:</strong> ${formatCurrency(simulation.initialAmount)}</p>
            <p style="margin: 6px 0;"><strong>Versamento Mensile:</strong> ${formatCurrency(simulation.monthlyAmount)}</p>
            <p style="margin: 6px 0;"><strong>Durata:</strong> ${simulation.duration} anni</p>
            <p style="margin: 6px 0;"><strong>Rendimento Atteso:</strong> ${simulation.expectedReturn}% annuo</p>
            <p style="margin: 6px 0;"><strong>Tasso Inflazione:</strong> ${simulation.inflationRate}% annuo</p>
          </div>
        </div>

        <div style="background: #EFF6FF; padding: 25px; border-radius: 12px; border-left: 5px solid #3B82F6;">
          <h3 style="color: #3B82F6; margin: 0 0 18px 0; font-weight: 600; font-size: 18px;">🎯 Risultati Finali</h3>
          <div style="font-size: 14px; line-height: 2;">
            <p style="margin: 6px 0;"><strong>Valore Finale:</strong> <span style="color: #059669; font-weight: bold; font-size: 16px;">${formatCurrency(result.finalValue)}</span></p>
            <p style="margin: 6px 0;"><strong>Totale Investito:</strong> ${formatCurrency(result.totalInvested)}</p>
            <p style="margin: 6px 0;"><strong>Guadagno Totale:</strong> <span style="color: #059669; font-weight: bold;">${formatCurrency(result.totalGain)}</span></p>
            <p style="margin: 6px 0;"><strong>Rendimento Totale:</strong> <span style="color: #059669; font-weight: bold;">+${gainPercentage.toFixed(1)}%</span></p>
            <p style="margin: 6px 0;"><strong>Moltiplicatore:</strong> <span style="color: #3B82F6; font-weight: bold;">${multiplier.toFixed(1)}x</span></p>
          </div>
        </div>
      </div>

      <!-- Grafico a torta semplificato -->
      <div style="background: #FAFAFA; padding: 25px; border-radius: 12px; margin-bottom: 35px; text-align: center;">
        <h3 style="color: #374151; margin: 0 0 20px 0; font-weight: 600; font-size: 18px;">🥧 Composizione del Patrimonio Finale</h3>
        <div style="display: flex; justify-content: center; align-items: center; gap: 40px;">
          <!-- Rappresentazione visiva semplice -->
          <div style="display: flex; flex-direction: column; align-items: center;">
            <div style="width: 120px; height: 120px; border-radius: 50%; background: conic-gradient(#059669 0% ${gainPercentage2}%, #E5E7EB ${gainPercentage2}% 100%); margin-bottom: 15px; position: relative;">
              <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); font-weight: bold; font-size: 14px; color: #374151;">
                ${multiplier.toFixed(1)}x
              </div>
            </div>
          </div>
          <div style="text-align: left;">
            <div style="margin-bottom: 12px;">
              <span style="display: inline-block; width: 20px; height: 20px; background: #E5E7EB; border-radius: 3px; margin-right: 10px; vertical-align: middle;"></span>
              <span style="font-size: 14px;"><strong>Capitale investito:</strong> ${formatCurrency(result.totalInvested)} (${investedPercentage.toFixed(0)}%)</span>
            </div>
            <div>
              <span style="display: inline-block; width: 20px; height: 20px; background: #059669; border-radius: 3px; margin-right: 10px; vertical-align: middle;"></span>
              <span style="font-size: 14px;"><strong>Guadagni generati:</strong> ${formatCurrency(result.totalGain)} (${gainPercentage2.toFixed(0)}%)</span>
            </div>
          </div>
        </div>
      </div>

      <div style="margin-bottom: 35px;">
        <h3 style="color: #374151; margin-bottom: 20px; font-weight: 600; font-size: 18px;">📈 Evoluzione Completa (${result.yearlyBreakdown.length} anni)</h3>
        <div style="overflow-x: auto;">
          <table style="width: 100%; border-collapse: collapse; font-size: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
            <thead>
              <tr style="background: #374151; color: white;">
                <th style="padding: 12px 10px; text-align: left; font-weight: 600;">Anno</th>
                <th style="padding: 12px 10px; text-align: right; font-weight: 600;">Investito Totale</th>
                <th style="padding: 12px 10px; text-align: right; font-weight: 600;">Valore Portfolio</th>
                <th style="padding: 12px 10px; text-align: right; font-weight: 600;">Guadagno</th>
              </tr>
            </thead>
            <tbody>
              ${result.yearlyBreakdown.map((year, index) => {
                const totalGainUpToYear = year.value - year.invested;
                return `
                <tr style="${index % 2 === 0 ? 'background: #F8FAFC;' : 'background: white;'}">
                  <td style="padding: 10px; font-weight: 500; color: #374151;">${year.year}</td>
                  <td style="padding: 10px; text-align: right; color: #6B7280;">${formatCurrency(year.invested)}</td>
                  <td style="padding: 10px; text-align: right; font-weight: 500; color: #374151;">${formatCurrency(year.value)}</td>
                  <td style="padding: 10px; text-align: right; color: ${totalGainUpToYear > 0 ? '#059669' : '#DC2626'}; font-weight: 500;">
                    ${totalGainUpToYear > 0 ? '+' : ''}${formatCurrency(totalGainUpToYear)}
                  </td>
                </tr>
              `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div style="background: #F0F9FF; padding: 25px; border-radius: 12px; margin-bottom: 25px;">
        <h3 style="color: #0369A1; margin: 0 0 18px 0; font-weight: 600; font-size: 18px;">💡 Insights Chiave</h3>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; font-size: 14px;">
          <ul style="margin: 0; padding-left: 20px; line-height: 1.8;">
            <li style="margin-bottom: 8px;"><strong>Interesse composto:</strong> Il ${compoundPower.toFixed(1)}% del valore finale deriva dai rendimenti.</li>
            <li style="margin-bottom: 8px;"><strong>Crescita mensile:</strong> ${formatCurrency(monthlyAvgGain)} di guadagno medio al mese.</li>
          </ul>
          <ul style="margin: 0; padding-left: 20px; line-height: 1.8;">
            <li style="margin-bottom: 8px;"><strong>Moltiplicatore:</strong> Ogni euro investito diventa ${multiplier.toFixed(1)} euro.</li>
            <li style="margin-bottom: 8px;"><strong>Disciplina premiata:</strong> La costanza genera ${((result.totalGain/result.totalInvested)*100).toFixed(0)}% di guadagni extra.</li>
          </ul>
        </div>
      </div>

      <div style="background: #FEFCE8; padding: 25px; border-radius: 12px; border-left: 5px solid #EAB308; margin-bottom: 25px;">
        <h3 style="color: #A16207; margin: 0 0 18px 0; font-weight: 600; font-size: 18px;">⚡ Riepilogo Investimento</h3>
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; font-size: 14px; text-align: center;">
          <div style="background: white; padding: 15px; border-radius: 8px;">
            <div style="font-weight: bold; color: #A16207; margin-bottom: 5px;">Versamenti</div>
            <div style="font-size: 16px; font-weight: bold;">${formatCurrency(result.totalInvested)}</div>
            <div style="font-size: 12px; color: #6B7280;">${formatCurrency(simulation.monthlyAmount)}/mese × ${simulation.duration} anni</div>
          </div>
          <div style="background: white; padding: 15px; border-radius: 8px;">
            <div style="font-weight: bold; color: #059669; margin-bottom: 5px;">Guadagni</div>
            <div style="font-size: 16px; font-weight: bold; color: #059669;">+${formatCurrency(result.totalGain)}</div>
            <div style="font-size: 12px; color: #6B7280;">Interesse composto al ${simulation.expectedReturn}%</div>
          </div>
          <div style="background: white; padding: 15px; border-radius: 8px;">
            <div style="font-weight: bold; color: #3B82F6; margin-bottom: 5px;">Risultato</div>
            <div style="font-size: 18px; font-weight: bold; color: #3B82F6;">${formatCurrency(result.finalValue)}</div>
            <div style="font-size: 12px; color: #6B7280;">Patrimonio finale</div>
          </div>
        </div>
      </div>

      <div style="text-align: center; margin-top: 35px; padding-top: 25px; border-top: 2px solid #E5E7EB;">
        <p style="color: #6B7280; font-style: italic; margin-bottom: 8px; font-size: 17px; font-weight: 500;">
          "La pazienza trasforma piccole somme in grandi patrimoni."
        </p>
        <p style="color: #9CA3AF; font-size: 13px; margin: 8px 0;">
          Pac-Zen - Investi con calma, cresci con costanza
        </p>
      </div>

      <div style="margin-top: 30px; padding: 20px; background: #FEF3C7; border-radius: 12px; border-left: 5px solid #F59E0B;">
        <p style="color: #92400E; font-size: 11px; margin: 0; line-height: 1.6;">
          <strong>⚠️ Avvertenza Importante:</strong> Questa simulazione è puramente educativa e non costituisce consulenza finanziaria. 
          I rendimenti passati non garantiscono risultati futuri. Le performance degli investimenti possono variare significativamente 
          e comportare perdite di capitale. I calcoli sono basati su assunzioni teoriche che potrebbero non riflettere le condizioni 
          reali del mercato, inclusa la volatilità, le commissioni, le tasse e altri fattori economici. 
          Prima di qualsiasi decisione d'investimento, consulta sempre un consulente finanziario qualificato che possa valutare 
          la tua situazione specifica, i tuoi obiettivi e la tua tolleranza al rischio.
        </p>
      </div>
    `;

    document.body.appendChild(tempDiv);

    // Aspetta che il DOM sia renderizzato
    await new Promise(resolve => setTimeout(resolve, 150));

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
    const imgWidth = pdfWidth - 16; // Margini laterali
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    
    let yPosition = 8; // Margine superiore
    let remainingHeight = imgHeight;
    let pageCount = 1;

    // Aggiungi immagine con gestione pagine
    while (remainingHeight > 0) {
      const pageContentHeight = Math.min(remainingHeight, pdfHeight - 16);
      
      pdf.addImage(
        imgData, 
        'PNG', 
        8, // Margine sinistro
        yPosition, 
        imgWidth, 
        imgHeight,
        undefined,
        'FAST'
      );

      remainingHeight -= (pdfHeight - 16);
      
      if (remainingHeight > 0) {
        pdf.addPage();
        pageCount++;
        yPosition = -(pdfHeight - 16) * (pageCount - 1);
      }
    }

    // Nome file più descrittivo e organizzato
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
