-- Add creator_verified column to accomplishments table
-- Run this SQL in your Supabase dashboard to enable verified creator feature

ALTER TABLE accomplishments 
ADD COLUMN IF NOT EXISTS creator_verified BOOLEAN DEFAULT FALSE;

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_accomplishments_creator_verified 
ON accomplishments(creator_verified);
