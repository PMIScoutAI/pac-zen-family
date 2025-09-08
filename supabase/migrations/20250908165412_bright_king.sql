/*
  # Create achievements system tables

  1. New Tables
    - `achievements` (definizioni traguardi)
      - `id` (uuid, primary key)
      - `code` (text, unique)
      - `name` (text)
      - `description` (text)
      - `category` (text)
      - `icon` (text)
      - `points` (integer)
      - `badge_color` (text)
      - `unlock_level` (integer)
      - `is_hidden` (boolean)
      - `sort_order` (integer)
      - `is_active` (boolean)
      - `progress_target` (integer)

    - `user_achievements` (progressi utente)
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `achievement_id` (uuid, foreign key)
      - `progress_current` (integer)
      - `progress_target` (integer)
      - `completed_at` (timestamp, nullable)
      - `unlocked_at` (timestamp)
      - `created_at` (timestamp)

    - `user_stats` (statistiche gamification)
      - `user_id` (uuid, primary key)
      - `total_zen_points` (integer)
      - `current_level` (integer)
      - `level_progress` (integer)
      - `current_streak_days` (integer)
      - `longest_streak_days` (integer)
      - `total_simulations` (integer)
      - `total_real_investments` (integer)
      - `last_activity_date` (date)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add appropriate policies for each table
*/

-- Achievements definitions table (public read, admin write)
CREATE TABLE IF NOT EXISTS achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  name text NOT NULL,
  description text NOT NULL,
  category text NOT NULL CHECK (category IN ('knowledge', 'consistency', 'exploration', 'real_investment', 'secret')),
  icon text NOT NULL,
  points integer NOT NULL DEFAULT 0,
  badge_color text NOT NULL DEFAULT 'emerald',
  unlock_level integer NOT NULL DEFAULT 1,
  is_hidden boolean DEFAULT false,
  sort_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  progress_target integer DEFAULT 1,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read achievements"
  ON achievements
  FOR SELECT
  TO authenticated
  USING (is_active = true);

-- User achievements progress table
CREATE TABLE IF NOT EXISTS user_achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  achievement_id uuid REFERENCES achievements(id) ON DELETE CASCADE NOT NULL,
  progress_current integer DEFAULT 0,
  progress_target integer NOT NULL,
  completed_at timestamptz,
  unlocked_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, achievement_id)
);

ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own achievements"
  ON user_achievements
  FOR SELECT
  TO authenticated
  USING (user_id IN (SELECT id FROM users WHERE auth_user_id = auth.uid()));

CREATE POLICY "Users can insert own achievements"
  ON user_achievements
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id IN (SELECT id FROM users WHERE auth_user_id = auth.uid()));

CREATE POLICY "Users can update own achievements"
  ON user_achievements
  FOR UPDATE
  TO authenticated
  USING (user_id IN (SELECT id FROM users WHERE auth_user_id = auth.uid()));

-- User stats table
CREATE TABLE IF NOT EXISTS user_stats (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  total_zen_points integer DEFAULT 0,
  current_level integer DEFAULT 1,
  level_progress integer DEFAULT 0,
  current_streak_days integer DEFAULT 0,
  longest_streak_days integer DEFAULT 0,
  total_simulations integer DEFAULT 0,
  total_real_investments integer DEFAULT 0,
  last_activity_date date DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_stats ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own stats"
  ON user_stats
  FOR SELECT
  TO authenticated
  USING (user_id IN (SELECT id FROM users WHERE auth_user_id = auth.uid()));

CREATE POLICY "Users can insert own stats"
  ON user_stats
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id IN (SELECT id FROM users WHERE auth_user_id = auth.uid()));

CREATE POLICY "Users can update own stats"
  ON user_stats
  FOR UPDATE
  TO authenticated
  USING (user_id IN (SELECT id FROM users WHERE auth_user_id = auth.uid()));