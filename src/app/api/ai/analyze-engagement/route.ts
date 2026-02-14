import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { openai, MODEL } from '@/lib/openai/client'
import { z } from 'zod'
import { anonymizeStudent, createPrivacySafeContext, validateNoPII } from '@/lib/privacy/anonymization'

// ============================================================================
// REQUEST VALIDATION SCHEMA
// ============================================================================

const EngagementAnalysisRequestSchema = z.object({
  studentId: z.string().uuid('Invalid student ID').optional(),
  classId: z.string().uuid('Invalid class ID'),
  timeframe: z.enum(['today', 'week', 'month', 'all']).default('month'),
  includeRecommendations: z.boolean().default(true),
})

// ============================================================================
// RESPONSE TYPE DEFINITIONS
// ============================================================================

export interface EngagementMetrics {
  voiceToneScore: number // 0-10
  questionFrequency: number // count
  participationScore: number // 0-10
  behavioralScore: number // 0-10
  sessionCount: number
  dateRange: {
    start: string
    end: string
  }
}

export interface EngagementIndex {
  overallScore: number // 0-100
  level: 'critical' | 'low' | 'moderate' | 'good' | 'excellent'
  breakdown: {
    voiceTone: number // 0-25
    questioning: number // 0-25
    participation: number // 0-25
    behavior: number // 0-25
  }
  trend: 'improving' | 'stable' | 'declining'
  calculation: {
    formula: string
    components: {
      name: string
      rawValue: number
      normalizedValue: number
      weight: number
      contribution: number
    }[]
  }
}

export interface StudentEngagementProfile {
  studentId: string
  studentName: string
  currentIndex: number
  previousIndex: number
  change: number
  percentChange: number
  strengths: string[]
  weaknesses: string[]
  concernLevel: 'none' | 'minor' | 'moderate' | 'serious' | 'critical'
}

export interface RecommendationStrategy {
  strategyType: 'interactive' | 'reinforcement' | 'advanced'
  title: string
  description: string
  techniques: {
    technique: string
    rationale: string
    implementation: string[]
    expectedOutcome: string
    timeframe: string
  }[]
  quickWins: string[]
  resources: string[]
}

interface InteractiveStrategy {
  focusAreas: string[]
  activities: {
    activity: string
    purpose: string
    duration: string
    materials: string[]
    steps: string[]
    assessment: string
  }[]
  classroomSetup: string
  engagementBoosters: string[]
}

interface ReinforcementStrategy {
  strengths: string[]
  areasToMaintain: string[]
  enhancementTactics: {
    tactic: string
    currentLevel: string
    targetLevel: string
    actions: string[]
  }[]
  sustainabilityPlan: string[]
}

export interface AdvancedStrategy {
  enrichmentOpportunities: string[]
  leadershipRoles: string[]
  challengeActivities: {
    activity: string
    cognitiveLevel: string
    autonomy: string
    collaboration: string
  }[]
  peerMentorship: {
    role: string
    benefits: string
    structure: string
  }
}

export interface ExplainableReasoning {
  indexCalculation: {
    step: string
    calculation: string
    result: number
    explanation: string
  }[]
  thresholdReasoning: {
    threshold: string
    studentScore: number
    category: string
    why: string
  }
  recommendationJustification: {
    chosenStrategy: string
    reasoning: string
    evidencePoints: string[]
    confidence: number
  }
  dataQuality: {
    sessionCount: number
    dateRange: string
    reliability: 'low' | 'moderate' | 'high' | 'very high'
    limitations: string[]
  }
}

export interface ClassEngagementSummary {
  totalStudents: number
  analyzedStudents: number
  averageEngagementIndex: number
  distribution: {
    critical: number
    low: number
    moderate: number
    good: number
    excellent: number
  }
  trends: {
    improving: number
    stable: number
    declining: number
  }
  topPerformers: StudentEngagementProfile[]
  needsAttention: StudentEngagementProfile[]
}

