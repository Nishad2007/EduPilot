import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { z } from 'zod'
import { triggerMLAnalyticsBatch } from '@/lib/ml/auto-trigger'

const AttendanceRecordSchema = z.object({
  records: z.array(
    z.object({
      student_id: z.string().uuid(),
      class_id: z.string().uuid(),
      date: z.string(),
      status: z.enum(['present', 'absent', 'late', 'excused']),
      notes: z.string().optional(),
    })
  ),
})

export async function POST(request: NextRequest) {
  try {
    const supabase = createServerClient()
    
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = AttendanceRecordSchema.parse(body)

    // Verify class ownership for all records
    const classIds = [...new Set(validatedData.records.map(r => r.class_id))]
    const { data: classes, error: classError } = await supabase
      .from('classes')
      .select('id')
      .eq('teacher_id', session.user.id)
      .in('id', classIds)

    if (classError || !classes || classes.length !== classIds.length) {
      return NextResponse.json({ error: 'Unauthorized to record attendance for these classes' }, { status: 403 })
    }

    // Upsert attendance records (update if exists, insert if not)
    const { data, error } = await supabase
      .from('attendance')
      .upsert(
        validatedData.records.map(r => ({
          student_id: r.student_id,
          class_id: r.class_id,
          date: r.date,
          status: r.status,
          notes: r.notes,
        })),
        {
          onConflict: 'student_id,class_id,date',
        }
      )
      .select()

    if (error) {
      throw error
    }

    // AUTO-TRIGGER: Generate ML analytics for affected students
    const affectedStudentIds = [...new Set(validatedData.records.map(r => r.student_id))]
    triggerMLAnalyticsBatch(affectedStudentIds).catch(err => {
      console.error('Background ML analytics trigger failed:', err)
      // Don't fail the request if ML trigger fails
    })

    return NextResponse.json({
      success: true,
      message: 'Attendance recorded successfully',
      records: data,
    })
  } catch (error: any) {
    console.error('Attendance recording error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: error.message || 'Failed to record attendance' },
      { status: 500 }
    )
  }
}
