import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

function createSupabaseClient() {
  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn(
      '%c[GarmentPro] %cSupabase credentials not found.',
      'color: #a855f7; font-weight: bold;',
      'color: #f59e0b;',
      'Create a .env file with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable data features.'
    )
    return null as any
  }
  return createClient(supabaseUrl, supabaseAnonKey)
}

export const supabase = createSupabaseClient()
