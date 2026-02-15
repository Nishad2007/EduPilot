import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { z } from 'zod'

const ML_API_URL = process.env.ML_API_URL || 'http://localhost:8001'

export async function POST(
  request: NextRequest,
  { params }: { params: { studentId: string } }
) {
  try {
    const supabase = createServerClient()
    
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const studentId = params.studentId

    // Verify student access (must be in teacher's class)
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('*, classes!inner(teacher_id)')
      .eq('id', studentId)
      .single()

    if (studentError || !student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    // @ts-ignore
    if (student.classes.teacher_id !== session.user.id) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    // Call ML microservice
    const mlResponse = await fetch(`${ML_API_URL}/api/ai/predict/${studentId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ use_cache: true }),
    })

    if (!mlResponse.ok) {
      throw new Error('ML service request failed')
    }

    const mlData = await mlResponse.json()

    return NextResponse.json({
      success: true,
      data: mlData.data,
    })
  } catch (error: any) {
    console.error('ML prediction error:', error)

    return NextResponse.json(
      { error: error.message || 'Failed to generate ML predictions' },
      { status: 500 }
    )
  }
}
