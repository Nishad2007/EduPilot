import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { openai } from '@/lib/openai/client'
import { z } from 'zod'

// ============================================================================
// REQUEST VALIDATION SCHEMA
// ============================================================================

const AssessmentRequestSchema = z.object({
  classId: z.string().min(1, 'Class ID is required'),
  subject: z.string().min(1, 'Subject is required'),
  difficulty: z.enum(['easy', 'medium', 'hard'], {
    errorMap: () => ({ message: 'Difficulty must be easy, medium, or hard' }),
  }),
  topic: z.string().min(3, 'Topic must be at least 3 characters'),
  curriculumStandard: z.string().optional(),
  gradeLevel: z.string().optional(),
})

// ============================================================================
// RESPONSE TYPE DEFINITIONS
// ============================================================================

export interface MCQQuestion {
  id: string
  type: 'mcq'
  question: string
  options: {
    id: string
    text: string
  }[]
  correctAnswer: string // option id
  explanation: string
  points: number
  difficultyLevel: 'easy' | 'medium' | 'hard'
  bloomsTaxonomy: string
}

export interface ShortAnswerQuestion {
  id: string
  type: 'short_answer'
  question: string
  expectedAnswer: string
  keyPoints: string[]
  points: number
  maxWords: number
  difficultyLevel: 'easy' | 'medium' | 'hard'
  bloomsTaxonomy: string
}

export interface AnalyticalQuestion {
  id: string
  type: 'analytical'
  question: string
  context?: string
  rubric: {
    criteria: string
    points: number
    description: string
  }[]
  totalPoints: number
  suggestedAnswer: string
  evaluationGuidelines: string[]
  difficultyLevel: 'easy' | 'medium' | 'hard'
  bloomsTaxonomy: string
}

export interface AssessmentResponse {
  metadata: {
    subject: string
    topic: string
    difficulty: 'easy' | 'medium' | 'hard'
    gradeLevel: string
    totalQuestions: number
    totalPoints: number
    estimatedTime: number // in minutes
    generatedAt: string
  }
  questions: {
    mcq: MCQQuestion[]
    shortAnswer: ShortAnswerQuestion[]
    analytical: AnalyticalQuestion[]
  }
  instructions: {
    general: string[]
    mcq: string
    shortAnswer: string
    analytical: string
  }
}

// ============================================================================
// AI PROMPT TEMPLATE
// ============================================================================

