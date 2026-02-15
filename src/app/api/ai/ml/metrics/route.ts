import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'

const ML_API_URL = process.env.ML_API_URL || 'http://localhost:8001'

export async function GET(request: NextRequest) {
  try {
    const supabase = createServerClient()
    
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // TODO: Add admin role check

    // Fetch metrics from ML microservice
    const mlResponse = await fetch(`${ML_API_URL}/api/ai/metrics`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!mlResponse.ok) {
      throw new Error('Failed to fetch ML metrics')
    }

    const mlData = await mlResponse.json()

    // Also get database stats
    const { count: analyticsCount } = await supabase
      .from('student_ai_analytics')
      .select('*', { count: 'exact', head: true })

    const { count: studentsCount } = await supabase
      .from('students')
      .select('*', { count: 'exact', head: true })

    return NextResponse.json({
      success: true,
      data: {
        ...mlData.data,
        database_stats: {
          total_analytics_records: analyticsCount || 0,
          total_students: studentsCount || 0,
        }
      },
    })
  } catch (error: any) {
    console.error('Metrics fetch error:', error)

    return NextResponse.json(
      { error: error.message || 'Failed to fetch ML metrics' },
      { status: 500 }
    )
  }
}
