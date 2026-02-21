-- Update trigger function to support admin role from metadata
-- Run this SQL in your Supabase Dashboard's SQL Editor

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  user_role TEXT;
  user_verified BOOLEAN;
  user_status TEXT;
BEGIN
  -- Get role from metadata, default to 'user' if not provided
  user_role := COALESCE(NEW.raw_user_meta_data->>'role', 'user');
  
  -- If role is admin, auto-verify and approve the user
  -- Otherwise, set verified to false and status to pending
  IF user_role = 'admin' THEN
    user_verified := TRUE;
    user_status := 'approved';
  ELSE
    user_verified := FALSE;
    user_status := 'pending';
  END IF;

  INSERT INTO public.profiles (id, name, role, verified, status)
  VALUES (
    NEW.id, 
    NEW.raw_user_meta_data->>'name', 
    user_role,
    user_verified,
    user_status
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
