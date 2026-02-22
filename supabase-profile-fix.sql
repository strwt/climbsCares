-- =====================================================
-- ADD PROFILE_IMAGE COLUMN TO PROFILES TABLE
-- =====================================================
-- Run this SQL in your Supabase SQL Editor to add
-- the profile_image column for user profile pictures.
-- =====================================================

-- Add profile_image column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS profile_image TEXT;

-- Verify the column was added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'profiles' 
AND column_name = 'profile_image';

-- =====================================================
-- Optional: Update existing users if needed
-- =====================================================
-- This is just for verification - the column should be empty for now
SELECT id, name, profile_image FROM public.profiles LIMIT 10;
