import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { z } from 'zod'

const AnalyticsRequestSchema = z.object({
  classId: z.string().uuid(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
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
    const validatedData = AnalyticsRequestSchema.parse(body)

    // Verify class ownership
    const { data: classData, error: classError } = await supabase
      .from('classes')
      .select('*')
      .eq('id', validatedData.classId)
      .eq('teacher_id', session.user.id)
      .single()

    if (classError || !classData) {
      return NextResponse.json({ error: 'Class not found' }, { status: 404 })
    }

    // Fetch attendance data
    let query = supabase
      .from('attendance')
      .select(`
        *,
        student:students(*)
      `)
      .eq('class_id', validatedData.classId)
      .order('date', { ascending: false })

    if (validatedData.startDate) {
      query = query.gte('date', validatedData.startDate)
    }

    if (validatedData.endDate) {
      query = query.lte('date', validatedData.endDate)
    }

    const { data: attendanceRecords, error: attendanceError } = await query

    if (attendanceError) {
      throw attendanceError
    }

    // Calculate analytics
    const totalRecords = attendanceRecords?.length || 0
    const presentCount = attendanceRecords?.filter((r: any) => r.status === 'present').length || 0
    const absentCount = attendanceRecords?.filter((r: any) => r.status === 'absent').length || 0
    const lateCount = attendanceRecords?.filter((r: any) => r.status === 'late').length || 0
    const excusedCount = attendanceRecords?.filter((r: any) => r.status === 'excused').length || 0

    // Calculate per-student attendance rates
    const studentAttendance = attendanceRecords?.reduce((acc: any, record: any) => {
      const studentId = record.student_id
      if (!acc[studentId]) {
        acc[studentId] = {
          student_name: `${record.student.first_name} ${record.student.last_name}`,
          total: 0,
          present: 0,
          absent: 0,
          late: 0,
          excused: 0,
        }
      }
      acc[studentId].total++
      acc[studentId][record.status]++
      return acc
    }, {})

    const studentStats = Object.values(studentAttendance || {}).map((s: any) => ({
      ...s,
      attendance_rate: s.total > 0 ? s.present / s.total : 0,
    }))

    // Identify at-risk students (attendance < 80%)
    const atRiskStudents = studentStats.filter((s: any) => s.attendance_rate < 0.8)

    // Calculate trends (group by date)
    const dailyTrends = attendanceRecords?.reduce((acc: any, record: any) => {
      const date = record.date
      if (!acc[date]) {
        acc[date] = {
          date,
          present: 0,
          absent: 0,
          late: 0,
          excused: 0,
          total: 0,
        }
      }
      acc[date][record.status]++
      acc[date].total++
      return acc
    }, {})

    const trends = Object.values(dailyTrends || {}).map((t: any) => ({
      ...t,
      attendance_rate: t.total > 0 ? t.present / t.total : 0,
    }))

    return NextResponse.json({
      success: true,
      analytics: {
        overall: {
          total_records: totalRecords,
          present_count: presentCount,
          absent_count: absentCount,
          late_count: lateCount,
          excused_count: excusedCount,
          attendance_rate: totalRecords > 0 ? presentCount / totalRecords : 0,
        },
        by_student: studentStats,
        at_risk_students: atRiskStudents,
        trends: trends.sort((a: any, b: any) => a.date.localeCompare(b.date)),
      },
    })
  } catch (error: any) {
    console.error('Attendance analytics error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: error.message || 'Failed to generate analytics' },
      { status: 500 }
    )
  }
}
