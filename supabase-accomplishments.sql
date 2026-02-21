-- =====================================================
-- SUPABASE TABLES SETUP FOR ACCOMPLISHMENTS
-- =====================================================
-- This file creates the accomplishments table with 
-- Row Level Security (RLS) policies.
--
-- INSTRUCTIONS:
-- 1. Open your Supabase project's SQL Editor
-- 2. Copy and paste this entire file
-- 3. Run the SQL commands
-- =====================================================

-- =====================================================
-- 1. CREATE ACCOMPLISHMENTS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS public.accomplishments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('tree-planting', 'fire-response', 'volunteer-kusgan', 'outreach')),
  description TEXT NOT NULL,
  images TEXT[] DEFAULT '{}',
  date DATE NOT NULL,
  creator_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  creator_name TEXT NOT NULL,
  youtube_links TEXT[] DEFAULT '{}',
  approved BOOLEAN DEFAULT false,
  archived BOOLEAN DEFAULT false,
  archived_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- 2. ENABLE ROW LEVEL SECURITY (RLS)
-- =====================================================

ALTER TABLE public.accomplishments ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 3. CREATE RLS POLICIES
-- =====================================================

-- Drop existing policies if they exist (for idempotent execution)
DROP POLICY IF EXISTS "Anyone can read approved accomplishments" ON public.accomplishments;
DROP POLICY IF EXISTS "Admins can read all accomplishments" ON public.accomplishments;
DROP POLICY IF EXISTS "Authenticated users can create accomplishments" ON public.accomplishments;
DROP POLICY IF EXISTS "Creator can update their own accomplishments" ON public.accomplishments;
DROP POLICY IF EXISTS "Admins can update any accomplishment" ON public.accomplishments;
DROP POLICY IF EXISTS "Creator can delete their own accomplishments" ON public.accomplishments;
DROP POLICY IF EXISTS "Admins can delete any accomplishment" ON public.accomplishments;

-- Anyone can read approved (published) accomplishments
CREATE POLICY "Anyone can read approved accomplishments" 
ON public.accomplishments 
FOR SELECT 
USING (approved = true AND archived = false);

-- Admins can read all accomplishments (including unapproved)
CREATE POLICY "Admins can read all accomplishments" 
ON public.accomplishments 
FOR SELECT 
USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Authenticated users can create accomplishments
CREATE POLICY "Authenticated users can create accomplishments" 
ON public.accomplishments 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

-- Creator can update their own accomplishments
CREATE POLICY "Creator can update their own accomplishments" 
ON public.accomplishments 
FOR UPDATE 
USING (auth.uid() = creator_id);

-- Admins can update any accomplishment
CREATE POLICY "Admins can update any accomplishment" 
ON public.accomplishments 
FOR UPDATE 
USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Creator can delete their own accomplishments
CREATE POLICY "Creator can delete their own accomplishments" 
ON public.accomplishments 
FOR DELETE 
USING (auth.uid() = creator_id);

-- Admins can delete any accomplishment
CREATE POLICY "Admins can delete any accomplishment" 
ON public.accomplishments 
FOR DELETE 
USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- =====================================================
-- 4. CREATE UPDATED_AT TRIGGER
-- =====================================================

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_accomplishments_updated_at
  BEFORE UPDATE ON public.accomplishments
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- =====================================================
-- 5. VERIFICATION: Check setup
-- =====================================================

SELECT 'Accomplishments table created successfully!' as status;

-- List all tables in public schema
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_type = 'BASE TABLE';

-- List all policies on accomplishments table
SELECT policyname, cmd, qual 
FROM pg_policies 
WHERE tablename = 'accomplishments';
