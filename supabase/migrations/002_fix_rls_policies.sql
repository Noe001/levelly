-- Fix RLS policies for assessments and user_responses
-- This migration ensures proper RLS enforcement

-- Drop existing policies and recreate them
DROP POLICY IF EXISTS "Users can view own assessments" ON assessments;
DROP POLICY IF EXISTS "Users can insert own assessments" ON assessments;
DROP POLICY IF EXISTS "Users can view own responses" ON user_responses;
DROP POLICY IF EXISTS "Users can insert own responses" ON user_responses;

-- Recreate assessment policies with proper checks
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'assessments' AND policyname = 'Users can view own assessments'
  ) THEN
    CREATE POLICY "Users can view own assessments"
      ON assessments FOR SELECT
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'assessments' AND policyname = 'Users can insert own assessments'
  ) THEN
    CREATE POLICY "Users can insert own assessments"
      ON assessments FOR INSERT
      TO authenticated
      WITH CHECK (auth.uid() = user_id);
  END IF;
END
$$;

-- Recreate user_responses policies with proper checks  
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'user_responses' AND policyname = 'Users can view own responses'
  ) THEN
    CREATE POLICY "Users can view own responses"
      ON user_responses FOR SELECT
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'user_responses' AND policyname = 'Users can insert own responses'
  ) THEN
    CREATE POLICY "Users can insert own responses"
      ON user_responses FOR INSERT
      TO authenticated
      WITH CHECK (auth.uid() = user_id);
  END IF;
END
$$;

-- Ensure all tables have proper RLS enabled
ALTER TABLE assessments FORCE ROW LEVEL SECURITY;
ALTER TABLE user_responses FORCE ROW LEVEL SECURITY;
