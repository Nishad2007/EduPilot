import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { z } from 'zod'

const PerformanceRequestSchema = z.object({
  classId: z.string().uuid(),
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
    const validatedData = PerformanceRequestSchema.parse(body)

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

    // Fetch assessment performance data
    const { data: assessments, error: assessmentError } = await supabase
      .from('assessments')
      .select(`
        *,
        assessment_results(*)
      `)
      .eq('class_id', validatedData.classId)
      .order('created_at', { ascending: true })

    if (assessmentError) {
      throw assessmentError
    }

    // Calculate performance metrics
    const performanceData = assessments?.map((assessment: any) => {
      const results = assessment.assessment_results || []
      const avgScore = results.length > 0
        ? results.reduce((sum: number, r: any) => sum + r.score, 0) / results.length
        : 0

      return {
        title: assessment.title,
        topic: assessment.topic,
        average_score: avgScore,
        completion_rate: results.length,
        date: assessment.created_at,
      }
    })

    return NextResponse.json({
      success: true,
      data: performanceData || [],
    })
  } catch (error: any) {
    console.error('Performance data error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: error.message || 'Failed to fetch performance data' },
      { status: 500 }
    )
  }
}
