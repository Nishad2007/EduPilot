import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { openai, MODEL } from '@/lib/openai/client'
import { ENGAGEMENT_ANALYSIS_PROMPT } from '@/lib/openai/prompts'
import { z } from 'zod'

const EngagementRequestSchema = z.object({
  classId: z.string().uuid(),
  days: z.number().min(1).max(90).default(30),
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
    const validatedData = EngagementRequestSchema.parse(body)

    // Verify class ownership
    const { data: classData, error: classError } = await supabase
      .from('classes')
      .select('*, students(*)')
      .eq('id', validatedData.classId)
      .eq('teacher_id', session.user.id)
      .single()

    if (classError || !classData) {
      return NextResponse.json({ error: 'Class not found' }, { status: 404 })
    }

    // Fetch engagement metrics
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - validatedData.days)

    const { data: metrics, error: metricsError } = await supabase
      .from('engagement_metrics')
      .select('*, student:students(*)')
      .eq('class_id', validatedData.classId)
      .gte('date', startDate.toISOString().split('T')[0])
      .order('date', { ascending: true })

    if (metricsError) {
      throw metricsError
    }

    if (!metrics || metrics.length === 0) {
      return NextResponse.json({
        success: true,
        analysis: {
          overall_engagement_score: 0,
          trends: [],
          at_risk_students: 0,
          insights: ['No engagement data available yet'],
          recommendations: ['Start tracking student engagement to get AI-powered insights'],
        },
      })
    }

    // Calculate basic metrics
    const avgParticipation = metrics.reduce((sum: number, m: any) => sum + m.participation_score, 0) / metrics.length
    const avgCompletion = metrics.reduce((sum: number, m: any) => sum + m.assignment_completion_rate, 0) / metrics.length
    const avgInteraction = metrics.reduce((sum: number, m: any) => sum + m.class_interaction, 0) / metrics.length

    // Group by student to find at-risk
    const studentMetrics = metrics.reduce((acc: any, m: any) => {
      if (!acc[m.student_id]) {
        acc[m.student_id] = {
          student_name: `${m.student.first_name} ${m.student.last_name}`,
          metrics: [],
        }
      }
      acc[m.student_id].metrics.push(m)
      return acc
    }, {})

    const atRiskCount = Object.values(studentMetrics).filter((s: any) => {
      const avgScore = s.metrics.reduce((sum: number, m: any) => 
        sum + (m.participation_score + m.assignment_completion_rate + m.class_interaction) / 3, 0
      ) / s.metrics.length
      return avgScore < 0.6
    }).length

    // Prepare data for AI analysis
    const analysisData = {
      class_info: {
        name: classData.name,
        total_students: classData.students?.length || 0,
      },
      metrics: {
        avg_participation: avgParticipation,
        avg_completion: avgCompletion,
        avg_interaction: avgInteraction,
        at_risk_count: atRiskCount,
      },
      time_period_days: validatedData.days,
      daily_metrics: metrics.slice(-14).map((m: any) => ({
        date: m.date,
        participation: m.participation_score,
        completion: m.assignment_completion_rate,
        interaction: m.class_interaction,
      })),
    }

    // Get AI insights
    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: ENGAGEMENT_ANALYSIS_PROMPT,
        },
        {
          role: 'user',
          content: `Analyze the following student engagement data and provide insights:

${JSON.stringify(analysisData, null, 2)}

Return only valid JSON as specified.`,
        },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.6,
    })

    const analysis = JSON.parse(completion.choices[0].message.content || '{}')

    return NextResponse.json({
      success: true,
      analysis: {
        ...analysis,
        raw_metrics: analysisData.metrics,
      },
    })
  } catch (error: any) {
    console.error('Engagement analysis error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: error.message || 'Failed to analyze engagement' },
      { status: 500 }
    )
  }
}
