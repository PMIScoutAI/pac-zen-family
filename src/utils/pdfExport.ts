import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { SimulationResult, PACSimulation } from '../types/simulation.types';

export const exportToPDF = async (simulation: PACSimulation, result: SimulationResult) => {
  try {
    // Leggi il logo dal file
    const logoResponse = await fetch('/favicon.png');
    const logoBlob = await logoResponse.blob();
    const logoBase64 = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result);
      };
      reader.readAsDataURL(logoBlob);
    });

    // Crea un elemento temporaneo per il contenuto PDF
    const tempDiv = document.createElement('div');
    tempDiv.style.position = 'absolute';
    tempDiv.style.left = '-9999px';
    tempDiv.style.width = '794px'; // A4 width in pixels at 96 DPI
    tempDiv.style.backgroundColor = '#F8FAFC';
    tempDiv.style.padding = '40px';
    tempDiv.style.fontFamily = 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    tempDiv.style.color = '#1E293B';
    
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
    const multiplier = result.finalValue / result.totalInvested;
    
    // Prepara dati per il grafico
    const maxYears = Math.min(result.yearlyBreakdown.length, 17);
    const step = Math.ceil(maxYears / 9);
    const chartYears = [];
    for (let i = 0; i < maxYears; i += step) {
      chartYears.push(result.yearlyBreakdown[i]);
    }
    if (chartYears[chartYears.length - 1]?.year !== result.yearlyBreakdown[maxYears - 1]?.year) {
      chartYears.push(result.yearlyBreakdown[maxYears - 1]);
    }

    const maxValue = Math.max(...chartYears.map(y => y.value));
    const maxInvested = Math.max(...chartYears.map(y => y.invested));

    // Genera SVG del grafico a barre
    const createBarChartSVG = () => {
      const width = 680;
      const height = 240;
      const padding = { top: 40, right: 20, bottom: 40, left: 20 };
      const chartWidth = width - padding.left - padding.right;
      const chartHeight = height - padding.top - padding.bottom;
      const barWidth = chartWidth / chartYears.length;
      const barGap = barWidth * 0.2;
      const actualBarWidth = barWidth - barGap;

      const bars = chartYears.map((year, i) => {
        const x = padding.left + i * barWidth + barGap / 2;
        const investedHeight = (year.invested / maxValue) * chartHeight;
        const totalHeight = (year.value / maxValue) * chartHeight;
        const gainHeight = totalHeight - investedHeight;
        const yInvested = padding.top + chartHeight - investedHeight;
        const yGain = yInvested - gainHeight;

        return `
          ${gainHeight > 0 ? `<rect x="${x}" y="${yGain}" width="${actualBarWidth}" height="${gainHeight}" fill="#10B981" rx="2"/>` : ''}
          <rect x="${x}" y="${yInvested}" width="${actualBarWidth}" height="${investedHeight}" fill="#94A3B8" rx="2"/>
          ${year.value > 1000 ? `<text x="${x + actualBarWidth / 2}" y="${yGain - 8}" text-anchor="middle" font-size="11" font-weight="600" fill="#475569">${(year.value / 1000).toFixed(1)}k</text>` : ''}
          <text x="${x + actualBarWidth / 2}" y="${height - padding.bottom + 20}" text-anchor="middle" font-size="11" font-weight="600" fill="#64748B">${year.year === 0 ? 'Start' : year.year + 'a'}</text>
        `;
      }).join('');

      return `
        <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <style>
              text { font-family: system-ui, -apple-system, sans-serif; }
            </style>
          </defs>
          ${bars}
        </svg>
      `;
    };

    tempDiv.innerHTML = `
      <!-- Header compatto -->
      <div style="display: flex; align-items: flex-end; justify-content: space-between; margin-bottom: 24px;">
        <div>
          <div style="color: #10B981; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px;">Piano di Accumulo</div>
          <h1 style="font-size: 48px; font-weight: 900; margin: 0; color: #0F172A; letter-spacing: -0.02em;">Pac-Zen</h1>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 10px; text-transform: uppercase; color: #94A3B8; margin-bottom: 2px;">Simulazione</div>
          <div style="font-size: 12px; font-weight: 600; color: #475569;">${formatDate(new Date())}</div>
        </div>
      </div>

      <!-- Hero Card Grande -->
      <div style="background: linear-gradient(135deg, #10B981 0%, #059669 100%); border-radius: 16px; padding: 32px; color: white; box-shadow: 0 10px 25px -5px rgba(16, 185, 129, 0.3); margin-bottom: 24px;">
        <div style="display: flex; align-items: flex-start; justify-content: space-between;">
          <div style="flex: 1;">
            <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; opacity: 0.9; margin-bottom: 8px; font-weight: 600;">Valore Finale del Tuo Investimento</div>
            <div style="font-size: 64px; font-weight: 900; margin-bottom: 16px; letter-spacing: -0.02em; line-height: 1;">${formatCurrency(result.finalValue)}</div>
            <div style="display: flex; gap: 24px; font-size: 14px;">
              <div>
                <div style="opacity: 0.8; font-size: 11px; margin-bottom: 4px;">Investiti</div>
                <div style="font-size: 20px; font-weight: 700;">${formatCurrency(result.totalInvested)}</div>
              </div>
              <div style="width: 1px; background: rgba(255,255,255,0.3);"></div>
              <div>
                <div style="opacity: 0.8; font-size: 11px; margin-bottom: 4px;">Guadagno netto</div>
                <div style="font-size: 20px; font-weight: 700;">+${formatCurrency(result.totalGain)}</div>
              </div>
              <div style="width: 1px; background: rgba(255,255,255,0.3);"></div>
              <div>
                <div style="opacity: 0.8; font-size: 11px; margin-bottom: 4px;">Rendimento</div>
                <div style="font-size: 20px; font-weight: 700;">+${gainPercentage.toFixed(1)}%</div>
              </div>
            </div>
          </div>
          <div style="background: rgba(255,255,255,0.2); backdrop-filter: blur(10px); border-radius: 12px; padding: 20px 28px; text-align: center;">
            <div style="font-size: 56px; font-weight: 900; line-height: 1;">${simulation.duration}</div>
            <div style="font-size: 12px; font-weight: 600; opacity: 0.9; margin-top: 4px;">anni</div>
          </div>
        </div>
      </div>

      <!-- Grafico a Barre -->
      <div style="background: white; border-radius: 16px; padding: 24px; margin-bottom: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px;">
          <h3 style="font-size: 18px; font-weight: 700; margin: 0; color: #0F172A;">📊 Crescita del Patrimonio</h3>
          <div style="display: flex; gap: 16px; font-size: 11px;">
            <div style="display: flex; align-items: center; gap: 6px;">
              <div style="width: 12px; height: 12px; background: #94A3B8; border-radius: 2px;"></div>
              <span style="color: #64748B;">Capitale Investito</span>
            </div>
            <div style="display: flex; align-items: center; gap: 6px;">
              <div style="width: 12px; height: 12px; background: #10B981; border-radius: 2px;"></div>
              <span style="color: #64748B;">Guadagni</span>
            </div>
          </div>
        </div>
        ${createBarChartSVG()}
      </div>

      <!-- 3 Card Info -->
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 24px;">
        <!-- Parametri -->
        <div style="background: white; border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
          <div style="display: flex; align-items: center; gap: 8px; padding-bottom: 12px; margin-bottom: 12px; border-bottom: 2px solid #E2E8F0;">
            <div style="width: 20px; height: 20px; background: #3B82F6; border-radius: 6px; display: flex; align-items: center; justify-content: center; color: white; font-size: 12px; font-weight: 700;">⏱</div>
            <h4 style="font-size: 14px; font-weight: 700; margin: 0; color: #0F172A;">Parametri</h4>
          </div>
          <div style="font-size: 12px; line-height: 1.8;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
              <span style="color: #64748B;">Strategia</span>
              <span style="font-weight: 600; color: #1E293B;">${simulation.strategy.charAt(0).toUpperCase() + simulation.strategy.slice(1)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
              <span style="color: #64748B;">Capitale iniziale</span>
              <span style="font-weight: 600; color: #1E293B;">${formatCurrency(simulation.initialAmount)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
              <span style="color: #64748B;">Mensile</span>
              <span style="font-weight: 600; color: #1E293B;">${formatCurrency(simulation.monthlyAmount)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
              <span style="color: #64748B;">Rendimento</span>
              <span style="font-weight: 600; color: #1E293B;">${simulation.expectedReturn}%/anno</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="color: #64748B;">Inflazione</span>
              <span style="font-weight: 600; color: #1E293B;">${simulation.inflationRate}%/anno</span>
            </div>
          </div>
        </div>

        <!-- Breakdown -->
        <div style="background: white; border-radius: 12px; padding: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
          <div style="display: flex; align-items: center; gap: 8px; padding-bottom: 12px; margin-bottom: 12px; border-bottom: 2px solid #E2E8F0;">
            <div style="width: 20px; height: 20px; background: #8B5CF6; border-radius: 6px; display: flex; align-items: center; justify-content: center; color: white; font-size: 12px; font-weight: 700;">💰</div>
            <h4 style="font-size: 14px; font-weight: 700; margin: 0; color: #0F172A;">Breakdown</h4>
          </div>
          <div style="font-size: 12px; line-height: 1.8;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
              <span style="color: #64748B;">Totale versato</span>
              <span style="font-weight: 600; color: #1E293B;">${formatCurrency(result.totalInvested)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
              <span style="color: #64748B;">Valore lordo</span>
              <span style="font-weight: 600; color: #1E293B;">${formatCurrency(result.finalValueGross)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
              <span style="color: #64748B;">Tasse (26%)</span>
              <span style="font-weight: 600; color: #DC2626;">-${formatCurrency(result.taxAmount)}</span>
            </div>
            <div style="height: 1px; background: #E2E8F0; margin: 8px 0;"></div>
            <div style="display: flex; justify-content: space-between; align-items: center; background: #ECFDF5; padding: 8px; border-radius: 6px; margin: -4px;">
              <span style="font-weight: 700; color: #065F46; font-size: 11px;">Netto finale</span>
              <span style="font-weight: 700; color: #10B981; font-size: 16px;">${formatCurrency(result.finalValue)}</span>
            </div>
          </div>
        </div>

        <!-- Key Insights -->
        <div style="background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%); border-radius: 12px; padding: 20px; color: white; box-shadow: 0 4px 14px -2px rgba(59, 130, 246, 0.3);">
          <div style="display: flex; align-items: center; gap: 8px; padding-bottom: 12px; margin-bottom: 12px; border-bottom: 2px solid rgba(255,255,255,0.3);">
            <div style="width: 20px; height: 20px; background: rgba(255,255,255,0.3); border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700;">📈</div>
            <h4 style="font-size: 14px; font-weight: 700; margin: 0;">Insights</h4>
          </div>
          <div style="font-size: 11px; line-height: 1.6;">
            <div style="margin-bottom: 10px;">
              <div style="font-weight: 700; margin-bottom: 3px; font-size: 12px;">Interesse composto</div>
              <div style="opacity: 0.95; font-size: 10px;">Il potere della crescita esponenziale aumenta il capitale nel tempo</div>
            </div>
            <div style="margin-bottom: 10px;">
              <div style="font-weight: 700; margin-bottom: 3px; font-size: 12px;">Efficienza fiscale</div>
              <div style="opacity: 0.95; font-size: 10px;">Le tasse (26%) si pagano solo sul guadagno, non sul capitale</div>
            </div>
            <div>
              <div style="font-weight: 700; margin-bottom: 3px; font-size: 12px;">Disciplina premiata</div>
              <div style="opacity: 0.95; font-size: 10px;">La costanza genera il ${gainPercentage.toFixed(0)}% di guadagni netti extra</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Tabella Dettagliata -->
      <div style="background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1); margin-bottom: 24px;">
        <div style="background: #1E293B; color: white; padding: 16px 20px;">
          <h3 style="font-size: 16px; font-weight: 700; margin: 0;">Evoluzione Anno per Anno</h3>
        </div>
        <div style="overflow-x: auto;">
          <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
            <thead>
              <tr style="background: #F1F5F9; border-bottom: 2px solid #E2E8F0;">
                <th style="padding: 12px; text-align: left; font-weight: 700; color: #475569;">Anno</th>
                <th style="padding: 12px; text-align: right; font-weight: 700; color: #475569;">Investito Totale</th>
                <th style="padding: 12px; text-align: right; font-weight: 700; color: #475569;">Valore Netto</th>
                <th style="padding: 12px; text-align: right; font-weight: 700; color: #475569;">Guadagno Netto</th>
              </tr>
            </thead>
            <tbody>
              ${result.yearlyBreakdown.map((year, index) => {
                const totalGainUpToYear = year.value - year.invested;
                const isPositive = totalGainUpToYear > 0;
                // Mostra solo anni selezionati per compattezza
                if (index % Math.ceil(result.yearlyBreakdown.length / 12) !== 0 && index !== result.yearlyBreakdown.length - 1) {
                  return '';
                }
                return `
                <tr style="border-bottom: 1px solid #F1F5F9; ${index % 2 === 0 ? 'background: white;' : 'background: #FAFAFA;'}">
                  <td style="padding: 10px 12px; font-weight: 700; color: #0F172A;">${year.year}</td>
                  <td style="padding: 10px 12px; text-align: right; color: #64748B;">${formatCurrency(year.invested)}</td>
                  <td style="padding: 10px 12px; text-align: right; font-weight: 600; color: #0F172A;">${formatCurrency(year.value)}</td>
                  <td style="padding: 10px 12px; text-align: right; font-weight: 700; color: ${isPositive ? '#10B981' : '#DC2626'};">
                    ${isPositive ? '+' : ''}${formatCurrency(totalGainUpToYear)}
                  </td>
                </tr>
              `;
              }).join('')}
            </tbody>
          </table>
        </div>
        <div style="background: #F8FAFC; padding: 12px 20px; border-top: 1px solid #E2E8F0; font-size: 10px; color: #64748B;">
          ℹ️ Tabella compatta - Mostra milestone principali
        </div>
      </div>

      <!-- Footer -->
      <div style="text-align: center; padding-top: 20px;">
        <p style="color: #64748B; font-style: italic; margin-bottom: 12px; font-size: 16px; font-weight: 500;">
          "La pazienza trasforma piccole somme in grandi patrimoni."
        </p>
        <p style="color: #94A3B8; font-size: 10px; margin: 0;">Pac-Zen • Investi con calma, cresci con costanza</p>
      </div>

      <!-- Disclaimer -->
      <div style="margin-top: 24px; padding: 20px; background: #FEF3C7; border-radius: 12px; border-left: 4px solid #F59E0B;">
        <p style="color: #92400E; font-size: 10px; margin: 0; line-height: 1.6; font-weight: 500;">
          <strong>⚠️ Avvertenze Importanti:</strong><br/>
          <strong>Fiscalità:</strong> I valori mostrati includono la tassazione italiana del 26% sul capital gain. 
          Le tasse sono calcolate sulla differenza tra valore finale e capitale investito. Questa è una stima 
          indicativa basata sulla normativa fiscale italiana vigente.<br/>
          <strong>Simulazione:</strong> Questa simulazione è puramente educativa e non costituisce consulenza finanziaria. 
          I rendimenti passati non garantiscono risultati futuri. Le performance degli investimenti possono variare 
          significativamente e comportare perdite di capitale.<br/>
          <strong>Consulenza:</strong> Prima di qualsiasi decisione d'investimento, consulta sempre un consulente 
          finanziario qualificato e un commercialista che possano valutare la tua situazione specifica.
        </p>
      </div>
    `;

    document.body.appendChild(tempDiv);

    // Aspetta che il DOM sia renderizzato
    await new Promise(resolve => setTimeout(resolve, 300));

    // Genera il canvas dal contenuto HTML con opzioni ottimizzate
    const canvas = await html2canvas(tempDiv, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#F8FAFC',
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

    // Nome file organizzato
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
    
    // Errore più specifico
    if (error.name === 'SecurityError') {
      throw new Error('Errore di sicurezza durante la generazione del PDF. Riprova.');
    } else if (error.message?.includes('html2canvas')) {
      throw new Error('Errore nella generazione dell\'immagine. Verifica che il browser supporti questa funzione.');
    } else if (error.message?.includes('fetch')) {
      throw new Error('Impossibile caricare il logo. Verifica la connessione e riprova.');
    } else {
      throw new Error('Impossibile generare il PDF. Riprova più tardi.');
    }
  }
};