export interface EngagementAnalysis {
  timestamp: string
  scope: 'individual' | 'class'
  studentProfile?: StudentEngagementProfile
  classProfile?: ClassEngagementSummary
  engagementMetrics: EngagementMetrics
  engagementIndex: EngagementIndex
  recommendation: RecommendationStrategy
  strategyDetails: InteractiveStrategy | ReinforcementStrategy | AdvancedStrategy
  explainableReasoning: ExplainableReasoning
}

// ============================================================================
// ENGAGEMENT INDEX CALCULATION
// ============================================================================

function calculateEngagementIndex(metrics: {
  voiceTone: number
  questionFrequency: number
  participation: number
  behavioral: number
  questionFrequencyMax?: number
}): EngagementIndex {
  // Normalize question frequency (0-10 scale)
  const maxQuestions = metrics.questionFrequencyMax || 10
  const normalizedQuestions = Math.min((metrics.questionFrequency / maxQuestions) * 10, 10)

  // Calculate weighted components (each worth 25 points)
  const voiceToneComponent = (metrics.voiceTone / 10) * 25
  const questioningComponent = (normalizedQuestions / 10) * 25
  const participationComponent = (metrics.participation / 10) * 25
  const behaviorComponent = (metrics.behavioral / 10) * 25

  // Overall score (0-100)
  const overallScore = voiceToneComponent + questioningComponent + participationComponent + behaviorComponent

  // Determine level
  let level: 'critical' | 'low' | 'moderate' | 'good' | 'excellent'
  if (overallScore < 30) level = 'critical'
  else if (overallScore < 50) level = 'low'
  else if (overallScore < 75) level = 'moderate'
  else if (overallScore < 90) level = 'good'
  else level = 'excellent'

  return {
    overallScore: Math.round(overallScore * 10) / 10,
    level,
    breakdown: {
      voiceTone: Math.round(voiceToneComponent * 10) / 10,
      questioning: Math.round(questioningComponent * 10) / 10,
      participation: Math.round(participationComponent * 10) / 10,
      behavior: Math.round(behaviorComponent * 10) / 10,
    },
    trend: 'stable', // Will be calculated from historical data
    calculation: {
      formula: '(VoiceTone/10 * 25) + (Questions/max * 10 / 10 * 25) + (Participation/10 * 25) + (Behavior/10 * 25)',
      components: [
        {
          name: 'Voice Tone',
          rawValue: metrics.voiceTone,
          normalizedValue: metrics.voiceTone / 10,
          weight: 0.25,
          contribution: voiceToneComponent,
        },
        {
          name: 'Question Frequency',
          rawValue: metrics.questionFrequency,
          normalizedValue: normalizedQuestions / 10,
          weight: 0.25,
          contribution: questioningComponent,
        },
        {
          name: 'Participation',
          rawValue: metrics.participation,
          normalizedValue: metrics.participation / 10,
          weight: 0.25,
          contribution: participationComponent,
        },
        {
          name: 'Behavior',
          rawValue: metrics.behavioral,
          normalizedValue: metrics.behavioral / 10,
          weight: 0.25,
          contribution: behaviorComponent,
        },
      ],
    },
  }
}

// ============================================================================
// AI PROMPT TEMPLATE
// ============================================================================

