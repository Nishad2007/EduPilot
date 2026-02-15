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

    // Parse request body
    const body = await request.json()
    const { 
      name, 
      email, 
      rollNumber,
      attendance,
      initialPerformance,
      notes 
    } = body

    // Validate required fields
    if (!name || !rollNumber) {
      return NextResponse.json(
        { error: 'Name and roll number are required' },
        { status: 400 }
      )
    }

    // Split name into first and last name (simple approach)
    const nameParts = name.trim().split(' ')
    const firstName = nameParts[0]
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : nameParts[0]

    // Insert student
    const { data: student, error: studentError } = await supabase
      .from('students')
      .insert({
        first_name: firstName,
        last_name: lastName,
        email: email || null,
        roll_number: rollNumber,
        class_id: params.classId,
        teacher_id: session.user.id,
        notes: notes || null,
      })
      .select()
      .single()

    if (studentError) {
      console.error('Student insert error:', studentError)
      return NextResponse.json(
        { error: studentError.message || 'Failed to create student' },
        { status: 500 }
      )
    }

    // If initial attendance is provided and not 100, create initial attendance record
    if (attendance && attendance < 100) {
      const attendancePercentage = parseFloat(attendance)
      
      // Create a note explaining the initial attendance
      await supabase
        .from('attendance')
        .insert({
          student_id: student.id,
          date: new Date().toISOString().split('T')[0],
          status: 'present',
          notes: `Initial attendance set to ${attendancePercentage}% (imported from previous system)`,
        })
    }

    // If initial performance is provided, create an initial assessment record
    if (initialPerformance) {
      const performanceScore = parseFloat(initialPerformance)
      
      await supabase
        .from('assessments')
        .insert({
          student_id: student.id,
          class_id: params.classId,
          teacher_id: session.user.id,
          subject: classData.subject || 'General',
          title: 'Initial Performance Assessment',
          topic: 'Baseline Assessment',
          difficulty: 'medium',
          score: performanceScore,
          max_score: 100,
          assessment_type: 'test',
          notes: 'Initial performance score imported from previous system',
          metadata: {
            isInitial: true,
            importedAt: new Date().toISOString(),
          },
        })
    }

    return NextResponse.json({
      success: true,
      student,
      message: 'Student added successfully',
    })
  } catch (error: any) {
    console.error('Add student error:', error)

    return NextResponse.json(
      { error: error.message || 'Failed to add student' },
      { status: 500 }
    )
  }
}
