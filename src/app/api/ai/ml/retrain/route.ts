import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'

const ML_API_URL = process.env.ML_API_URL || 'http://localhost:8001'

export async function POST(request: NextRequest) {
  try {
    const supabase = createServerClient()
    
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // TODO: Add admin role check
    // Only admins should be able to trigger retraining

    const body = await request.json()
    const force = body.force || false

    // Call ML microservice to retrain models
    const mlResponse = await fetch(`${ML_API_URL}/api/ai/retrain`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ force }),
    })

    if (!mlResponse.ok) {
      throw new Error('ML service retraining request failed')
    }

    const mlData = await mlResponse.json()

    return NextResponse.json({
      success: true,
      message: mlData.message,
    })
  } catch (error: any) {
    console.error('Model retraining error:', error)

    return NextResponse.json(
      { error: error.message || 'Failed to trigger model retraining' },
      { status: 500 }
    )
  }
}
