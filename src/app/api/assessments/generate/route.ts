import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { openai, MODEL } from '@/lib/openai/client'
import { ASSESSMENT_GENERATION_PROMPT } from '@/lib/openai/prompts'
import { z } from 'zod'

const AssessmentRequestSchema = z.object({
  classId: z.string().uuid(),
  topic: z.string().min(1),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  gradeLevel: z.string(),
  numberOfQuestions: z.number().min(1).max(20),
  questionTypes: z.array(z.enum(['multiple_choice', 'short_answer', 'essay'])),
})

export async function POST(request: NextRequest) {
  try {
    const supabase = createServerClient()
    
    // Check authentication
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Parse and validate request
    const body = await request.json()
    const validatedData = AssessmentRequestSchema.parse(body)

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

    // Generate assessment using OpenAI
    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: ASSESSMENT_GENERATION_PROMPT,
        },
        {
          role: 'user',
          content: `Generate a ${validatedData.difficulty} difficulty assessment for grade ${validatedData.gradeLevel} students on the topic: "${validatedData.topic}". 
          
Include ${validatedData.numberOfQuestions} questions with the following types: ${validatedData.questionTypes.join(', ')}.
          
Return only valid JSON with the specified structure.`,
        },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
    })

    const generatedAssessment = JSON.parse(completion.choices[0].message.content || '{}')

    // Save to database
    const { data: assessment, error: insertError } = await supabase
      .from('assessments')
      .insert({
        class_id: validatedData.classId,
        teacher_id: session.user.id,
        title: `${validatedData.topic} Assessment`,
        description: `AI-generated ${validatedData.difficulty} level assessment`,
        topic: validatedData.topic,
        difficulty: validatedData.difficulty,
        questions: generatedAssessment.questions,
        total_points: generatedAssessment.total_points,
      })
      .select()
      .single()

    if (insertError) {
      throw insertError
    }

    return NextResponse.json({ 
      success: true, 
      assessment,
      message: 'Assessment generated successfully' 
    })
  } catch (error: any) {
    console.error('Assessment generation error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: error.message || 'Failed to generate assessment' },
      { status: 500 }
    )
  }
}
