'use client'

import { useAuth } from '@/lib/firebase/auth-context'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import LearningGapAnalyzer from '@/components/dashboard/LearningGapAnalyzer'
import { TrendingUp, AlertTriangle } from 'lucide-react'

export default function LearningGapsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [classes, setClasses] = useState<any[]>([])
  const [existingGaps, setExistingGaps] = useState<any[]>([])

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
    // TODO: Fetch classes and gaps from Firestore
  }, [user, loading, router])

  if (loading) return <div>Loading...</div>
  if (!user) return null

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <TrendingUp className="h-8 w-8 text-primary-600" />
          Learning Gap Detection
        </h1>
        <p className="mt-2 text-gray-600">
          AI-powered analysis to identify and address student learning gaps
        </p>
      </div>

      {/* Gap Analyzer */}
      {classes && classes.length > 0 ? (
        <LearningGapAnalyzer classes={classes} />
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-600">Create a class to start analyzing learning gaps</p>
          </CardContent>
        </Card>
      )}

      {/* Existing Gaps */}
      {existingGaps && existingGaps.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              Detected Learning Gaps
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {existingGaps.map((gap: any) => (
                <div
                  key={gap.id}
                  className={`rounded-lg border p-4 ${
                    gap.severity === 'high'
                      ? 'border-red-300 bg-red-50'
                      : gap.severity === 'medium'
                      ? 'border-orange-300 bg-orange-50'
                      : 'border-yellow-300 bg-yellow-50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        {gap.student?.name} - {gap.topic}
                      </h4>
                      <p className="text-sm text-gray-700 mt-1">{gap.description}</p>
                      <p className="text-xs text-gray-600 mt-2">
                        {gap.class?.name} • Detected: {new Date(gap.detected_at).toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        gap.severity === 'high'
                          ? 'bg-red-200 text-red-800'
                          : gap.severity === 'medium'
                          ? 'bg-orange-200 text-orange-800'
                          : 'bg-yellow-200 text-yellow-800'
                      }`}
                    >
                      {gap.severity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