const ENGAGEMENT_STRATEGY_PROMPT = `You are an expert educational psychologist and classroom engagement specialist.

Your task is to analyze student engagement data and provide evidence-based strategies tailored to the engagement level.

ENGAGEMENT LEVELS AND STRATEGIES:
1. CRITICAL (<30): Immediate intervention, crisis management
2. LOW (30-50): Interactive strategies to rebuild engagement
3. MODERATE (50-75): Reinforcement strategies to maintain and improve
4. GOOD (75-90): Advanced strategies to challenge and inspire
5. EXCELLENT (90-100): Leadership and enrichment opportunities

STRATEGY REQUIREMENTS:
- Specific, actionable techniques
- Evidence-based educational practices
- Realistic implementation steps
- Clear expected outcomes
- Appropriate for engagement level

Return ONLY valid JSON matching the exact structure specified.

JSON STRUCTURE:
{
  "strategyType": "interactive|reinforcement|advanced",
  "title": "string",
  "description": "string",
  "techniques": [
    {
      "technique": "string",
      "rationale": "why this works for this engagement level",
      "implementation": ["step 1", "step 2", "step 3"],
      "expectedOutcome": "measurable outcome",
      "timeframe": "1 week|2 weeks|1 month"
    }
  ],
  "quickWins": ["quick action 1", "quick action 2"],
  "resources": ["resource 1", "resource 2"],
  
  // For LOW engagement (<50):
  "interactiveStrategy": {
    "focusAreas": ["area 1", "area 2"],
    "activities": [
      {
        "activity": "activity name",
        "purpose": "specific purpose",
        "duration": "time needed",
        "materials": ["material 1", "material 2"],
        "steps": ["step 1", "step 2"],
        "assessment": "how to measure success"
      }
    ],
    "classroomSetup": "recommended setup",
    "engagementBoosters": ["booster 1", "booster 2"]
  },
  
  // For MODERATE engagement (50-75):
  "reinforcementStrategy": {
    "strengths": ["strength 1", "strength 2"],
    "areasToMaintain": ["area 1", "area 2"],
    "enhancementTactics": [
      {
        "tactic": "specific tactic",
        "currentLevel": "where they are",
        "targetLevel": "where to go",
        "actions": ["action 1", "action 2"]
      }
    ],
    "sustainabilityPlan": ["sustain 1", "sustain 2"]
  },
  
  // For GOOD/EXCELLENT engagement (>75):
  "advancedStrategy": {
    "enrichmentOpportunities": ["opportunity 1", "opportunity 2"],
    "leadershipRoles": ["role 1", "role 2"],
    "challengeActivities": [
      {
        "activity": "challenging activity",
        "cognitiveLevel": "Bloom's level",
        "autonomy": "level of independence",
        "collaboration": "peer work opportunities"
      }
    ],
    "peerMentorship": {
      "role": "mentor role",
      "benefits": "benefits to mentor and mentee",
      "structure": "how to structure"
    }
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
        },
        { status: 401 }
      )
    }

    // ========================================================================
    // 2. REQUEST VALIDATION
    // ========================================================================
    const body = await request.json()
    const validationResult = EngagementAnalysisRequestSchema.safeParse(body)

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

    const { studentId, classId, timeframe, includeRecommendations } = validationResult.data

    // ========================================================================
    // 3. VERIFY ACCESS
    // ========================================================================
    const { data: classData, error: classError } = await supabase
      .from('classes')
      .select('*')
      .eq('id', classId)
      .eq('teacher_id', session.user.id)
      .single()

    if (classError || !classData) {
      return NextResponse.json(
        {
          success: false,
          error: 'Class not found or access denied',
        },
        { status: 404 }
      )
    }

    // ========================================================================
    // 4. CALCULATE DATE RANGE
    // ========================================================================
    const endDate = new Date()
    let startDate = new Date()
    
    switch (timeframe) {
      case 'today':
        startDate.setHours(0, 0, 0, 0)
        break
      case 'week':
        startDate.setDate(startDate.getDate() - 7)
        break
      case 'month':
        startDate.setMonth(startDate.getMonth() - 1)
        break
      case 'all':
        startDate = new Date(0) // Beginning of time
        break
    }

    // ========================================================================
    // 5. FETCH ENGAGEMENT DATA
    // ========================================================================
    let query = supabase
      .from('engagement_logs')
      .select(`
        *,
        student:students(id, first_name, last_name)
      `)
      .eq('class_id', classId)
      .gte('date', startDate.toISOString().split('T')[0])
      .lte('date', endDate.toISOString().split('T')[0])

    if (studentId) {
      query = query.eq('student_id', studentId)
    }

    const { data: engagementLogs, error: logsError } = await query

    if (logsError) {
      throw logsError
    }

    if (!engagementLogs || engagementLogs.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'No engagement data found for specified criteria',
          message: 'Try a different timeframe or ensure engagement data has been recorded',
        },
        { status: 404 }
      )
    }

    console.log(`📊 Analyzing ${engagementLogs.length} engagement records`)

    // ========================================================================
    // 6. CALCULATE METRICS
    // ========================================================================
    
    if (studentId) {
      // Individual student analysis
      const avgVoiceTone = engagementLogs.reduce((sum, log) => sum + (log.voice_tone_score || 0), 0) / engagementLogs.length
      const avgParticipation = engagementLogs.reduce((sum, log) => sum + (log.participation_score || 0), 0) / engagementLogs.length
      const avgBehavioral = engagementLogs.reduce((sum, log) => sum + (log.behavioral_score || 0), 0) / engagementLogs.length
      const avgQuestions = engagementLogs.reduce((sum, log) => sum + (log.question_frequency || 0), 0) / engagementLogs.length
      const maxQuestions = Math.max(...engagementLogs.map(log => log.question_frequency || 0), 10)

      const metrics: EngagementMetrics = {
        voiceToneScore: avgVoiceTone,
        questionFrequency: avgQuestions,
        participationScore: avgParticipation,
        behavioralScore: avgBehavioral,
        sessionCount: engagementLogs.length,
        dateRange: {
          start: startDate.toISOString().split('T')[0],
          end: endDate.toISOString().split('T')[0],
        },
      }

      const engagementIndex = calculateEngagementIndex({
        voiceTone: avgVoiceTone,
        questionFrequency: avgQuestions,
        participation: avgParticipation,
        behavioral: avgBehavioral,
        questionFrequencyMax: maxQuestions,
      })

      // Calculate trend from historical data
      if (engagementLogs.length >= 3) {
        const sortedLogs = [...engagementLogs].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        const recentHalf = sortedLogs.slice(Math.floor(sortedLogs.length / 2))
        const olderHalf = sortedLogs.slice(0, Math.floor(sortedLogs.length / 2))

        const recentAvg = recentHalf.reduce((sum, log) => 
          sum + ((log.voice_tone_score + log.participation_score + log.behavioral_score) / 3), 0
        ) / recentHalf.length

        const olderAvg = olderHalf.reduce((sum, log) => 
          sum + ((log.voice_tone_score + log.participation_score + log.behavioral_score) / 3), 0
        ) / olderHalf.length

        if (recentAvg > olderAvg + 0.5) engagementIndex.trend = 'improving'
        else if (recentAvg < olderAvg - 0.5) engagementIndex.trend = 'declining'
      }

      // PRIVACY: Anonymize student for AI prompt
      const studentInfo = engagementLogs[0].student
      const studentName = `${studentInfo.first_name} ${studentInfo.last_name}`
      
      // Create anonymized version for AI processing
      const anonymizedStudent = anonymizeStudent(
        { id: studentId!, grade_level: classData.grade_level },
        { averageScore: engagementIndex.overallScore, engagementScore: engagementIndex.overallScore }
      )

      // Create student profile
      const studentProfile: StudentEngagementProfile = {
        studentId: studentId!,
        studentName,
        currentIndex: engagementIndex.overallScore,
        previousIndex: 0, // Would need historical comparison
        change: 0,
        percentChange: 0,
        strengths: [],
        weaknesses: [],
        concernLevel: engagementIndex.level === 'critical' ? 'critical' :
                     engagementIndex.level === 'low' ? 'serious' :
                     engagementIndex.level === 'moderate' ? 'moderate' : 'none',
      }

      // Identify strengths and weaknesses
      const components = engagementIndex.breakdown
      if (components.voiceTone >= 20) studentProfile.strengths.push('Positive voice tone')
      else if (components.voiceTone < 12.5) studentProfile.weaknesses.push('Voice tone needs improvement')

      if (components.questioning >= 20) studentProfile.strengths.push('Active questioning')
      else if (components.questioning < 12.5) studentProfile.weaknesses.push('Low question frequency')

      if (components.participation >= 20) studentProfile.strengths.push('Strong participation')
      else if (components.participation < 12.5) studentProfile.weaknesses.push('Limited participation')

      if (components.behavior >= 20) studentProfile.strengths.push('Excellent behavior')
      else if (components.behavior < 12.5) studentProfile.weaknesses.push('Behavioral concerns')

      // ====================================================================
      // 7. GENERATE AI RECOMMENDATIONS
      // ====================================================================
      let recommendation: RecommendationStrategy
      let strategyDetails: any

      if (includeRecommendations) {
        const strategyType = engagementIndex.overallScore < 50 ? 'interactive' :
                            engagementIndex.overallScore < 75 ? 'reinforcement' : 'advanced'

        // PRIVACY-PRESERVING AI PROMPT
        // CRITICAL: No student names or PII sent to OpenAI
        const privacySafePrompt = `Generate engagement strategy for:

