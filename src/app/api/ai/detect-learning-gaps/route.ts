import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { openai, MODEL } from '@/lib/openai/client'
import { z } from 'zod'

// ============================================================================
// REQUEST VALIDATION SCHEMA
// ============================================================================

const GapDetectionRequestSchema = z.object({
  studentId: z.string().uuid('Invalid student ID'),
  classId: z.string().uuid('Invalid class ID'),
  analysisDepth: z.enum(['basic', 'comprehensive']).default('comprehensive'),
})

// ============================================================================
// RESPONSE TYPE DEFINITIONS
// ============================================================================

export interface ConceptWeakness {
  subject: string
  topic: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  averageScore: number
  assessmentCount: number
  trend: 'improving' | 'stable' | 'declining'
  evidence: {
    assessmentId: string
    assessmentTitle: string
    score: number
    maxScore: number
    date: string
  }[]
}

export interface CorrelationAnalysis {
  attendanceCorrelation: {
    attendanceRate: number
    impactLevel: 'none' | 'low' | 'moderate' | 'high'
    insight: string
  }
  engagementCorrelation: {
    averageEngagement: number
    impactLevel: 'none' | 'low' | 'moderate' | 'high'
    insight: string
  }
  combinedImpact: string
}

export interface RootCauseAnalysis {
  primaryFactors: {
    factor: string
    confidence: number // 0-1
    evidence: string[]
    reasoning: string
  }[]
  contributingFactors: {
    factor: string
    likelihood: 'low' | 'medium' | 'high'
    explanation: string
  }[]
  systemicIssues: string[]
}

export interface InterventionStrategy {
  immediate: {
    action: string
    timeline: string
    expectedOutcome: string
    priority: 'low' | 'medium' | 'high' | 'critical'
  }[]
  shortTerm: {
    action: string
    timeline: string
    expectedOutcome: string
    resources: string[]
  }[]
  longTerm: {
    action: string
    timeline: string
    expectedOutcome: string
    sustainabilityPlan: string
  }[]
}

export interface TeachingStrategy {
  differentiationApproaches: {
    strategy: string
    rationale: string
    implementation: string[]
    materials: string[]
  }[]
  assessmentModifications: {
    modification: string
    purpose: string
    howTo: string
  }[]
  engagementTactics: {
    tactic: string
    targetIssue: string
    steps: string[]
  }[]
}

export interface PersonalizedPlan {
  studentProfile: {
    strengths: string[]
    weaknesses: string[]
    learningStyle: string
    motivators: string[]
  }
  weeklyGoals: {
    week: number
    goal: string
    activities: string[]
    successCriteria: string
  }[]
  progressMonitoring: {
    metric: string
    targetValue: string
    checkpointFrequency: string
    assessmentMethod: string
  }[]
  parentCommunication: {
    keyPoints: string[]
    suggestedHomeSupport: string[]
    progressIndicators: string[]
  }
}

export interface ExplainableAI {
  decisionProcess: {
    step: string
    dataAnalyzed: string
    conclusion: string
    confidence: number
  }[]
  dataPoints: {
    metric: string
    value: any
    interpretation: string
    weight: number // influence on final decision
  }[]
  alternativeHypotheses: {
    hypothesis: string
    likelihood: number
    whyRejected: string
  }[]
  confidenceScore: number // overall confidence 0-1
  limitations: string[]
}

export interface LearningGapAnalysis {
  studentInfo: {
    id: string
    name: string
    class: string
    analysisDate: string
  }
  conceptWeaknesses: ConceptWeakness[]
  correlationAnalysis: CorrelationAnalysis
  rootCauseAnalysis: RootCauseAnalysis
  interventionStrategies: InterventionStrategy
  teachingStrategies: TeachingStrategy
  personalizedPlan: PersonalizedPlan
  explainableAI: ExplainableAI
  summary: {
    overallStatus: 'no_gaps' | 'minor_gaps' | 'moderate_gaps' | 'significant_gaps' | 'critical_gaps'
    keyFindings: string[]
    priorityActions: string[]
    estimatedImprovementTime: string
  }
}

