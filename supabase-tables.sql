-- =====================================================
-- SUPABASE TABLES SETUP FOR CARES APPLICATION
-- =====================================================
-- This file creates all the necessary tables, policies,
-- and triggers for user authentication and profile management.
-- 
-- INSTRUCTIONS:
-- 1. Open your Supabase project's SQL Editor
-- 2. Copy and paste this entire file
-- 3. Run the SQL commands
-- =====================================================

-- =====================================================
-- 1. CREATE PROFILES TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  company_id_image TEXT,
  verified BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'declined')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  archived BOOLEAN DEFAULT false,
  archived_at TIMESTAMPTZ
);

-- =====================================================
-- 2. ENABLE ROW LEVEL SECURITY (RLS)
-- =====================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 3. CREATE RLS POLICIES
-- =====================================================

-- Allow anyone to read profiles (needed for viewing user info)
CREATE POLICY "Users can read all profiles" 
ON public.profiles 
FOR SELECT 
USING (true);

-- Allow users to insert their own profile
CREATE POLICY "Users can insert their own profile" 
ON public.profiles 
FOR INSERT 
WITH CHECK (auth.uid() = id);

-- Allow users to update their own profile
CREATE POLICY "Users can update their own profile" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = id);

-- Allow admins to update any profile
CREATE POLICY "Admins can update any profile" 
ON public.profiles 
FOR UPDATE 
USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- =====================================================
-- 4. CREATE TRIGGER FOR AUTO-PROFILE CREATION
-- =====================================================

-- First, create the function that handles new user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, role)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'name', 'user');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Then create the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =====================================================
-- 5. CREATE STORAGE BUCKET (Optional - for file uploads)
-- =====================================================

-- Insert storage bucket for user files if it doesn't exist
INSERT INTO storage.buckets (id, name, public, created_at, updated_at)
VALUES ('user-files', 'user-files', true, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- Create storage policies using DO blocks to handle errors gracefully
-- Policy: Public Access to user-files (SELECT)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Access to user-files') THEN
    CREATE POLICY "Public Access to user-files"
    ON storage.objects
    FOR SELECT
    USING (bucket_id = 'user-files');
  END IF;
END $$;

-- Policy: Authenticated users can upload to user-files (INSERT)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Authenticated users can upload to user-files') THEN
    CREATE POLICY "Authenticated users can upload to user-files"
    ON storage.objects
    FOR INSERT
    WITH CHECK (bucket_id = 'user-files' AND auth.role() = 'authenticated');
  END IF;
END $$;

-- Policy: Users can update their own files in user-files
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can update their own files in user-files') THEN
    CREATE POLICY "Users can update their own files in user-files"
    ON storage.objects
    FOR UPDATE
    USING (bucket_id = 'user-files' AND auth.uid()::text = (storage.foldername(name))[1]);
  END IF;
END $$;

-- Policy: Users can delete their own files in user-files
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can delete their own files in user-files') THEN
    CREATE POLICY "Users can delete their own files in user-files"
    ON storage.objects
    FOR DELETE
    USING (bucket_id = 'user-files' AND auth.uid()::text = (storage.foldername(name))[1]);
  END IF;
END $$;

-- =====================================================
-- 6. VERIFICATION: Check setup
-- =====================================================

-- This will show you the tables created
SELECT 'Tables created successfully!' as status;

-- List all tables in public schema
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_type = 'BASE TABLE';

-- List all policies on profiles table
SELECT policyname, cmd, qual 
FROM pg_policies 
WHERE tablename = 'profiles';
