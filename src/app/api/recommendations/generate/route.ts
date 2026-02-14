import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { openai, MODEL } from '@/lib/openai/client'
import { PEDAGOGICAL_RECOMMENDATION_PROMPT } from '@/lib/openai/prompts'
import { z } from 'zod'
import { createPrivacySafeContext, validateNoPII, createAuditLog } from '@/lib/privacy/anonymization'

const RecommendationRequestSchema = z.object({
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
    const validatedData = RecommendationRequestSchema.parse(body)

    // Verify class ownership and fetch class data
    const { data: classData, error: classError } = await supabase
      .from('classes')
      .select(`
        *,
        students(*),
        learning_gaps(*),
        assessments(*, assessment_results(*))
      `)
      .eq('id', validatedData.classId)
      .eq('teacher_id', session.user.id)
      .single()

    if (classError || !classData) {
      return NextResponse.json({ error: 'Class not found' }, { status: 404 })
    }

    // Fetch engagement metrics
    const { data: engagementData } = await supabase
      .from('engagement_metrics')
      .select('*')
      .eq('class_id', validatedData.classId)
      .order('date', { ascending: false })
      .limit(30)

    // Prepare PRIVACY-SAFE data for AI (NO PII)
    // CRITICAL: Never send student names, emails, or other PII to AI
    const contextData = createPrivacySafeContext({
      subject: classData.subject,
      gradeLevel: classData.grade_level,
      students: classData.students?.map((s: any) => ({
        id: s.id,
        grade_level: classData.grade_level,
        metrics: {
          averageScore: 0, // Will be calculated if needed
          attendanceRate: 0,
          engagementScore: 0,
        },
      })) || [],
      aggregateMetrics: {
        performance: {
          recent_assessments: classData.assessments?.slice(0, 5).map((a: any) => ({
            topic: a.topic,
            average_score: a.assessment_results?.length > 0
              ? a.assessment_results.reduce((sum: number, r: any) => sum + r.score, 0) / a.assessment_results.length
              : 0,
            completion_rate: a.assessment_results?.length / (classData.students?.length || 1),
          })),
        },
        learning_gaps: classData.learning_gaps?.filter((g: any) => !g.resolved).map((g: any) => ({
          topic: g.topic,
          severity: g.severity,
        })),
        engagement: engagementData?.length > 0 ? {
          avg_participation: engagementData.reduce((sum: number, e: any) => sum + e.participation_score, 0) / engagementData.length,
          avg_completion: engagementData.reduce((sum: number, e: any) => sum + e.assignment_completion_rate, 0) / engagementData.length,
        } : null,
      },
    })

    // VALIDATE: Ensure no PII in context data
    const validation = validateNoPII(contextData)
    if (!validation.isValid) {
      console.error('PII validation failed:', validation.violations)
      return NextResponse.json(
        { error: 'Data contains PII - cannot process', violations: validation.violations },
        { status: 400 }
      )
    }

    // Generate recommendations with AI
    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: PEDAGOGICAL_RECOMMENDATION_PROMPT,
        },
        {
          role: 'user',
          content: `Based on the following class data, generate actionable pedagogical recommendations:

${JSON.stringify(contextData, null, 2)}

Return only valid JSON array as specified.`,
        },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
    })

    const recommendations = JSON.parse(completion.choices[0].message.content || '{"recommendations":[]}')

    // Create audit log for privacy compliance
    const auditLog = createAuditLog(
      'ai_recommendation_generation',
      contextData.anonymized_students?.length || 0,
      session.user.id
    )

    // Save recommendations to database with explanation data
    const recsToInsert = (recommendations.recommendations || recommendations).map((rec: any) => ({
      class_id: validatedData.classId,
      teacher_id: session.user.id,
      type: rec.type,
      title: rec.title,
      description: `${rec.description}\n\nImplementation Steps:\n${rec.implementation_steps?.join('\n') || ''}`,
      priority: rec.priority,
      status: 'pending',
      generated_by_ai: true,
      metadata: {
        reasoning: {
          dataPoints: rec.data_points || [
            'Anonymized student performance metrics',
            'Aggregated engagement scores',
            'Learning gap analysis',
          ],
          patterns: rec.patterns || [],
          risks: rec.risks_addressed || [],
          benefits: rec.expected_benefits || [],
        },
        dataSource: {
          anonymizedStudents: contextData.anonymized_students?.length || 0,
          metricsAnalyzed: ['Performance', 'Engagement', 'Attendance'],
          timeframe: 'Last 30 days',
        },
        privacyNote: 'This recommendation is based on anonymized, aggregated data only. No individual student identities were used in the AI analysis.',
        aiConfidence: rec.confidence || 85,
        auditLog,
      },
    }))

    if (recsToInsert.length > 0) {
      const { data: savedRecs, error: insertError } = await supabase
        .from('recommendations')
        .insert(recsToInsert)
        .select()

      if (insertError) {
        throw insertError
      }

      return NextResponse.json({
        success: true,
        recommendations: savedRecs,
        message: 'Recommendations generated successfully',
      })
    }

    return NextResponse.json({
      success: true,
      recommendations: [],
      message: 'No new recommendations generated',
    })
  } catch (error: any) {
    console.error('Recommendation generation error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: error.message || 'Failed to generate recommendations' },
      { status: 500 }
    )
  }
}
