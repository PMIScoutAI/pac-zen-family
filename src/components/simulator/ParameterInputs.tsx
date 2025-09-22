// SOSTITUIRE la sezione "Mostra i parametri avanzati" nel file ParameterInputs.tsx
// Cerca questa riga: "// Mostra i parametri avanzati" e sostituisci tutto fino alla fine con questo:

  // Mostra i parametri avanzati
  return (
    <div className="space-y-6">
      {/* Back Button con RESET COMPLETO */}
      <button
        onClick={() => {
          setSelectedQuickGoal(null);
          setShowAdvanced(false);
          setChildAge(2);
          setTargetAge(18);
          setGoalAmount(30000);
          
          onUpdate({
            ...simulation,
            name: 'Piano per i Miei Figli',
            monthlyAmount: 250,
            duration: 16,
            strategy: 'moderato'
          });
          
          if (onAgeChange) {
            onAgeChange(2, 18, 30000, undefined);
          }
        }}
        className="text-sm text-slate-600 hover:text-slate-800 mb-4"
      >
        ← Torna alle opzioni rapide
      </button>

      {/* Back to Quick Start */}
      <button
        onClick={() => setShowQuickStart(true)}
        className="text-sm text-emerald-600 hover:text-emerald-800 mb-4 flex items-center"
      >
        <Zap className="w-4 h-4 mr-1" />
        ← Torna ai Profili Rapidi
      </button>

      {/* Simulation Name */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">
          Nome Piano
        </label>
        <input
          type="text"
          value={simulation.name}
          onChange={(e) => onUpdate({ ...simulation, name: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          placeholder="Es. Università Marco - Piano Famiglia"
        />
      </div>

      {/* NUOVO: Sezione Obiettivo Famiglia - I CONTROLLI CHE MANCAVANO! */}
      <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
          <Heart className="w-5 h-5 text-emerald-600 mr-2" />
          Obiettivo Famiglia
        </h3>
        
        {/* Età Figlio - AGGIUNTO */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              👶 Età Attuale Figlio
            </label>
            <div className="relative">
              <input
                type="number"
                value={childAge}
                onChange={(e) => handleChildAgeChange(Number(e.target.value))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                min="0"
                max="25"
                step="1"
              />
              <div className="absolute right-3 top-2.5 text-sm text-slate-500">anni</div>
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {childAge <= 2 && '👶 Neonato - tanto tempo disponibile'}
              {childAge > 2 && childAge <= 10 && '🧒 Bambino - buon equilibrio'}
              {childAge > 10 && '👦 Pre-adolescente - meno tempo'}
            </div>
          </div>

          {/* Età Target - AGGIUNTO */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              🎯 Età Obiettivo
            </label>
            <div className="relative">
              <input
                type="number"
                value={targetAge}
                onChange={(e) => handleTargetAgeChange(Number(e.target.value))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                min={childAge + 1}
                max="30"
                step="1"
              />
              <div className="absolute right-3 top-2.5 text-sm text-slate-500">anni</div>
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {targetAge <= 18 && '🎓 Diploma/Università'}
              {targetAge > 18 && targetAge <= 25 && '🏠 Indipendenza/Casa'}
              {targetAge > 25 && '💼 Vita adulta'}
            </div>
          </div>
        </div>

        {/* Importo Obiettivo - AGGIUNTO */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            💰 Importo Obiettivo
          </label>
          <div className="relative">
            <Euro className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input
              type="number"
              value={goalAmount}
              onChange={(e) => handleGoalAmountChange(Number(e.target.value))}
              className="w-full pl-10 pr-4 py-3 text-lg font-semibold border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              min="5000"
              max="200000"
              step="1000"
            />
          </div>
          <div className="mt-2">
            <input
              type="range"
              min="5000"
              max="100000"
              step="5000"
              value={Math.min(goalAmount, 100000)}
              onChange={(e) => handleGoalAmountChange(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>€5k</span>
              <span>€50k</span>
              <span>€100k+</span>
            </div>
          </div>
        </div>

        {/* Piano Summary - AGGIUNTO */}
        <div className="bg-white rounded-lg p-3 border border-emerald-300">
          <div className="text-sm font-medium text-slate-800 mb-2">📋 Riepilogo Piano</div>
          <div className="grid grid-cols-3 gap-4 text-xs">
            <div className="text-center">
              <div className="text-slate-600">Durata</div>
              <div className="font-bold text-emerald-600">{Math.max(1, targetAge - childAge)} anni</div>
            </div>
            <div className="text-center">
              <div className="text-slate-600">Obiettivo</div>
              <div className="font-bold text-blue-600">€{goalAmount.toLocaleString()}</div>
            </div>
            <div className="text-center">
              <div className="text-slate-600">Versamento</div>
              <div className="font-bold text-slate-800">€{simulation.monthlyAmount}/mese</div>
            </div>
          </div>
        </div>
      </div>

      {/* Strategy Selection */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-3">
          Approccio di Investimento
        </label>
        <div className="space-y-2">
          {strategies.map((strategy) => {
            const IconComponent = strategy.icon;
            const isSelected = simulation.strategy === strategy.value;
            
            return (
              <motion.div
                key={strategy.value}
                whileHover={{ scale: 1.02 }}
                className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                  isSelected
                    ? 'border-emerald-500 bg-emerald-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
                onClick={() => handleStrategyChange(strategy.value as PACSimulation['strategy'])}
              >
                <div className="flex items-center">
                  <IconComponent className={`w-5 h-5 mr-3 ${
                    isSelected ? 'text-emerald-600' : 'text-slate-600'
                  }`} />
                  <div className="flex-1">
                    <div className="font-medium text-slate-800">{strategy.label}</div>
                    <div className="text-sm text-slate-600">{strategy.description}</div>
                    <div className="text-xs text-slate-500 mt-1">
                      Rendimento stimato: ~{strategy.rate}% annuo
                    </div>
                  </div>
                  <div className={`w-4 h-4 rounded-full border-2 transition-all ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-500'
                      : 'border-slate-300'
                  }`} />
                </div>
              </motion.div>
            );
          })}
        </div>
        
        <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <h4 className="text-sm font-semibold text-blue-800 mb-2">📊 Metodologia</h4>
          <div className="text-xs text-blue-700 space-y-1">
            <p><strong>Conservativo:</strong> Obbligazioni e fondi a basso rischio (3-5% annuo)</p>
            <p><strong>Moderato:</strong> Mix equilibrato azioni/obbligazioni (5-7% annuo)</p>
            <p><strong>Aggressivo:</strong> Prevalenza azionaria e mercati emergenti (7-10% annuo)</p>
            <p className="pt-1 border-t border-blue-300"><strong>Nota:</strong> I rendimenti sono stime basate su dati storici.</p>
          </div>
        </div>
      </div>

      {/* Parametri Tecnici Avanzati */}
      <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
          <Settings className="w-5 h-5 text-slate-600 mr-2" />
          Parametri Tecnici
        </h3>

        {/* Initial Amount */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <Euro className="w-4 h-4 inline mr-1" />
            Capitale Iniziale (€)
          </label>
          <input
            type="number"
            value={simulation.initialAmount}
            onChange={(e) => onUpdate({ ...simulation, initialAmount: Number(e.target.value) })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            min="0"
            step="100"
          />
          <p className="text-xs text-slate-500 mt-1">Quanto hai già messo da parte</p>
        </div>

        {/* Monthly Amount */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <Euro className="w-4 h-4 inline mr-1" />
            Versamento Mensile (€)
          </label>
          <input
            type="number"
            value={simulation.monthlyAmount}
            onChange={(e) => onUpdate({ ...simulation, monthlyAmount: Number(e.target.value) })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            min="50"
            step="50"
          />
          <div className="mt-2 text-xs text-slate-600">
            <div>All'anno: €{(simulation.monthlyAmount * 12).toLocaleString()}</div>
            <div>In {simulation.duration} anni: €{(simulation.monthlyAmount * 12 * simulation.duration).toLocaleString()}</div>
          </div>
        </div>

        {/* Duration - AGGIORNATA per sincronizzarsi con le età */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <Calendar className="w-4 h-4 inline mr-1" />
            Durata Piano (anni) - Calcolata automaticamente
          </label>
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-600">{Math.max(1, targetAge - childAge)} anni</div>
              <div className="text-sm text-slate-600">Da {childAge} anni a {targetAge} anni</div>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            La durata si aggiorna automaticamente in base alle età impostate sopra
          </p>
        </div>

        {/* Expected Return */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            <TrendingUp className="w-4 h-4 inline mr-1" />
            Rendimento Atteso Annuo (%)
          </label>
          <div className="space-y-2">
            <input
              type="range"
              min="1"
              max="15"
              step="0.5"
              value={simulation.expectedReturn}
              onChange={(e) => onUpdate({ ...simulation, expectedReturn: Number(e.target.value) })}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-slate-600">
              <span>1%</span>
              <span className="font-medium text-teal-600">{simulation.expectedReturn}%</span>
              <span>15%</span>
            </div>
          </div>
        </div>

        {/* Inflation Rate */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Tasso di Inflazione (%)
          </label>
          <div className="space-y-2">
            <input
              type="range"
              min="0"
              max="5"
              step="0.1"
              value={simulation.inflationRate}
              onChange={(e) => onUpdate({ ...simulation, inflationRate: Number(e.target.value) })}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-slate-600">
              <span>0%</span>
              <span className="font-medium text-orange-600">{simulation.inflationRate}%</span>
              <span>5%</span>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Considera l'aumento dei costi nel tempo
          </p>
        </div>
      </div>
    </div>
  );
