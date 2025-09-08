/*
  # Create real investments table

  1. New Tables
    - `real_investments`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `simulation_id` (uuid, foreign key, nullable)
      - `amount` (numeric)
      - `investment_date` (date)
      - `investment_tool` (text)
      - `notes` (text, nullable)
      - `receipt_photo` (text, nullable)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `real_investments` table
    - Add policies for authenticated users to manage their own investments
*/

CREATE TABLE IF NOT EXISTS real_investments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  simulation_id uuid REFERENCES simulations(id) ON DELETE SET NULL,
  amount numeric NOT NULL,
  investment_date date NOT NULL,
  investment_tool text NOT NULL CHECK (investment_tool IN ('ETF', 'Fondo', 'Azioni', 'Obbligazioni', 'Crypto', 'Altro')),
  notes text,
  receipt_photo text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE real_investments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own investments"
  ON real_investments
  FOR SELECT
  TO authenticated
  USING (user_id IN (SELECT id FROM users WHERE auth_user_id = auth.uid()));

CREATE POLICY "Users can insert own investments"
  ON real_investments
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id IN (SELECT id FROM users WHERE auth_user_id = auth.uid()));

CREATE POLICY "Users can update own investments"
  ON real_investments
  FOR UPDATE
  TO authenticated
  USING (user_id IN (SELECT id FROM users WHERE auth_user_id = auth.uid()));

CREATE POLICY "Users can delete own investments"
  ON real_investments
  FOR DELETE
  TO authenticated
  USING (user_id IN (SELECT id FROM users WHERE auth_user_id = auth.uid()));