const ASSESSMENT_GENERATION_PROMPT = `You are an expert educational assessment designer with deep knowledge of curriculum standards, Bloom's Taxonomy, and pedagogical best practices.

Your task is to generate a comprehensive assessment that:
1. Aligns with the specified curriculum topic and difficulty level
2. Uses Bloom's Taxonomy to ensure cognitive depth
3. Provides clear, unambiguous questions
4. Includes detailed explanations and rubrics
5. Is age-appropriate and culturally sensitive

CRITICAL: Return ONLY valid JSON matching the exact structure specified. No additional text, no markdown, no explanations outside the JSON.

DIFFICULTY GUIDELINES:
- EASY: Basic recall, comprehension, simple application (Bloom's: Remember, Understand)
- MEDIUM: Application, analysis of familiar concepts (Bloom's: Apply, Analyze)
- HARD: Synthesis, evaluation, complex problem-solving (Bloom's: Evaluate, Create)

QUESTION REQUIREMENTS:
- 5 Multiple Choice Questions (MCQs):
  * 4 options each (A, B, C, D)
  * Only ONE correct answer
  * Plausible distractors (wrong answers that seem reasonable)
  * Clear explanation of why correct answer is right
  * 2-5 points each based on difficulty
  
- 3 Short Answer Questions:
  * Require 50-150 word responses
  * Have clear expected answers with key points
  * Test understanding and application
  * 5-10 points each
  
- 1 Analytical Question:
  * Requires deep thinking and synthesis
  * Includes detailed rubric with criteria
  * Has evaluation guidelines for teachers
  * 15-25 points total

JSON STRUCTURE:
{
  "metadata": {
    "subject": "string",
    "topic": "string",
    "difficulty": "easy|medium|hard",
    "gradeLevel": "string",
    "totalQuestions": 9,
    "totalPoints": number,
    "estimatedTime": number,
    "generatedAt": "ISO-8601 timestamp"
  },
  "questions": {
    "mcq": [
      {
        "id": "mcq-1",
        "type": "mcq",
        "question": "Clear question text?",
        "options": [
          {"id": "A", "text": "Option A text"},
          {"id": "B", "text": "Option B text"},
          {"id": "C", "text": "Option C text"},
          {"id": "D", "text": "Option D text"}
        ],
        "correctAnswer": "A",
        "explanation": "Why A is correct and others are wrong",
        "points": 2,
        "difficultyLevel": "easy",
        "bloomsTaxonomy": "Remember"
      }
    ],
    "shortAnswer": [
      {
        "id": "sa-1",
        "type": "short_answer",
        "question": "Question requiring explanation",
        "expectedAnswer": "Model answer",
        "keyPoints": ["Point 1", "Point 2", "Point 3"],
        "points": 8,
        "maxWords": 150,
        "difficultyLevel": "medium",
        "bloomsTaxonomy": "Apply"
      }
    ],
    "analytical": [
      {
        "id": "analytical-1",
        "type": "analytical",
        "question": "Complex question requiring analysis",
        "context": "Background information if needed",
        "rubric": [
          {
            "criteria": "Understanding of core concepts",
            "points": 8,
            "description": "Student demonstrates..."
          },
          {
            "criteria": "Analysis and reasoning",
            "points": 7,
            "description": "Student provides..."
          },
          {
            "criteria": "Synthesis and conclusions",
            "points": 5,
            "description": "Student connects..."
          }
        ],
        "totalPoints": 20,
        "suggestedAnswer": "Comprehensive model answer",
        "evaluationGuidelines": [
          "Look for evidence of...",
          "Award full points if...",
          "Partial credit for..."
        ],
        "difficultyLevel": "hard",
        "bloomsTaxonomy": "Evaluate"
      }
    ]
  },
  "instructions": {
    "general": [
      "Read all questions carefully before starting",
      "Manage your time: 5 min for MCQs, 10 min for short answers, 15 min for analytical",
      "Show all working for analytical questions"
    ],
    "mcq": "Choose the BEST answer for each question. Only one option is correct.",
    "shortAnswer": "Answer in 50-150 words. Include key concepts and examples.",
    "analytical": "Provide a detailed, well-reasoned response. Use examples and evidence to support your analysis."
  }
}

IMPORTANT RULES:
1. All questions must be directly related to the specified topic
2. Ensure age-appropriateness for the grade level
3. Use clear, concise language
4. Avoid ambiguity or trick questions
5. Make distractors plausible but clearly incorrect
6. Provide educational value in explanations
7. Balance coverage across different aspects of the topic
8. Return ONLY the JSON object, nothing else`

// ============================================================================
// API ROUTE HANDLER
// ============================================================================

