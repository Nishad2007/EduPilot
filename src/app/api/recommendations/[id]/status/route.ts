import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { z } from 'zod'

const StatusUpdateSchema = z.object({
  status: z.enum(['pending', 'in_progress', 'completed', 'dismissed']),
})

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createServerClient()
    
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = StatusUpdateSchema.parse(body)

    // Update recommendation status
    const { data, error } = await supabase
      .from('recommendations')
      .update({ status: validatedData.status })
      .eq('id', params.id)
      .eq('teacher_id', session.user.id)
      .select()
      .single()

    if (error) {
      throw error
    }

    return NextResponse.json({
      success: true,
      recommendation: data,
    })
  } catch (error: any) {
    console.error('Status update error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: error.message || 'Failed to update status' },
      { status: 500 }
    )
  }
}
