/*
  # Create simulations table

  1. New Tables
    - `simulations`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `name` (text)
      - `monthly_amount` (numeric)
      - `duration` (integer)
      - `expected_return` (numeric)
      - `inflation_rate` (numeric)
      - `initial_amount` (numeric)
      - `strategy` (text)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `simulations` table
    - Add policies for authenticated users to manage their own simulations
*/

CREATE TABLE IF NOT EXISTS simulations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  monthly_amount numeric NOT NULL,
  duration integer NOT NULL,
  expected_return numeric NOT NULL,
  inflation_rate numeric NOT NULL,
  initial_amount numeric DEFAULT 0,
  strategy text DEFAULT 'moderato' CHECK (strategy IN ('conservativo', 'moderato', 'aggressivo', 'custom')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE simulations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own simulations"
  ON simulations
  FOR SELECT
  TO authenticated
  USING (user_id IN (SELECT id FROM users WHERE auth_user_id = auth.uid()));

CREATE POLICY "Users can insert own simulations"
  ON simulations
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id IN (SELECT id FROM users WHERE auth_user_id = auth.uid()));

CREATE POLICY "Users can update own simulations"
  ON simulations
  FOR UPDATE
  TO authenticated
  USING (user_id IN (SELECT id FROM users WHERE auth_user_id = auth.uid()));

CREATE POLICY "Users can delete own simulations"
  ON simulations
  FOR DELETE
  TO authenticated
  USING (user_id IN (SELECT id FROM users WHERE auth_user_id = auth.uid()));