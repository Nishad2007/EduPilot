import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import type { Database } from '@/types/database'

export const createClient = () => {
  // Validate environment variables
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || supabaseUrl === 'your_supabase_project_url') {
    throw new Error(
      '❌ SETUP ERROR: Missing NEXT_PUBLIC_SUPABASE_URL\n\n' +
      'Please update your .env.local file with your actual Supabase credentials.\n' +
      'See SETUP_INSTRUCTIONS.md for detailed steps.\n\n' +
      'Get your credentials at: https://supabase.com/dashboard → Settings → API'
    )
  }

  if (!supabaseAnonKey || supabaseAnonKey === 'your_supabase_anon_key') {
    throw new Error(
      '❌ SETUP ERROR: Missing NEXT_PUBLIC_SUPABASE_ANON_KEY\n\n' +
      'Please update your .env.local file with your actual Supabase credentials.\n' +
      'See SETUP_INSTRUCTIONS.md for detailed steps.\n\n' +
      'Get your credentials at: https://supabase.com/dashboard → Settings → API'
    )
  }

  return createClientComponentClient<Database>()
}
