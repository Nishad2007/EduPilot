import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'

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

    // Verify class ownership
    const { data: classData, error: classError } = await supabase
      .from('classes')
      .select('*')
      .eq('id', params.classId)
      .eq('teacher_id', session.user.id)
      .single()

    if (classError || !classData) {
      return NextResponse.json({ error: 'Class not found' }, { status: 404 })
    }

    // Fetch students
    const { data: students, error: studentsError } = await supabase
      .from('students')
      .select('*')
      .eq('class_id', params.classId)
      .order('last_name', { ascending: true })

    if (studentsError) {
      throw studentsError
    }

    return NextResponse.json({
      success: true,
      students: students || [],
    })
  } catch (error: any) {
    console.error('Fetch students error:', error)

    return NextResponse.json(
      { error: error.message || 'Failed to fetch students' },
      { status: 500 }
    )
  }
}
