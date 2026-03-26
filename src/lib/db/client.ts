import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseKey) {
  console.warn('Supabase credentials are not set in environment variables.');
}

// Initialize Supabase client
// For production, ensure RLS (Row Level Security) and proper auth are configured.
export const supabase = createClient(supabaseUrl, supabaseKey);