export async function POST(request: NextRequest) {
  try {
    // ========================================================================
    // 1. AUTHENTICATION CHECK
    // ========================================================================
    const supabase = createServerClient()
    
    // Check if supabase is available
    let session = null
    if (supabase) {
      const result = await supabase.auth.getSession().catch(() => ({ data: { session: null } }))
      session = result.data.session
    }

    // For demo mode, skip authentication
    // if (!session) {
    //   return NextResponse.json(
    //     { 
    //       success: false, 
    //       error: 'Authentication required',
    //       message: 'Please log in to generate assessments' 
    //     },
    //     { status: 401 }
    //   )
    // }

    // ========================================================================
    // 2. REQUEST VALIDATION
    // ========================================================================
    const body = await request.json()
    const validationResult = AssessmentRequestSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation error',
          details: validationResult.error.errors.map((err) => ({
            field: err.path.join('.'),
            message: err.message,
          })),
        },
        { status: 400 }
      )
    }

    const { classId, subject, difficulty, topic, curriculumStandard, gradeLevel } = validationResult.data

    // ========================================================================
    // 3. VERIFY CLASS OWNERSHIP (OR USE DEMO DATA)
    // ========================================================================
    let classData = null
    
    if (supabase && session) {
      const { data, error } = await supabase
        .from('classes')
        .select('id, name, grade_level, subject')
        .eq('id', classId)
        .eq('teacher_id', session.user.id)
        .single()
        .catch(() => ({ data: null, error: true }))
      
      classData = data
    }
    
    // Use demo class data if not found
    if (!classData) {
      classData = {
        id: classId,
        name: subject + ' Class',
        grade_level: gradeLevel || '10',
        subject: subject,
      }
    }

    // ========================================================================
    // 4. PREPARE AI REQUEST
    // ========================================================================
    const effectiveGradeLevel = gradeLevel || classData.grade_level || 'High School'
    
    const userPrompt = `Generate an assessment with the following specifications:

SUBJECT: ${subject}
TOPIC: ${topic}
DIFFICULTY: ${difficulty}
GRADE LEVEL: ${effectiveGradeLevel}
${curriculumStandard ? `CURRICULUM STANDARD: ${curriculumStandard}` : ''}

CLASS CONTEXT: ${classData.name} (${classData.subject})

Generate exactly:
- 5 Multiple Choice Questions (varied difficulty within ${difficulty} level)
- 3 Short Answer Questions
- 1 Analytical Question

Ensure questions are:
1. Aligned with the topic: "${topic}"
2. Appropriate for grade level: ${effectiveGradeLevel}
3. At ${difficulty} difficulty level overall
4. Educationally valuable and fair
5. Free from bias and culturally appropriate

Return the complete JSON structure as specified.`

    console.log('🤖 Generating assessment with OpenAI...')
    console.log(`Topic: ${topic} | Subject: ${subject} | Difficulty: ${difficulty}`)

    // ========================================================================
    // 5. CALL OPENAI API
    // ========================================================================
    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: ASSESSMENT_GENERATION_PROMPT,
        },
        {
          role: 'user',
          content: userPrompt,
        },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7, // Balanced creativity
      max_tokens: 4000,
    })

    const responseContent = completion.choices[0].message.content

    if (!responseContent) {
      throw new Error('OpenAI returned empty response')
    }

    // ========================================================================
    // 6. PARSE AND VALIDATE AI RESPONSE
    // ========================================================================
    let assessment: AssessmentResponse
    try {
      assessment = JSON.parse(responseContent)
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError)
      throw new Error('AI generated invalid JSON format')
    }

    // Validate structure
    if (!assessment.questions || !assessment.metadata) {
      throw new Error('AI response missing required fields')
    }

    if (assessment.questions.mcq.length !== 5) {
      console.warn(`Expected 5 MCQs, got ${assessment.questions.mcq.length}`)
    }

    if (assessment.questions.shortAnswer.length !== 3) {
      console.warn(`Expected 3 short answers, got ${assessment.questions.shortAnswer.length}`)
    }

    if (assessment.questions.analytical.length !== 1) {
      console.warn(`Expected 1 analytical question, got ${assessment.questions.analytical.length}`)
    }

    // ========================================================================
    // 7. SAVE TO DATABASE (OPTIONAL - for history/reuse)
    // ========================================================================
    const allQuestions = [
      ...assessment.questions.mcq,
      ...assessment.questions.shortAnswer,
      ...assessment.questions.analytical,
    ]

    const { data: savedAssessment, error: saveError } = await supabase
      .from('assessments')
      .insert({
        class_id: classId,
        teacher_id: session.user.id,
        subject,
        title: `${topic} - ${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} Assessment`,
        topic,
        difficulty,
        questions: assessment.questions,
        metadata: assessment.metadata,
        total_points: assessment.metadata.totalPoints,
      })
      .select()
      .single()

    if (saveError) {
      console.error('Failed to save assessment:', saveError)
      // Continue anyway - return the assessment even if save fails
    }

    // ========================================================================
    // 8. RETURN SUCCESS RESPONSE
    // ========================================================================
    return NextResponse.json({
      success: true,
      message: 'Assessment generated successfully',
      data: {
        assessment,
        savedId: savedAssessment?.id,
        usage: {
          promptTokens: completion.usage?.prompt_tokens,
          completionTokens: completion.usage?.completion_tokens,
          totalTokens: completion.usage?.total_tokens,
        },
      },
    })

  } catch (error: any) {
    console.error('Assessment generation error:', error)

    // ========================================================================
    // ERROR HANDLING
    // ========================================================================
    
    // OpenAI specific errors
    if (error.code === 'insufficient_quota') {
      return NextResponse.json(
        {
          success: false,
          error: 'API quota exceeded',
          message: 'OpenAI API quota exceeded. Please check your billing settings.',
        },
        { status: 503 }
      )
    }

    if (error.code === 'rate_limit_exceeded') {
      return NextResponse.json(
        {
          success: false,
          error: 'Rate limit exceeded',
          message: 'Too many requests. Please try again in a moment.',
        },
        { status: 429 }
      )
    }

    // Validation errors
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

    // Generic error
    return NextResponse.json(
      {
        success: false,
        error: 'Assessment generation failed',
        message: error.message || 'An unexpected error occurred',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      },
      { status: 500 }
    )
  }
}

// ============================================================================
// EXPORT TYPES FOR FRONTEND
// ============================================================================
export type { AssessmentResponse, MCQQuestion, ShortAnswerQuestion, AnalyticalQuestion }
