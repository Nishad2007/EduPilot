import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { z } from 'zod'
import { triggerMLAnalytics } from '@/lib/ml/auto-trigger'

const AssessmentSubmitSchema = z.object({
  assessment_id: z.string().uuid(),
  student_id: z.string().uuid(),
  answers: z.record(z.any()),
  score: z.number().min(0),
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
    const validatedData = AssessmentSubmitSchema.parse(body)

    // Verify assessment exists and user has access
    const { data: assessment, error: assessmentError } = await supabase
      .from('assessments')
      .select('*, classes!inner(teacher_id)')
      .eq('id', validatedData.assessment_id)
      .single()

    if (assessmentError || !assessment) {
      return NextResponse.json({ error: 'Assessment not found' }, { status: 404 })
    }

    // Save assessment result
    const { data: result, error: insertError } = await supabase
      .from('assessment_results')
      .insert({
        assessment_id: validatedData.assessment_id,
        student_id: validatedData.student_id,
        score: validatedData.score,
        answers: validatedData.answers,
        completed_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (insertError) {
      throw insertError
    }

    // AUTO-TRIGGER: Generate ML analytics after assessment submission
    triggerMLAnalytics(validatedData.student_id).catch(err => {
      console.error('Background ML analytics trigger failed:', err)
      // Don't fail the request if ML trigger fails
    })

    return NextResponse.json({
      success: true,
      message: 'Assessment submitted successfully',
      result,
    })
  } catch (error: any) {
    console.error('Assessment submission error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: error.message || 'Failed to submit assessment' },
      { status: 500 }
    )
  }
}
