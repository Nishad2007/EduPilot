import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'

/**
 * API to simulate a live class session
 * Generates random engagement metrics (voice, questions, behavior)
 * to show off the AI Analysis features.
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = createServerClient()
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ success: false, error: 'Auth required' }, { status: 401 })
    }

    const { classId } = await request.json()
    if (!classId) {
      return NextResponse.json({ success: false, error: 'classId is required' }, { status: 400 })
    }

    // 1. Get all students in this class
    const { data: students, error: studentError } = await supabase
      .from('students')
      .select('id')
      .eq('class_id', classId)

    if (studentError || !students) {
      throw new Error('Failed to fetch students for simulation')
    }

    console.log(`🎲 Simulating session for ${students.length} students in class ${classId}`)

    const today = new Date().toISOString().split('T')[0]

    // 2. Generate engagement logs
    const logs = students.map(student => {
      // Create random "personas" for this session
      const rand = Math.random()
      let voiceTone, questions, behavior, participation

      if (rand > 0.8) { // Highly Engaged
        voiceTone = 8 + Math.random() * 2
        questions = Math.floor(Math.random() * 5) + 3
        behavior = 9 + Math.random()
        participation = 90 + Math.random() * 10
      } else if (rand > 0.3) { // Normal
        voiceTone = 5 + Math.random() * 3
        questions = Math.floor(Math.random() * 3)
        behavior = 7 + Math.random() * 2
        participation = 60 + Math.random() * 30
      } else { // Low Engagement
        voiceTone = 1 + Math.random() * 3
        questions = 0
        behavior = 4 + Math.random() * 3
        participation = 20 + Math.random() * 30
      }

      return {
        student_id: student.id,
        class_id: classId,
        teacher_id: session.user.id,
        date: today,
        voice_tone_score: parseFloat(voiceTone.toFixed(2)),
        question_frequency: questions,
        behavioral_score: parseFloat(behavior.toFixed(2)),
        participation_score: parseFloat(participation.toFixed(2))
      }
    })

    // 3. Upsert logs (replace if today already exists for that student)
    const { error: upsertError } = await supabase
      .from('engagement_logs')
      .upsert(logs, { onConflict: 'student_id,date' })

    if (upsertError) throw upsertError

    return NextResponse.json({
      success: true,
      message: `Successfully simulated session data for ${students.length} students.`,
      timestamp: new Date().toISOString()
    })

  } catch (error: any) {
    console.error('Simulation Error:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
