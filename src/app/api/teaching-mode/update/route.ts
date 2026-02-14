import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import { TeachingMode } from '@/lib/ai/teaching-modes'

export async function POST(request: NextRequest) {
  try {
    const supabase = createServerClient()
    
    // Check if supabase is available
    if (!supabase) {
      const { mode } = await request.json()
      return NextResponse.json({
        success: true,
        message: `Teaching mode updated to ${mode} (demo mode)`,
      })
    }
    
    const { data: { session } } = await supabase.auth.getSession().catch(() => ({ data: { session: null } }))

    if (!session) {
      const { mode } = await request.json()
      return NextResponse.json({
        success: true,
        message: `Teaching mode updated to ${mode} (demo mode)`,
      })
    }

    const { teacherId, mode } = await request.json()

    // Verify the teacher is updating their own settings
    if (teacherId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Upsert teacher settings
    const { error } = await supabase
      .from('teacher_settings')
      .upsert({
        teacher_id: teacherId,
        teaching_mode: mode as TeachingMode,
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'teacher_id',
      })

    if (error) {
      throw error
    }

    // Log the mode change
    await supabase
      .from('teaching_mode_history')
      .insert({
        teacher_id: teacherId,
        mode: mode as TeachingMode,
        changed_at: new Date().toISOString(),
      })

    return NextResponse.json({
      success: true,
      message: `Teaching mode updated to ${mode}`,
    })
  } catch (error) {
    console.error('Teaching mode update error:', error)
    return NextResponse.json(
      { error: 'Failed to update teaching mode' },
      { status: 500 }
    )
  }
}
