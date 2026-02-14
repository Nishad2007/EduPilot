'use client'

import { useAuth } from '@/lib/firebase/auth-context'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/Card'
import EngagementAnalyzer from '@/components/dashboard/EngagementAnalyzer'
import { Users, TrendingUp, Activity } from 'lucide-react'

export default function EngagementPage() {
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
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Activity className="h-8 w-8 text-primary-600" />
          Classroom Engagement Analyzer
        </h1>
        <p className="mt-2 text-gray-600">
          AI-powered analysis of student engagement with personalized strategies
        </p>
      </div>

      {/* Info Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
                <TrendingUp className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Engagement Index</p>
                <p className="text-2xl font-bold text-gray-900">0-100</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-100 p-3 text-green-600">
                <Activity className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">4 Metrics</p>
                <p className="text-sm text-gray-700">Voice, Questions, Participation, Behavior</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-purple-100 p-3 text-purple-600">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">AI Strategies</p>
                <p className="text-sm text-gray-700">Tailored recommendations</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Engagement Analyzer */}
      {classes && classes.length > 0 ? (
        <EngagementAnalyzer classes={classes} />
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-600">Create a class to start analyzing engagement</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
