import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// Check if Supabase is properly configured
// FORCE_LOCAL_MODE is set to true to bypass Supabase rate limiting issues
// Set to false if you want to use real Supabase authentication
const FORCE_LOCAL_MODE = false

export function isSupabaseConfigured(): boolean {
  return FORCE_LOCAL_MODE ? false : !!(supabaseUrl && 
    supabaseAnonKey && 
    supabaseUrl !== 'https://your-project.supabase.co' &&
    supabaseUrl.startsWith('https://'))
}

// Create client only if properly configured, otherwise export null
let supabase: SupabaseClient | null = null

if (isSupabaseConfigured()) {
  try {
    supabase = createClient(supabaseUrl!, supabaseAnonKey!)
    console.log('Supabase client initialized successfully')
  } catch (error) {
    console.error('Failed to initialize Supabase client:', error)
    supabase = null
  }
} else {
  console.warn('Supabase not configured. Using local mode. Please add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local for full functionality')
}

// Export a default that can be used throughout the app
// The app-context.tsx will check if supabase is available before using it
export { supabase }
