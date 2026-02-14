import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { openai, MODEL } from '@/lib/openai/client'
import { LEARNING_GAP_ANALYSIS_PROMPT } from '@/lib/openai/prompts'
import { z } from 'zod'

const AnalysisRequestSchema = z.object({
  classId: z.string().uuid(),
  assessmentId: z.string().uuid().optional(),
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
    const validatedData = AnalysisRequestSchema.parse(body)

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

    // Fetch assessment results
    let query = supabase
      .from('assessment_results')
      .select(`
        *,
        assessment:assessments(*),
        student:students(*)
      `)
      .eq('assessment.class_id', validatedData.classId)

    if (validatedData.assessmentId) {
      query = query.eq('assessment_id', validatedData.assessmentId)
    }

    const { data: results, error: resultsError } = await query

    if (resultsError) {
      throw resultsError
    }

    if (!results || results.length === 0) {
      return NextResponse.json(
        { error: 'No assessment results found for analysis' },
        { status: 404 }
      )
    }

    // Prepare data for AI analysis
    const analysisData = {
      total_students: results.length,
      average_score: results.reduce((sum: number, r: any) => sum + r.score, 0) / results.length,
      results: results.map((r: any) => ({
        student_name: `${r.student.first_name} ${r.student.last_name}`,
        score: r.score,
        answers: r.answers,
        assessment_topic: r.assessment.topic,
        total_points: r.assessment.total_points,
      })),
    }

    // Analyze with AI
    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: LEARNING_GAP_ANALYSIS_PROMPT,
        },
        {
          role: 'user',
          content: `Analyze the following assessment results and identify learning gaps:
          
${JSON.stringify(analysisData, null, 2)}

Return only valid JSON array as specified.`,
        },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.5,
    })

    const gaps = JSON.parse(completion.choices[0].message.content || '{"gaps":[]}')

    // Save learning gaps to database
    const gapsToInsert = (gaps.gaps || gaps).map((gap: any) => ({
      class_id: validatedData.classId,
      student_id: results[0].student_id, // In real scenario, map to specific students
      topic: gap.topic,
      description: gap.description,
      severity: gap.severity,
      detected_at: new Date().toISOString(),
      resolved: false,
    }))

    if (gapsToInsert.length > 0) {
      const { error: insertError } = await supabase
        .from('learning_gaps')
        .insert(gapsToInsert)

      if (insertError) {
        console.error('Error inserting gaps:', insertError)
      }
    }

    return NextResponse.json({
      success: true,
      gaps: gaps.gaps || gaps,
      message: 'Learning gaps analyzed successfully',
    })
  } catch (error: any) {
    console.error('Learning gap analysis error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: error.message || 'Failed to analyze learning gaps' },
      { status: 500 }
    )
  }
}
