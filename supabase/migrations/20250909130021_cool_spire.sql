/*
  # Fix RLS policies for real_investments table

  1. Security Changes
    - Drop existing policies that might be blocking inserts
    - Create new simplified policies for authenticated users
    - Ensure users can insert, select, update, and delete their own investments

  2. Policy Details
    - Allow authenticated users to insert investments with their user_id
    - Allow users to read only their own investments
    - Allow users to update only their own investments
    - Allow users to delete only their own investments
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can insert own investments" ON real_investments;
DROP POLICY IF EXISTS "Users can read own investments" ON real_investments;
DROP POLICY IF EXISTS "Users can update own investments" ON real_investments;
DROP POLICY IF EXISTS "Users can delete own investments" ON real_investments;

-- Enable RLS (if not already enabled)
ALTER TABLE real_investments ENABLE ROW LEVEL SECURITY;

-- Create new simplified policies
CREATE POLICY "Allow authenticated users to insert own investments"
  ON real_investments
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IN (
    SELECT auth_user_id FROM users WHERE id = user_id
  ));

CREATE POLICY "Allow authenticated users to read own investments"
  ON real_investments
  FOR SELECT
  TO authenticated
  USING (auth.uid() IN (
    SELECT auth_user_id FROM users WHERE id = user_id
  ));

CREATE POLICY "Allow authenticated users to update own investments"
  ON real_investments
  FOR UPDATE
  TO authenticated
  USING (auth.uid() IN (
    SELECT auth_user_id FROM users WHERE id = user_id
  ))
  WITH CHECK (auth.uid() IN (
    SELECT auth_user_id FROM users WHERE id = user_id
  ));

CREATE POLICY "Allow authenticated users to delete own investments"
  ON real_investments
  FOR DELETE
  TO authenticated
  USING (auth.uid() IN (
    SELECT auth_user_id FROM users WHERE id = user_id
  ));