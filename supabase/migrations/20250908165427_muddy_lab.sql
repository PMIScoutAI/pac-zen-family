/*
  # Seed achievements data

  1. Insert all achievement definitions
  2. Populate the achievements table with all the gamification data
*/

INSERT INTO achievements (code, name, description, category, icon, points, badge_color, unlock_level, is_hidden, sort_order, is_active, progress_target) VALUES
-- Categoria: Conoscenza (Verde) 📚
('first_simulation', 'Primo Respiro', 'Completa la tua prima simulazione PAC', 'knowledge', '🌱', 50, 'emerald', 1, false, 1, true, 1),
('try_all_strategies', 'Esploratore di Strategie', 'Prova tutte e 3 le strategie di investimento', 'knowledge', '🎯', 100, 'emerald', 1, false, 2, true, 3),
('long_term_vision', 'Visionario del Futuro', 'Simula un investimento di almeno 20 anni', 'knowledge', '🔮', 75, 'emerald', 1, false, 3, true, 1),
('scenario_architect', 'Architetto di Scenari', 'Salva 10 simulazioni diverse', 'knowledge', '🏗️', 200, 'emerald', 2, false, 4, true, 10),
('compound_guru', 'Guru dell''Interesse Composto', 'Scopri il potere dell''interesse composto con una simulazione a lungo termine', 'knowledge', '📈', 150, 'emerald', 2, false, 5, true, 1),

-- Categoria: Costanza (Arancione) 🎯
('daily_zen', 'Ritmo Quotidiano', 'Accedi all''app per 7 giorni consecutivi', 'consistency', '🔥', 100, 'orange', 1, false, 10, true, 7),
('monthly_ritual', 'Rituale Mensile', 'Mantieni la costanza per 30 giorni', 'consistency', '🌙', 250, 'orange', 2, false, 11, true, 30),
('first_real_step', 'Primo Passo Reale', 'Registra il tuo primo versamento effettivo', 'consistency', '👣', 100, 'orange', 1, false, 12, true, 1),
('monthly_investor', 'Investitore Mensile', 'Effettua versamenti per 3 mesi consecutivi', 'consistency', '📅', 200, 'orange', 2, false, 13, true, 3),
('annual_commitment', 'Impegno Annuale', 'Completa 12 versamenti in 12 mesi', 'consistency', '🏆', 500, 'orange', 3, false, 14, true, 12),

-- Categoria: Esplorazione (Blu) 🔍
('scenario_comparator', 'Comparatore di Scenari', 'Confronta 5 scenari diversi', 'exploration', '⚖️', 150, 'blue', 2, false, 20, true, 5),
('data_analyst', 'Analista dei Dati', 'Esporta 5 simulazioni in PDF', 'exploration', '📊', 200, 'blue', 2, false, 21, true, 5),
('time_traveler', 'Viaggiatore del Tempo', 'Simula diversi orizzonti temporali (5, 10, 20, 30 anni)', 'exploration', '⏰', 100, 'blue', 1, false, 22, true, 4),

-- Categoria: Investimenti Reali (Viola) 💰
('first_hundred', 'Primo Centinaio', 'Raggiungi €100 di investimenti registrati', 'real_investment', '💯', 100, 'purple', 1, false, 30, true, 100),
('first_thousand', 'Primo Migliaio', 'Raggiungi €1.000 di investimenti registrati', 'real_investment', '🎯', 200, 'purple', 2, false, 31, true, 1000),
('five_k_milestone', 'Traguardo 5K', 'Raggiungi €5.000 di investimenti registrati', 'real_investment', '💎', 500, 'purple', 3, false, 32, true, 5000),
('diversifier', 'Diversificatore', 'Usa almeno 3 strumenti di investimento diversi', 'real_investment', '🌈', 200, 'purple', 2, false, 33, true, 3),

-- Traguardi Segreti 🎁
('night_owl', 'Gufo Notturno', 'Crea una simulazione dopo le 23:00', 'secret', '🦉', 75, 'gray', 1, true, 100, true, 1),
('weekend_warrior', 'Guerriero del Weekend', 'Usa l''app durante il weekend', 'secret', '⚔️', 100, 'gray', 1, true, 101, true, 1),
('perfectionist', 'Perfezionista', 'Raggiungi esattamente l''obiettivo di versamento mensile', 'secret', '🎯', 200, 'gray', 2, true, 102, true, 1);