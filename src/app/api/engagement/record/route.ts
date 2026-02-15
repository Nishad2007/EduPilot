import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { z } from 'zod'
import { triggerMLAnalyticsBatch } from '@/lib/ml/auto-trigger'

const EngagementRecordSchema = z.object({
  records: z.array(
    z.object({
      student_id: z.string().uuid(),
      class_id: z.string().uuid(),
      date: z.string(),
      participation_score: z.number().min(0).max(1),
      assignment_completion_rate: z.number().min(0).max(1),
      class_interaction: z.number().min(0).max(1),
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
    const validatedData = EngagementRecordSchema.parse(body)

    // Verify class ownership
    const classIds = [...new Set(validatedData.records.map(r => r.class_id))]
    const { data: classes, error: classError } = await supabase
      .from('classes')
      .select('id')
      .eq('teacher_id', session.user.id)
      .in('id', classIds)

    if (classError || !classes || classes.length !== classIds.length) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Insert engagement records
    const { data, error } = await supabase
      .from('engagement_metrics')
      .upsert(validatedData.records)
      .select()

    if (error) {
      throw error
    }

    // AUTO-TRIGGER: Generate ML analytics for affected students
    const affectedStudentIds = [...new Set(validatedData.records.map(r => r.student_id))]
    triggerMLAnalyticsBatch(affectedStudentIds).catch(err => {
      console.error('Background ML analytics trigger failed:', err)
    })

    return NextResponse.json({
      success: true,
      message: 'Engagement recorded successfully',
      records: data,
    })
  } catch (error: any) {
    console.error('Engagement recording error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: error.message || 'Failed to record engagement' },
      { status: 500 }
    )
  }
}