ANONYMOUS STUDENT ID: ${anonymizedStudent.anonymousId}
GRADE LEVEL: ${anonymizedStudent.grade}
ENGAGEMENT INDEX: ${engagementIndex.overallScore}/100 (${engagementIndex.level})
TREND: ${engagementIndex.trend}

COMPONENT SCORES (DERIVED METRICS ONLY - NO RAW DATA):
- Voice Tone Score: ${metrics.voiceToneScore.toFixed(1)}/10 (${components.voiceTone.toFixed(1)}/25 points)
  [Derived metric from prosody analysis - no audio stored]
- Questions: ${metrics.questionFrequency.toFixed(1)} per session (${components.questioning.toFixed(1)}/25 points)
  [Count only - no content stored]
- Participation Score: ${metrics.participationScore.toFixed(1)}/10 (${components.participation.toFixed(1)}/25 points)
  [Derived metric - no raw data]
- Behavior Score: ${metrics.behavioralScore.toFixed(1)}/10 (${components.behavior.toFixed(1)}/25 points)
  [Observational metric only]

PERFORMANCE LEVEL: ${anonymizedStudent.performanceLevel}
ENGAGEMENT LEVEL: ${anonymizedStudent.engagementLevel}
RISK LEVEL: ${anonymizedStudent.riskLevel}

