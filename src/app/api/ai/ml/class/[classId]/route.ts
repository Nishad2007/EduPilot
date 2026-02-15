import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'

const ML_API_URL = process.env.ML_API_URL || 'http://localhost:8001'

export async function POST(
  request: NextRequest,
  { params }: { params: { classId: string } }
) {
  try {
    const supabase = createServerClient()
    
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const classId = params.classId

    // Verify class ownership
    const { data: classData, error: classError } = await supabase
      .from('classes')
      .select('*')
      .eq('id', classId)
      .eq('teacher_id', session.user.id)
      .single()

    if (classError || !classData) {
      return NextResponse.json({ error: 'Class not found' }, { status: 404 })
    }

    // Call ML microservice to predict for entire class
    const mlResponse = await fetch(`${ML_API_URL}/api/ai/predict/class/${classId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!mlResponse.ok) {
      throw new Error('ML service request failed')
    }

    const mlData = await mlResponse.json()

    return NextResponse.json({
      success: true,
      data: mlData.data,
      count: mlData.count,
    })
  } catch (error: any) {
    console.error('Class ML prediction error:', error)

    return NextResponse.json(
      { error: error.message || 'Failed to generate class predictions' },
      { status: 500 }
    )
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { classId: string } }
) {
  try {
    const supabase = createServerClient()
    
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const classId = params.classId

    // Verify class ownership
    const { data: classData, error: classError } = await supabase
      .from('classes')
      .select('*')
      .eq('id', classId)
      .eq('teacher_id', session.user.id)
      .single()

    if (classError || !classData) {
      return NextResponse.json({ error: 'Class not found' }, { status: 404 })
    }

    // Get all students in class
    const { data: students, error: studentsError } = await supabase
      .from('students')
      .select('id')
      .eq('class_id', classId)

    if (studentsError) {
      throw studentsError
    }

    const studentIds = students?.map(s => s.id) || []

    // Fetch latest analytics for each student
    const { data: analytics, error: analyticsError } = await supabase
      .from('student_ai_analytics')
      .select('*')
      .in('student_id', studentIds)
      .order('generated_at', { ascending: false })

    if (analyticsError) {
      throw analyticsError
    }

    // Get only latest for each student
    const latestAnalytics = new Map()
    analytics?.forEach(item => {
      if (!latestAnalytics.has(item.student_id)) {
        latestAnalytics.set(item.student_id, item)
      }
    })

    return NextResponse.json({
      success: true,
      data: Array.from(latestAnalytics.values()),
      count: latestAnalytics.size,
    })
  } catch (error: any) {
    console.error('Class analytics fetch error:', error)

    return NextResponse.json(
      { error: error.message || 'Failed to fetch class analytics' },
      { status: 500 }
    )
  }
}
