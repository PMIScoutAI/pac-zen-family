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
    tempDiv.style.width = '800px';
    tempDiv.style.backgroundColor = 'white';
    tempDiv.style.padding = '40px';
    tempDiv.style.fontFamily = 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    tempDiv.style.lineHeight = '1.5';
    tempDiv.style.color = '#1F2937';
    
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

    // Crea SVG grafico a torta più affidabile
    const createPieChartSVG = (gainPercent: number) => {
      const radius = 50;
      const centerX = 60;
      const centerY = 60;
      const circumference = 2 * Math.PI * radius;
      const gainOffset = circumference - (gainPercent / 100) * circumference;
      
      return `
        <svg width="120" height="120" viewBox="0 0 120 120" style="transform: rotate(-90deg);">
          <!-- Background circle -->
          <circle cx="${centerX}" cy="${centerY}" r="${radius}" fill="#F3F4F6" stroke="#E5E7EB" stroke-width="2"/>
          <!-- Gain circle -->
          <circle cx="${centerX}" cy="${centerY}" r="${radius}" fill="none" stroke="#10B981" stroke-width="8" 
                  stroke-dasharray="${circumference}" stroke-dashoffset="${gainOffset}" stroke-linecap="round"/>
          <!-- Center text -->
          <text x="${centerX}" y="${centerY}" text-anchor="middle" dominant-baseline="middle" 
                font-size="16" font-weight="bold" fill="#374151" transform="rotate(90 ${centerX} ${centerY})">
            ${multiplier.toFixed(1)}x
          </text>
        </svg>
      `;
    };

    tempDiv.innerHTML = `
      <!-- Header con logo -->
      <div style="text-align: center; margin-bottom: 45px; padding-bottom: 20px; border-bottom: 3px solid #E5E7EB;">
        <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 15px;">
          <img src="${logoBase64}" alt="Pac-Zen" style="width: 48px; height: 48px; margin-right: 15px;"/>
          <div>
            <h1 style="color: #059669; font-size: 36px; margin: 0; font-weight: 700; letter-spacing: -0.5px;">Pac-Zen</h1>
            <p style="color: #6B7280; font-size: 14px; margin: 2px 0 0 0;">paczen.antoniozennaro.it</p>
          </div>
        </div>
        <h2 style="color: #374151; font-size: 24px; margin: 10px 0 5px 0; font-weight: 600;">${simulation.name}</h2>
        <p style="color: #9CA3AF; font-size: 15px; margin: 0;">Simulazione generata il ${formatDate(new Date())}</p>
      </div>

      <!-- Sezione parametri e risultati -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 40px;">
        <div style="background: linear-gradient(135deg, #ECFDF5 0%, #F0FDF4 100%); padding: 28px; border-radius: 16px; border: 1px solid #D1FAE5; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
          <h3 style="color: #047857; margin: 0 0 20px 0; font-weight: 700; font-size: 18px; display: flex; align-items: center;">
            <span style="background: #10B981; color: white; border-radius: 8px; padding: 6px; margin-right: 10px; font-size: 16px;">📊</span>
            Parametri Simulazione
          </h3>
          <div style="font-size: 15px; line-height: 2.2; color: #374151;">
            <div style="display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px solid #D1FAE5;">
              <strong>Strategia:</strong> <span>${simulation.strategy.charAt(0).toUpperCase() + simulation.strategy.slice(1)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px solid #D1FAE5;">
              <strong>Capitale Iniziale:</strong> <span>${formatCurrency(simulation.initialAmount)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px solid #D1FAE5;">
              <strong>Versamento Mensile:</strong> <span style="font-weight: 600;">${formatCurrency(simulation.monthlyAmount)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px solid #D1FAE5;">
              <strong>Durata:</strong> <span>${simulation.duration} anni</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px solid #D1FAE5;">
              <strong>Rendimento Atteso:</strong> <span>${simulation.expectedReturn}% annuo</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 4px 0;">
              <strong>Tasso Inflazione:</strong> <span>${simulation.inflationRate}% annuo</span>
            </div>
          </div>
        </div>

        <div style="background: linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%); padding: 28px; border-radius: 16px; border: 1px solid #BFDBFE; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
          <h3 style="color: #1D4ED8; margin: 0 0 20px 0; font-weight: 700; font-size: 18px; display: flex; align-items: center;">
            <span style="background: #3B82F6; color: white; border-radius: 8px; padding: 6px; margin-right: 10px; font-size: 16px;">🎯</span>
            Risultati Finali (Netti)
          </h3>
          <div style="font-size: 15px; line-height: 2.2; color: #374151;">
            <div style="display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px solid #BFDBFE;">
              <strong>Valore Finale Netto:</strong> <span style="color: #059669; font-weight: 700; font-size: 17px;">${formatCurrency(result.finalValue)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px solid #BFDBFE;">
              <strong>Valore Lordo:</strong> <span style="color: #6B7280;">${formatCurrency(result.finalValueGross)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px solid #BFDBFE;">
              <strong>Tasse (26%):</strong> <span style="color: #F59E0B;">-${formatCurrency(result.taxAmount)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px solid #BFDBFE;">
              <strong>Totale Investito:</strong> <span>${formatCurrency(result.totalInvested)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px solid #BFDBFE;">
              <strong>Guadagno Netto:</strong> <span style="color: #059669; font-weight: 700;">+${formatCurrency(result.totalGain)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 4px 0;">
              <strong>Rendimento Netto:</strong> <span style="color: #059669; font-weight: 700;">+${((result.totalGain / result.totalInvested) * 100).toFixed(1)}%</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Grafico a torta migliorato -->
      <div style="background: #FAFAFA; padding: 30px; border-radius: 16px; margin-bottom: 40px; border: 1px solid #E5E7EB;">
        <h3 style="color: #374151; margin: 0 0 25px 0; font-weight: 700; font-size: 20px; text-align: center;">
          🥧 Composizione del Patrimonio Finale
        </h3>
        <div style="display: flex; justify-content: center; align-items: center; gap: 50px;">
          <div style="text-align: center;">
            ${createPieChartSVG(gainPercentage2)}
          </div>
          <div style="text-align: left; font-size: 16px;">
            <div style="margin-bottom: 15px; display: flex; align-items: center;">
              <span style="display: inline-block; width: 24px; height: 24px; background: #F3F4F6; border: 2px solid #E5E7EB; border-radius: 6px; margin-right: 12px;"></span>
              <span><strong>Capitale investito:</strong> ${formatCurrency(result.totalInvested)} <span style="color: #6B7280;">(${investedPercentage.toFixed(0)}%)</span></span>
            </div>
            <div style="display: flex; align-items: center;">
              <span style="display: inline-block; width: 24px; height: 24px; background: #10B981; border-radius: 6px; margin-right: 12px;"></span>
              <span><strong>Guadagni netti:</strong> ${formatCurrency(result.totalGain)} <span style="color: #6B7280;">(${gainPercentage2.toFixed(0)}%)</span></span>
            </div>
            <div style="margin-top: 15px; padding: 15px; background: #EFF6FF; border-radius: 10px; border-left: 4px solid #3B82F6;">
              <div style="font-size: 14px; color: #1E40AF;"><strong>Ogni euro investito è diventato ${multiplier.toFixed(1)} euro (al netto delle tasse)</strong></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Tabella evoluzione -->
      <div style="margin-bottom: 40px;">
        <h3 style="color: #374151; margin-bottom: 20px; font-weight: 700; font-size: 20px;">
          📈 Evoluzione Completa (${result.yearlyBreakdown.length} anni)
        </h3>
        <div style="overflow-x: auto; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
          <table style="width: 100%; border-collapse: collapse; font-size: 13px; background: white;">
            <thead>
              <tr style="background: linear-gradient(135deg, #374151 0%, #4B5563 100%); color: white;">
                <th style="padding: 16px 12px; text-align: center; font-weight: 700; font-size: 14px;">Anno</th>
                <th style="padding: 16px 12px; text-align: right; font-weight: 700; font-size: 14px;">Investito Totale</th>
                <th style="padding: 16px 12px; text-align: right; font-weight: 700; font-size: 14px;">Valore Netto</th>
                <th style="padding: 16px 12px; text-align: right; font-weight: 700; font-size: 14px;">Guadagno Netto</th>
              </tr>
            </thead>
            <tbody>
              ${result.yearlyBreakdown.map((year, index) => {
                const totalGainUpToYear = year.value - year.invested;
                const isPositive = totalGainUpToYear > 0;
                return `
                <tr style="${index % 2 === 0 ? 'background: #F9FAFB;' : 'background: white;'} transition: background-color 0.2s;">
                  <td style="padding: 12px; text-align: center; font-weight: 600; color: #374151; border-bottom: 1px solid #E5E7EB;">${year.year}</td>
                  <td style="padding: 12px; text-align: right; color: #6B7280; border-bottom: 1px solid #E5E7EB;">${formatCurrency(year.invested)}</td>
                  <td style="padding: 12px; text-align: right; font-weight: 600; color: #374151; border-bottom: 1px solid #E5E7EB;">${formatCurrency(year.value)}</td>
                  <td style="padding: 12px; text-align: right; font-weight: 600; color: ${isPositive ? '#10B981' : '#EF4444'}; border-bottom: 1px solid #E5E7EB;">
                    ${isPositive ? '+' : ''}${formatCurrency(totalGainUpToYear)}
                  </td>
                </tr>
              `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Insights e riepilogo -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 40px;">
        <div style="background: linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%); padding: 25px; border-radius: 16px; border: 1px solid #BAE6FD;">
          <h3 style="color: #0369A1; margin: 0 0 18px 0; font-weight: 700; font-size: 18px;">💡 Insights Chiave</h3>
          <ul style="margin: 0; padding-left: 20px; line-height: 2; font-size: 14px; color: #374151;">
            <li style="margin-bottom: 10px;"><strong>Interesse composto:</strong> Il potere della crescita esponenziale aumenta il capitale nel tempo.</li>
            <li style="margin-bottom: 10px;"><strong>Crescita netta:</strong> ${formatCurrency(result.totalGain)} di guadagno netto dopo tasse.</li>
            <li style="margin-bottom: 10px;"><strong>Efficienza fiscale:</strong> Le tasse (26%) si pagano solo sul guadagno, non sul capitale investito.</li>
            <li><strong>Disciplina premiata:</strong> La costanza genera il ${((result.totalGain/result.totalInvested)*100).toFixed(0)}% di guadagni netti extra.</li>
          </ul>
        </div>

        <div style="background: linear-gradient(135deg, #FEFCE8 0%, #FEF3C7 100%); padding: 25px; border-radius: 16px; border: 1px solid #FDE68A;">
          <h3 style="color: #A16207; margin: 0 0 18px 0; font-weight: 700; font-size: 18px;">⚡ Riepilogo</h3>
          <div style="display: grid; grid-template-columns: 1fr; gap: 12px; font-size: 14px;">
            <div style="background: white; padding: 12px; border-radius: 10px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);">
              <span style="font-weight: 600; color: #92400E;">Totale versato:</span>
              <span style="font-weight: 700; color: #374151;">${formatCurrency(result.totalInvested)}</span>
            </div>
            <div style="background: white; padding: 12px; border-radius: 10px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);">
              <span style="font-weight: 600; color: #92400E;">Guadagno netto:</span>
              <span style="font-weight: 700; color: #10B981;">+${formatCurrency(result.totalGain)}</span>
            </div>
            <div style="background: white; padding: 12px; border-radius: 10px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);">
              <span style="font-weight: 600; color: #92400E;">Tasse pagate:</span>
              <span style="font-weight: 700; color: #F59E0B;">-${formatCurrency(result.taxAmount)}</span>
            </div>
            <div style="background: white; padding: 12px; border-radius: 10px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);">
              <span style="font-weight: 600; color: #92400E;">Patrimonio netto:</span>
              <span style="font-weight: 700; color: #1D4ED8; font-size: 16px;">${formatCurrency(result.finalValue)}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer con citazione e branding -->
      <div style="text-align: center; margin-top: 40px; padding-top: 30px; border-top: 2px solid #E5E7EB;">
        <p style="color: #6B7280; font-style: italic; margin-bottom: 15px; font-size: 18px; font-weight: 500;">
          "La pazienza trasforma piccole somme in grandi patrimoni."
        </p>
        <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 20px;">
          <img src="${logoBase64}" alt="Pac-Zen" style="width: 24px; height: 24px; margin-right: 8px;"/>
          <div>
            <p style="color: #374151; font-size: 14px; margin: 0; font-weight: 600;">Pac-Zen</p>
            <p style="color: #9CA3AF; font-size: 12px; margin: 0;">Investi con calma, cresci con costanza</p>
          </div>
        </div>
        <p style="color: #3B82F6; font-size: 14px; margin: 10px 0; font-weight: 500;">
          🌐 Visita paczen.antoniozennaro.it per altre simulazioni
        </p>
      </div>

      <!-- Disclaimer rafforzato con sezione fiscale -->
      <div style="margin-top: 35px; padding: 25px; background: linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%); border-radius: 12px; border-left: 6px solid #F59E0B; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
        <p style="color: #92400E; font-size: 12px; margin: 0; line-height: 1.7; font-weight: 500;">
          <strong>⚠️ Avvertenze Importanti:</strong><br/><br/>
          <strong>Fiscalità:</strong> I valori mostrati includono la tassazione italiana del 26% sul capital gain. 
          Le tasse sono calcolate sulla differenza tra valore finale e capitale investito. Questa è una stima 
          indicativa basata sulla normativa fiscale italiana vigente.<br/><br/>
          <strong>Simulazione:</strong> Questa simulazione è puramente educativa e non costituisce consulenza finanziaria. 
          I rendimenti passati non garantiscono risultati futuri. Le performance degli investimenti possono variare 
          significativamente e comportare perdite di capitale. I calcoli sono basati su assunzioni teoriche che potrebbero 
          non riflettere le condizioni reali del mercato, inclusa la volatilità, le commissioni e altri fattori economici.<br/><br/>
          <strong>Consulenza:</strong> Prima di qualsiasi decisione d'investimento, consulta sempre un consulente 
          finanziario qualificato e un commercialista che possano valutare la tua situazione specifica, i tuoi obiettivi 
          e la tua tolleranza al rischio.
        </p>
      </div>
    `;

    document.body.appendChild(tempDiv);

    // Aspetta che il DOM sia renderizzato
    await new Promise(resolve => setTimeout(resolve, 200));

    // Genera il canvas dal contenuto HTML con opzioni ottimizzate
    const canvas = await html2canvas(tempDiv, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      removeContainer: true,
      logging: false,
      width: tempDiv.scrollWidth,
      height: tempDiv.scrollHeight,
      ignoreElements: (element) => {
        // Ignora elementi problematici
        return element.tagName === 'SCRIPT' || element.tagName === 'STYLE';
      }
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
