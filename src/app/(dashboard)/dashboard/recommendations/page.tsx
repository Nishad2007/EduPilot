'use client'

import { useAuth } from '@/lib/firebase/auth-context'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/Card'
import RecommendationList from '@/components/dashboard/RecommendationList'
import { Brain, Sparkles } from 'lucide-react'

export default function RecommendationsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [recommendations, setRecommendations] = useState<any[]>([])
  const [classes, setClasses] = useState<any[]>([])

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
    // TODO: Fetch recommendations and classes from Firestore
  }, [user, loading, router])

  if (loading) return <div>Loading...</div>
  if (!user) return null

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Brain className="h-8 w-8 text-primary-600" />
          AI Recommendations
        </h1>
        <p className="mt-2 text-gray-600">
          Evidence-based pedagogical strategies tailored to your classes
        </p>
      </div>

      {classes && classes.length > 0 && (
        <RecommendationList 
          recommendations={recommendations || []} 
          classes={classes}
        />
      )}

      {(!recommendations || recommendations.length === 0) && (
        <Card>
          <CardContent className="py-12 text-center">
            <Sparkles className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">No recommendations yet</h3>
            <p className="mt-2 text-gray-600">
              Generate AI-powered recommendations based on your class data
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
