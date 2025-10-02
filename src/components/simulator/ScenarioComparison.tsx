// ============================================
// MODIFICHE DA APPLICARE A ScenarioComparison.tsx
// ============================================

// 1. CERCA QUESTA RIGA (circa riga 50-55):
// <h3 className="text-xl font-semibold text-slate-800 mb-2">
//   E se il mercato va diversamente?
// </h3>

// 2. SOSTITUISCI IL PARAGRAFO SOTTO CON:

<p className="text-slate-600 text-sm">
  Il tuo piano funziona in tutti gli scenari (valori netti dopo tasse)
</p>

// ============================================

// 3. CERCA QUESTA RIGA (circa riga 90-95):
// <div className="text-xs text-slate-600">
//   {index === 0 && 'Mercato difficile (-2%)'}
//   {index === 1 && 'Il tuo piano base'}
//   {index === 2 && 'Mercato favorevole (+2%)'}
// </div>

// 4. SOSTITUISCI CON (per aggiungere info sul netto):

<div className="text-xs text-slate-600">
  {index === 0 && 'Mercato difficile (-2%) - netto'}
  {index === 1 && 'Piano base - netto'}
  {index === 2 && 'Mercato favorevole (+2%) - netto'}
</div>

// ============================================

// 5. CERCA QUESTA SEZIONE (circa riga 180-200) DENTRO IL BLOCCO {showDetails}:
// <div className="bg-slate-50 rounded-lg p-4">
//   <h4 className="font-semibold text-slate-800 mb-3">Cosa Significa per Te</h4>

// 6. SOSTITUISCI TUTTO IL CONTENUTO DI QUEL <div> CON:

<div className="bg-slate-50 rounded-lg p-4">
  <h4 className="font-semibold text-slate-800 mb-3">Cosa Significa per Te</h4>
  <div className="space-y-3 text-sm">
    <div className="flex items-start">
      <div className="w-2 h-2 bg-emerald-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
      <p className="text-slate-600">
        <strong>Protezione:</strong> Anche nel caso peggiore, il tuo piano PAC mantiene e fa crescere i risparmi (valori netti).
      </p>
    </div>
    <div className="flex items-start">
      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
      <p className="text-slate-600">
        <strong>Potenziale:</strong> Con mercati favorevoli, potresti superare l'obiettivo anche al netto delle tasse.
      </p>
    </div>
    <div className="flex items-start">
      <div className="w-2 h-2 bg-amber-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
      <p className="text-slate-600">
        <strong>Tranquillità:</strong> La costanza nei versamenti riduce l'impatto della volatilità e delle tasse.
      </p>
    </div>
    <div className="flex items-start">
      <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
      <p className="text-slate-600">
        <strong>Tassazione:</strong> Tutti gli scenari includono già la tassazione del 26% sul guadagno, per darti valori realistici.
      </p>
    </div>
  </div>
</div>

// ============================================
// FINE MODIFICHE
// ============================================

// ISTRUZIONI:
// 1. Apri il file src/components/simulator/ScenarioComparison.tsx
// 2. Applica le 3 modifiche sopra indicate
// 3. Salva il file

// COSA CAMBIERÀ:
// - Testo aggiornato per chiarire che i valori sono netti
// - Labels degli scenari con "(netto)" 
// - Aggiunto punto sulle tasse nella sezione "Cosa Significa per Te"
