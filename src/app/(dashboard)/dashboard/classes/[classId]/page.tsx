'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/firebase/auth-context'
import { useRouter, useParams } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

export default function ClassDetailPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const classId = params.classId as string
  const [classData, setClassData] = useState<any>(null)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }

    // TODO: Fetch class details from Firestore
    // For now, using mock data
    if (user) {
      setClassData({
        id: classId,
        name: 'Mathematics 101',
        subject: 'Mathematics',
        grade: '10th Grade',
        students: 25,
        schedule: 'Mon, Wed, Fri - 9:00 AM',
        description: 'Advanced mathematics course covering algebra, geometry, and calculus basics.',
      })
    }
  }, [user, loading, router, classId])

  const [simulating, setSimulating] = useState(false)

  const handleSimulateSession = async () => {
    setSimulating(true)
    try {
      const response = await fetch('/api/ai/simulate-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ classId })
      })
      const data = await response.json()
      if (data.success) {
        alert('✨ Live Class Simulated! Voice and engagement data has been updated.')
      } else {
        throw new Error(data.error)
      }
    } catch (error: any) {
      alert('Failed to simulate session: ' + error.message)
    } finally {
      setSimulating(false)
    }
  }

  if (loading || !classData) {
    return <div className="p-8">Loading...</div>
  }

  if (!user) {
    return null
  }

  return (
    <div className="p-8">
      <Button 
        variant="secondary" 
        onClick={() => router.push('/dashboard/classes')}
        className="mb-6"
      >
        ← Back to Classes
      </Button>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-100">{classData.name}</h1>
        <p className="text-slate-400 mt-2">{classData.subject} • {classData.grade}</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-slate-100 mb-4">Class Information</h2>
          <div className="space-y-3">
            <div>
              <span className="text-slate-400 text-sm">Schedule:</span>
              <p className="text-slate-100">{classData.schedule}</p>
            </div>
            <div>
              <span className="text-slate-400 text-sm">Total Students:</span>
              <p className="text-slate-100">{classData.students}</p>
            </div>
            <div>
              <span className="text-slate-400 text-sm">Description:</span>
              <p className="text-slate-100">{classData.description}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-semibold text-slate-100 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Button 
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500" 
              onClick={() => router.push(`/dashboard/dashboard?classId=${classId}`)}
            >
              View AI Analytics
            </Button>
            <Button 
              className="w-full" 
              variant="secondary"
              onClick={handleSimulateSession}
              disabled={simulating}
            >
              {simulating ? 'Analyzing Class...' : '🎙️ Simulate Live Class'}
            </Button>
            <div className="pt-2 border-t border-slate-700">
              <Button className="w-full" variant="ghost" onClick={() => router.push(`/dashboard/classes/${classId}/manage`)}>
                Manage Students
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