SESSIONS ANALYZED: ${metrics.sessionCount}
TIMEFRAME: ${metrics.dateRange.start} to ${metrics.dateRange.end}

PRIVACY NOTICE: All student identity has been anonymized. This analysis uses only aggregated, derived metrics.

Generate ${strategyType} strategy with specific, actionable techniques.

Return complete JSON structure as specified.`

        // Validate no PII in prompt
        const promptValidation = validateNoPII({ prompt: privacySafePrompt })
        if (!promptValidation.isValid) {
          throw new Error(`PII detected in AI prompt: ${promptValidation.violations.join(', ')}`)
        }

        const completion = await openai.chat.completions.create({
          model: MODEL,
          messages: [
            {
              role: 'system',
              content: ENGAGEMENT_STRATEGY_PROMPT,
            },
            {
              role: 'user',
              content: privacySafePrompt,
            },
          ],
          response_format: { type: 'json_object' },
          temperature: 0.7,
          max_tokens: 3000,
        })

        const aiResponse = JSON.parse(completion.choices[0].message.content || '{}')
        
        recommendation = {
          strategyType: aiResponse.strategyType || strategyType,
          title: aiResponse.title || `${strategyType.charAt(0).toUpperCase() + strategyType.slice(1)} Engagement Strategy`,
          description: aiResponse.description || '',
          techniques: aiResponse.techniques || [],
          quickWins: aiResponse.quickWins || [],
          resources: aiResponse.resources || [],
        }

        strategyDetails = aiResponse.interactiveStrategy || aiResponse.reinforcementStrategy || aiResponse.advancedStrategy || {}
      } else {
        // Basic recommendation without AI
        const strategyType = engagementIndex.overallScore < 50 ? 'interactive' :
                            engagementIndex.overallScore < 75 ? 'reinforcement' : 'advanced'
        
        recommendation = {
          strategyType,
          title: `${strategyType.charAt(0).toUpperCase() + strategyType.slice(1)} Engagement Strategy`,
          description: `Recommended strategy based on engagement index of ${engagementIndex.overallScore}`,
          techniques: [],
          quickWins: [],
          resources: [],
        }
        strategyDetails = {}
      }

      // ====================================================================
      // 8. BUILD EXPLAINABLE REASONING
      // ====================================================================
      const explainableReasoning: ExplainableReasoning = {
        indexCalculation: engagementIndex.calculation.components.map((comp, idx) => ({
          step: `Step ${idx + 1}: Calculate ${comp.name}`,
          calculation: `${comp.rawValue} / 10 * 25 = ${comp.contribution.toFixed(2)}`,
          result: comp.contribution,
          explanation: `${comp.name} scored ${comp.rawValue}/10, contributing ${comp.contribution.toFixed(1)} points (weight: ${comp.weight * 100}%)`,
        })),
        thresholdReasoning: {
          threshold: engagementIndex.overallScore < 50 ? '<50 (Low)' :
                     engagementIndex.overallScore < 75 ? '50-75 (Moderate)' : '>75 (Good/Excellent)',
          studentScore: engagementIndex.overallScore,
          category: engagementIndex.level,
          why: engagementIndex.overallScore < 50 
            ? 'Low engagement requires interactive strategies to rebuild student interest and participation'
            : engagementIndex.overallScore < 75
            ? 'Moderate engagement needs reinforcement to maintain current level and push toward excellence'
            : 'High engagement warrants advanced strategies, leadership opportunities, and enrichment',
        },
        recommendationJustification: {
          chosenStrategy: recommendation.strategyType,
          reasoning: `Based on engagement index of ${engagementIndex.overallScore}, ${recommendation.strategyType} strategy is most appropriate`,
          evidencePoints: [
            `Overall engagement: ${engagementIndex.overallScore}/100`,
            `Trend: ${engagementIndex.trend}`,
            `Sessions analyzed: ${metrics.sessionCount}`,
            ...studentProfile.weaknesses.map(w => `Weakness: ${w}`),
            ...studentProfile.strengths.map(s => `Strength: ${s}`),
          ],
          confidence: metrics.sessionCount >= 10 ? 0.9 : metrics.sessionCount >= 5 ? 0.75 : 0.6,
        },
        dataQuality: {
          sessionCount: metrics.sessionCount,
          dateRange: `${metrics.dateRange.start} to ${metrics.dateRange.end}`,
          reliability: metrics.sessionCount >= 15 ? 'very high' :
                      metrics.sessionCount >= 10 ? 'high' :
                      metrics.sessionCount >= 5 ? 'moderate' : 'low',
          limitations: [
            metrics.sessionCount < 10 ? 'Limited sample size may affect accuracy' : null,
            'Engagement data is observational and may not capture all factors',
            'External factors (home life, health) not considered',
          ].filter(Boolean) as string[],
        },
      }

      // ====================================================================
      // 9. RETURN INDIVIDUAL ANALYSIS
      // ====================================================================
      const analysis: EngagementAnalysis = {
        timestamp: new Date().toISOString(),
        scope: 'individual',
        studentProfile,
        engagementMetrics: metrics,
        engagementIndex,
        recommendation,
        strategyDetails,
        explainableReasoning,
      }

      return NextResponse.json({
        success: true,
        data: { analysis },
      })
    } else {
      // Class-wide analysis
      // Group by student and calculate individual indices
      const studentGroups = engagementLogs.reduce((groups: any, log) => {
        const sid = log.student_id
        if (!groups[sid]) {
          groups[sid] = {
            studentId: sid,
            studentName: `${log.student.first_name} ${log.student.last_name}`,
            logs: [],
          }
        }
        groups[sid].logs.push(log)
        return groups
      }, {})

      const studentProfiles: StudentEngagementProfile[] = Object.values(studentGroups).map((group: any) => {
        const logs = group.logs
        const avgVoiceTone = logs.reduce((sum: number, log: any) => sum + (log.voice_tone_score || 0), 0) / logs.length
        const avgParticipation = logs.reduce((sum: number, log: any) => sum + (log.participation_score || 0), 0) / logs.length
        const avgBehavioral = logs.reduce((sum: number, log: any) => sum + (log.behavioral_score || 0), 0) / logs.length
        const avgQuestions = logs.reduce((sum: number, log: any) => sum + (log.question_frequency || 0), 0) / logs.length

        const index = calculateEngagementIndex({
          voiceTone: avgVoiceTone,
          questionFrequency: avgQuestions,
          participation: avgParticipation,
          behavioral: avgBehavioral,
        })

        return {
          studentId: group.studentId,
          studentName: group.studentName,
          currentIndex: index.overallScore,
          previousIndex: 0,
          change: 0,
          percentChange: 0,
          strengths: [],
          weaknesses: [],
          concernLevel: index.level === 'critical' ? 'critical' :
                       index.level === 'low' ? 'serious' :
                       index.level === 'moderate' ? 'moderate' : 'none',
        }
      })

      // Calculate class summary
      const totalStudents = await supabase
        .from('students')
        .select('id', { count: 'exact' })
        .eq('class_id', classId)

      const distribution = {
        critical: studentProfiles.filter(s => s.currentIndex < 30).length,
        low: studentProfiles.filter(s => s.currentIndex >= 30 && s.currentIndex < 50).length,
        moderate: studentProfiles.filter(s => s.currentIndex >= 50 && s.currentIndex < 75).length,
        good: studentProfiles.filter(s => s.currentIndex >= 75 && s.currentIndex < 90).length,
        excellent: studentProfiles.filter(s => s.currentIndex >= 90).length,
      }

      const classSummary: ClassEngagementSummary = {
        totalStudents: totalStudents.count || 0,
        analyzedStudents: studentProfiles.length,
        averageEngagementIndex: studentProfiles.reduce((sum, s) => sum + s.currentIndex, 0) / studentProfiles.length,
        distribution,
        trends: {
          improving: 0, // Would need historical data
          stable: studentProfiles.length,
          declining: 0,
        },
        topPerformers: studentProfiles.sort((a, b) => b.currentIndex - a.currentIndex).slice(0, 5),
        needsAttention: studentProfiles.filter(s => s.currentIndex < 50).slice(0, 10),
      }

      return NextResponse.json({
        success: true,
        data: {
          analysis: {
            timestamp: new Date().toISOString(),
            scope: 'class',
            classProfile: classSummary,
          },
        },
      })
    }

  } catch (error: any) {
    console.error('Engagement analysis error:', error)

    return NextResponse.json(
      {
        success: false,
        error: 'Analysis failed',
        message: error.message || 'Failed to analyze engagement',
      },
      { status: 500 }
    )
  }
}

// ============================================================================
// EXPORT TYPES
// ============================================================================
export type {
  EngagementAnalysis,
  EngagementMetrics,
  EngagementIndex,
  StudentEngagementProfile,
  RecommendationStrategy,
  ExplainableReasoning,
}
