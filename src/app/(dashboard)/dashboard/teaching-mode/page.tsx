'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/firebase/auth-context'
import { useRouter } from 'next/navigation'
import TeachingModeManager from '@/components/ai/TeachingModeManager'

export default function TeachingModePage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [currentMode, setCurrentMode] = useState('traditional')

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  if (loading) {
    return <div className="min-h-screen p-8">Loading...</div>
  }

  if (!user) {
    return null
  }

  // TODO: Fetch teacher's current teaching mode from Firestore
  // For now, using default mode

  return (
    <div className="min-h-screen p-8">
      <TeachingModeManager initialMode={currentMode} teacherId={user.uid} />
    </div>
  )
}