// ============================================================================
// AI PROMPT TEMPLATE
// ============================================================================

const LEARNING_GAP_ANALYSIS_PROMPT = `You are an expert educational psychologist and data analyst specializing in learning gap detection and personalized intervention strategies.

Your task is to analyze student performance data comprehensively and provide actionable, evidence-based insights.

ANALYSIS FRAMEWORK:
1. Identify patterns in assessment performance
2. Correlate with attendance and engagement data
3. Determine root causes using educational psychology principles
4. Recommend evidence-based interventions
5. Create personalized improvement plans
6. Explain reasoning transparently

CRITICAL REQUIREMENTS:
- Use data-driven conclusions with specific evidence
- Consider multiple factors (cognitive, behavioral, environmental)
- Provide explainable AI reasoning for all conclusions
- Suggest realistic, implementable interventions
- Tailor recommendations to individual student needs
- Include confidence levels for all hypotheses

SEVERITY CLASSIFICATION:
- LOW: 60-69% average, recent scores improving
- MEDIUM: 50-59% average, stable performance
- HIGH: 40-49% average, declining trend
- CRITICAL: <40% average, multiple failing assessments

CORRELATION IMPACT LEVELS:
- NONE: <10% correlation
- LOW: 10-30% correlation
- MODERATE: 30-60% correlation
- HIGH: >60% correlation

Return ONLY valid JSON matching the exact structure specified. No additional text.

JSON STRUCTURE:
{
  "conceptWeaknesses": [
    {
      "subject": "string",
      "topic": "string",
      "severity": "low|medium|high|critical",
      "averageScore": number,
      "assessmentCount": number,
      "trend": "improving|stable|declining",
      "evidence": [
        {
          "assessmentId": "string",
          "assessmentTitle": "string",
          "score": number,
          "maxScore": number,
          "date": "string"
        }
      ]
    }
  ],
  "rootCauseAnalysis": {
    "primaryFactors": [
      {
        "factor": "string (e.g., 'Foundational Knowledge Gap', 'Attendance Issues')",
        "confidence": number (0-1),
        "evidence": ["specific data point 1", "specific data point 2"],
        "reasoning": "detailed explanation"
      }
    ],
    "contributingFactors": [
      {
        "factor": "string",
        "likelihood": "low|medium|high",
        "explanation": "string"
      }
    ],
    "systemicIssues": ["issue 1", "issue 2"]
  },
  "interventionStrategies": {
    "immediate": [
      {
        "action": "specific intervention",
        "timeline": "1-2 weeks",
        "expectedOutcome": "measurable outcome",
        "priority": "low|medium|high|critical"
      }
    ],
    "shortTerm": [
      {
        "action": "string",
        "timeline": "1-2 months",
        "expectedOutcome": "string",
        "resources": ["resource 1", "resource 2"]
      }
    ],
    "longTerm": [
      {
        "action": "string",
        "timeline": "3-6 months",
        "expectedOutcome": "string",
        "sustainabilityPlan": "string"
      }
    ]
  },
  "teachingStrategies": {
    "differentiationApproaches": [
      {
        "strategy": "string",
        "rationale": "why this works",
        "implementation": ["step 1", "step 2"],
        "materials": ["material 1", "material 2"]
      }
    ],
    "assessmentModifications": [
      {
        "modification": "string",
        "purpose": "string",
        "howTo": "string"
      }
    ],
    "engagementTactics": [
      {
        "tactic": "string",
        "targetIssue": "string",
        "steps": ["step 1", "step 2"]
      }
    ]
  },
  "personalizedPlan": {
    "studentProfile": {
      "strengths": ["strength 1", "strength 2"],
      "weaknesses": ["weakness 1", "weakness 2"],
      "learningStyle": "visual|auditory|kinesthetic|reading/writing|multimodal",
      "motivators": ["motivator 1", "motivator 2"]
    },
    "weeklyGoals": [
      {
        "week": 1,
        "goal": "specific measurable goal",
        "activities": ["activity 1", "activity 2"],
        "successCriteria": "how to measure success"
      }
    ],
    "progressMonitoring": [
      {
        "metric": "string",
        "targetValue": "string",
        "checkpointFrequency": "daily|weekly|biweekly",
        "assessmentMethod": "string"
      }
    ],
    "parentCommunication": {
      "keyPoints": ["point 1", "point 2"],
      "suggestedHomeSupport": ["suggestion 1", "suggestion 2"],
      "progressIndicators": ["indicator 1", "indicator 2"]
    }
  },
  "explainableAI": {
    "decisionProcess": [
      {
        "step": "Data Collection",
        "dataAnalyzed": "specific data described",
        "conclusion": "what was determined",
        "confidence": number (0-1)
      }
    ],
    "dataPoints": [
      {
        "metric": "Average Assessment Score",
        "value": number,
        "interpretation": "what this means",
        "weight": number (0-1, influence on decision)
      }
    ],
    "alternativeHypotheses": [
      {
        "hypothesis": "alternative explanation",
        "likelihood": number (0-1),
        "whyRejected": "reasoning"
      }
    ],
    "confidenceScore": number (0-1),
    "limitations": ["limitation 1", "limitation 2"]
  },
  "summary": {
    "overallStatus": "no_gaps|minor_gaps|moderate_gaps|significant_gaps|critical_gaps",
    "keyFindings": ["finding 1", "finding 2", "finding 3"],
    "priorityActions": ["action 1", "action 2", "action 3"],
    "estimatedImprovementTime": "2-4 weeks|1-2 months|3-6 months"
  }
}`

