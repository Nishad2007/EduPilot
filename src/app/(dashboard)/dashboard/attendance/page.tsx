'use client'

import { useAuth } from '@/lib/firebase/auth-context'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/Card'
import AttendanceTracker from '@/components/dashboard/AttendanceTracker'
import AttendanceChart from '@/components/dashboard/AttendanceChart'

export default function AttendancePage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [classes, setClasses] = useState<any[]>([])

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
    // TODO: Fetch classes from Firestore
  }, [user, loading, router])

  if (loading) return <div>Loading...</div>
  if (!user) return null

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Attendance Management</h1>
        <p className="mt-2 text-gray-600">
          Track and analyze student attendance with AI-powered insights
        </p>
      </div>

      {classes && classes.length > 0 ? (
        <>
          <AttendanceTracker classes={classes} />
          <AttendanceChart classId={classes[0].id} />
        </>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-600">Create a class to start tracking attendance</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
