import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'

export async function GET(
  request: NextRequest,
  { params }: { params: { studentId: string } }
) {
  try {
    const supabase = createServerClient()
    
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const studentId = params.studentId

    // Verify student access
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('*, classes!inner(teacher_id)')
      .eq('id', studentId)
      .single()

    if (studentError || !student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    // @ts-ignore
    if (student.classes.teacher_id !== session.user.id) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    // Fetch latest analytics from database
    const { data: analytics, error: analyticsError } = await supabase
      .from('student_ai_analytics')
      .select('*')
      .eq('student_id', studentId)
      .order('generated_at', { ascending: false })
      .limit(1)
      .single()

    if (analyticsError && analyticsError.code !== 'PGRST116') {
      throw analyticsError
    }

    if (!analytics) {
      return NextResponse.json({
        success: true,
        data: null,
        message: 'No analytics available. Generate predictions first.',
      })
    }

    return NextResponse.json({
      success: true,
      data: analytics,
    })
  } catch (error: any) {
    console.error('Analytics fetch error:', error)

    return NextResponse.json(
      { error: error.message || 'Failed to fetch analytics' },
      { status: 500 }
    )
  }
}