// ============================================================================
// API ROUTE HANDLER
// ============================================================================

export async function POST(request: NextRequest) {
  try {
    // ========================================================================
    // 1. AUTHENTICATION CHECK
    // ========================================================================
    const supabase = createServerClient()
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Authentication required',
          message: 'Please log in to analyze learning gaps' 
        },
        { status: 401 }
      )
    }

    // ========================================================================
    // 2. REQUEST VALIDATION
    // ========================================================================
    const body = await request.json()
    const validationResult = GapDetectionRequestSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation error',
          details: validationResult.error.errors,
        },
        { status: 400 }
      )
    }

    const { studentId, classId, analysisDepth } = validationResult.data

    // ========================================================================
    // 3. VERIFY ACCESS PERMISSIONS
    // ========================================================================
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select(`
        *,
        class:classes(
          *,
          teacher:teachers(*)
        )
      `)
      .eq('id', studentId)
      .eq('class_id', classId)
      .single()

    if (studentError || !student) {
      return NextResponse.json(
        {
          success: false,
          error: 'Student not found',
          message: 'Student not found in specified class',
        },
        { status: 404 }
      )
    }

    // Verify teacher owns this class
    if (student.class.teacher.id !== session.user.id) {
      return NextResponse.json(
        {
          success: false,
          error: 'Access denied',
          message: 'You do not have permission to analyze this student',
        },
        { status: 403 }
      )
    }

    console.log('🔍 Analyzing learning gaps for:', student.name)

    // ========================================================================
    // 4. GATHER ASSESSMENT DATA (Last 5 assessments)
    // ========================================================================
    const { data: assessments, error: assessmentsError } = await supabase
      .from('assessments')
      .select('*')
      .eq('student_id', studentId)
      .not('score', 'is', null)
      .order('date', { ascending: false })
      .limit(5)

    if (assessmentsError) {
      throw assessmentsError
    }

    // ========================================================================
    // 5. GATHER ATTENDANCE DATA
    // ========================================================================
    const { data: attendanceRecords, error: attendanceError } = await supabase
      .from('attendance')
      .select('*')
      .eq('student_id', studentId)
      .order('date', { ascending: false })
      .limit(30) // Last 30 days

    if (attendanceError) {
      throw attendanceError
    }

    // ========================================================================
    // 6. GATHER ENGAGEMENT DATA
    // ========================================================================
    const { data: engagementRecords, error: engagementError } = await supabase
      .from('engagement_logs')
      .select('*')
      .eq('student_id', studentId)
      .order('date', { ascending: false })
      .limit(30) // Last 30 days

    if (engagementError) {
      throw engagementError
    }

    // ========================================================================
    // 7. CALCULATE METRICS
    // ========================================================================
    
    // Assessment metrics
    const assessmentMetrics = assessments?.map(a => ({
      id: a.id,
      title: a.title || `${a.subject} Assessment`,
      subject: a.subject,
      topic: a.topic || 'General',
      score: a.score,
      maxScore: a.max_score,
      percentage: (a.score / a.max_score) * 100,
      date: a.date,
    })) || []

    const averageScore = assessmentMetrics.length > 0
      ? assessmentMetrics.reduce((sum, a) => sum + a.percentage, 0) / assessmentMetrics.length
      : 0

    const hasConceptWeakness = averageScore < 60 && assessmentMetrics.length >= 3

    // Attendance metrics
    const totalAttendance = attendanceRecords?.length || 0
    const presentCount = attendanceRecords?.filter(a => a.status === 'present' || a.status === 'late').length || 0
    const attendanceRate = totalAttendance > 0 ? (presentCount / totalAttendance) * 100 : 100

    // Engagement metrics
    const engagementScores = engagementRecords?.map(e => ({
      participation: e.participation_score || 0,
      behavioral: e.behavioral_score || 0,
      voiceTone: e.voice_tone_score || 0,
      questionFrequency: e.question_frequency || 0,
      date: e.date,
    })) || []

    const avgEngagement = engagementScores.length > 0
      ? engagementScores.reduce((sum, e) => 
          sum + (e.participation + e.behavioral + e.voiceTone) / 3, 0
        ) / engagementScores.length
      : 5 // neutral

    // Determine trend
    let trend: 'improving' | 'stable' | 'declining' = 'stable'
    if (assessmentMetrics.length >= 3) {
      const recentAvg = (assessmentMetrics[0].percentage + assessmentMetrics[1].percentage) / 2
      const olderAvg = (assessmentMetrics[assessmentMetrics.length - 2].percentage + assessmentMetrics[assessmentMetrics.length - 1].percentage) / 2
      if (recentAvg > olderAvg + 5) trend = 'improving'
      else if (recentAvg < olderAvg - 5) trend = 'declining'
    }

    // ========================================================================
    // 8. PREPARE DATA FOR AI ANALYSIS
    // ========================================================================
    const analysisData = {
      student: {
        id: student.id,
        name: student.name,
        class: student.class.name,
        gradeLevel: student.class.grade_level,
      },
      assessmentData: {
        count: assessmentMetrics.length,
        averageScore: averageScore.toFixed(2),
        hasConceptWeakness,
        trend,
        assessments: assessmentMetrics,
        scoresBySubject: assessmentMetrics.reduce((acc: any, a) => {
          if (!acc[a.subject]) acc[a.subject] = []
          acc[a.subject].push(a.percentage)
          return acc
        }, {}),
      },
      attendanceData: {
        totalDays: totalAttendance,
        presentDays: presentCount,
        attendanceRate: attendanceRate.toFixed(2),
        recentPattern: attendanceRecords?.slice(0, 10).map(a => ({
          date: a.date,
          status: a.status,
        })) || [],
      },
      engagementData: {
        averageEngagement: avgEngagement.toFixed(2),
        participationTrend: engagementScores.slice(0, 10).map(e => e.participation),
        behavioralTrend: engagementScores.slice(0, 10).map(e => e.behavioral),
        questionFrequencyAvg: engagementScores.length > 0
          ? (engagementScores.reduce((sum, e) => sum + e.questionFrequency, 0) / engagementScores.length).toFixed(2)
          : 0,
      },
      correlationIndicators: {
        lowScoreWithLowAttendance: averageScore < 60 && attendanceRate < 80,
        lowScoreWithLowEngagement: averageScore < 60 && avgEngagement < 5,
        allFactorsConcern: averageScore < 60 && attendanceRate < 80 && avgEngagement < 5,
      },
    }

    console.log('📊 Analysis Data Prepared:', {
      avgScore: averageScore.toFixed(2),
      attendance: attendanceRate.toFixed(2),
      engagement: avgEngagement.toFixed(2),
    })

    // ========================================================================
    // 9. CALL OPENAI FOR COMPREHENSIVE ANALYSIS
    // ========================================================================
    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: LEARNING_GAP_ANALYSIS_PROMPT,
        },
        {
          role: 'user',
          content: `Analyze the following student data and provide comprehensive learning gap analysis:

${JSON.stringify(analysisData, null, 2)}

SPECIFIC REQUIREMENTS:
1. Identify concept weaknesses from assessment data
2. Analyze correlation between scores, attendance, and engagement
3. Provide root cause analysis with confidence levels
4. Suggest immediate, short-term, and long-term interventions
5. Create personalized improvement plan with weekly goals
6. Explain all AI reasoning transparently

Return complete JSON structure as specified.`,
        },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.6, // Slightly lower for more consistent analysis
      max_tokens: 4000,
    })

    const responseContent = completion.choices[0].message.content

    if (!responseContent) {
      throw new Error('OpenAI returned empty response')
    }

    // ========================================================================
    // 10. PARSE AND ENHANCE AI RESPONSE
    // ========================================================================
    let aiAnalysis: any
    try {
      aiAnalysis = JSON.parse(responseContent)
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError)
      throw new Error('AI generated invalid JSON format')
    }

    // Add correlation analysis from our calculations
    const correlationAnalysis: CorrelationAnalysis = {
      attendanceCorrelation: {
        attendanceRate: parseFloat(attendanceRate.toFixed(2)),
        impactLevel: attendanceRate < 70 ? 'high' : attendanceRate < 85 ? 'moderate' : 'low',
        insight: attendanceRate < 80
          ? `Low attendance (${attendanceRate.toFixed(0)}%) is likely contributing to performance issues. Missing class means missing instruction and practice.`
          : attendanceRate < 90
          ? `Moderate attendance (${attendanceRate.toFixed(0)}%) may have some impact. Consistency would help.`
          : `Good attendance (${attendanceRate.toFixed(0)}%) - attendance is not a primary concern.`,
      },
      engagementCorrelation: {
        averageEngagement: parseFloat(avgEngagement.toFixed(2)),
        impactLevel: avgEngagement < 4 ? 'high' : avgEngagement < 6 ? 'moderate' : 'low',
        insight: avgEngagement < 5
          ? `Low engagement (${avgEngagement.toFixed(1)}/10) suggests student may be disinterested or struggling with material.`
          : avgEngagement < 7
          ? `Moderate engagement (${avgEngagement.toFixed(1)}/10) - there's room for improvement in class participation.`
          : `Good engagement (${avgEngagement.toFixed(1)}/10) - student is generally participating well.`,
      },
      combinedImpact: analysisData.correlationIndicators.allFactorsConcern
        ? 'Critical: Low scores combined with low attendance and engagement indicate multiple compounding issues requiring immediate intervention.'
        : analysisData.correlationIndicators.lowScoreWithLowAttendance || analysisData.correlationIndicators.lowScoreWithLowEngagement
        ? 'Moderate: Performance issues are correlated with other factors. Addressing attendance/engagement may improve scores.'
        : 'Low: Performance issues appear isolated to academic content rather than behavioral factors.',
    }

    // ========================================================================
    // 11. BUILD COMPLETE RESPONSE
    // ========================================================================
    const completeAnalysis: LearningGapAnalysis = {
      studentInfo: {
        id: student.id,
        name: student.name,
        class: student.class.name,
        analysisDate: new Date().toISOString(),
      },
      conceptWeaknesses: aiAnalysis.conceptWeaknesses || [],
      correlationAnalysis,
      rootCauseAnalysis: aiAnalysis.rootCauseAnalysis || {
        primaryFactors: [],
        contributingFactors: [],
        systemicIssues: [],
      },
      interventionStrategies: aiAnalysis.interventionStrategies || {
        immediate: [],
        shortTerm: [],
        longTerm: [],
      },
      teachingStrategies: aiAnalysis.teachingStrategies || {
        differentiationApproaches: [],
        assessmentModifications: [],
        engagementTactics: [],
      },
      personalizedPlan: aiAnalysis.personalizedPlan || {
        studentProfile: {
          strengths: [],
          weaknesses: [],
          learningStyle: 'multimodal',
          motivators: [],
        },
        weeklyGoals: [],
        progressMonitoring: [],
        parentCommunication: {
          keyPoints: [],
          suggestedHomeSupport: [],
          progressIndicators: [],
        },
      },
      explainableAI: aiAnalysis.explainableAI || {
        decisionProcess: [],
        dataPoints: [],
        alternativeHypotheses: [],
        confidenceScore: 0,
        limitations: [],
      },
      summary: aiAnalysis.summary || {
        overallStatus: 'no_gaps',
        keyFindings: [],
        priorityActions: [],
        estimatedImprovementTime: '2-4 weeks',
      },
    }

    // ========================================================================
    // 12. SAVE TO DATABASE (for tracking)
    // ========================================================================
    const significantGaps = completeAnalysis.conceptWeaknesses.filter(
      cw => cw.severity === 'high' || cw.severity === 'critical'
    )

    if (significantGaps.length > 0) {
      const gapsToSave = significantGaps.map(gap => ({
        student_id: studentId,
        class_id: classId,
        topic: gap.topic,
        description: `${gap.subject}: Average score ${gap.averageScore.toFixed(0)}% across ${gap.assessmentCount} assessments. Trend: ${gap.trend}`,
        severity: gap.severity === 'critical' ? 'high' : gap.severity,
        detected_at: new Date().toISOString(),
        resolved: false,
      }))

      await supabase.from('learning_gaps').upsert(gapsToSave, {
        onConflict: 'student_id,topic',
      })
    }

    // ========================================================================
    // 13. RETURN SUCCESS RESPONSE
    // ========================================================================
    return NextResponse.json({
      success: true,
      message: 'Learning gap analysis completed',
      data: {
        analysis: completeAnalysis,
        metadata: {
          assessmentsAnalyzed: assessments?.length || 0,
          attendanceRecordsAnalyzed: attendanceRecords?.length || 0,
          engagementRecordsAnalyzed: engagementRecords?.length || 0,
          analysisDepth,
        },
        usage: {
          promptTokens: completion.usage?.prompt_tokens,
          completionTokens: completion.usage?.completion_tokens,
          totalTokens: completion.usage?.total_tokens,
        },
      },
    })

  } catch (error: any) {
    console.error('Learning gap detection error:', error)

    // ========================================================================
    // ERROR HANDLING
    // ========================================================================
    
    if (error.code === 'insufficient_quota') {
      return NextResponse.json(
        {
          success: false,
          error: 'API quota exceeded',
          message: 'OpenAI API quota exceeded. Please check billing.',
        },
        { status: 503 }
      )
    }

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation error',
          details: error.errors,
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Analysis failed',
        message: error.message || 'Failed to analyze learning gaps',
      },
      { status: 500 }
    )
  }
}

// ============================================================================
// EXPORT TYPES
// ============================================================================
export type {
  LearningGapAnalysis,
  ConceptWeakness,
  CorrelationAnalysis,
  RootCauseAnalysis,
  InterventionStrategy,
  TeachingStrategy,
  PersonalizedPlan,
  ExplainableAI,
}
