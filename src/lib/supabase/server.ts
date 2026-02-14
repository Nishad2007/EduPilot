import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import type { Database } from '@/types/database'

export const createServerClient = () => {
  try {
    // Validate environment variables
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || supabaseUrl === 'your_supabase_project_url') {
      console.warn('⚠️ Supabase URL not configured - using demo mode')
      return null as any
    }

    if (!supabaseAnonKey || supabaseAnonKey === 'your_supabase_anon_key') {
      console.warn('⚠️ Supabase Anon Key not configured - using demo mode')
      return null as any
    }

    return createServerComponentClient<Database>({
      cookies,
    })
  } catch (error) {
    console.error('Supabase server client error:', error)
    return null as any
  }
}
