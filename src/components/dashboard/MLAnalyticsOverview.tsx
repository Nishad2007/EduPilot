'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { LineChart } from '@/components/charts/LineChart'
import { BarChart } from '@/components/charts/BarChart'
import { PieChart } from '@/components/charts/PieChart'
import { ArrowUpIcon, ArrowDownIcon, AlertTriangleIcon, TrendingUpIcon } from 'lucide-react'

interface MLAnalytics {
  student_id: string
  predicted_score: number | null
  risk_level: 'low' | 'medium' | 'high'
  engagement_index: number | null
  trend: 'improving' | 'stable' | 'declining' | null
  weak_topics: string[] | null
  recommendations: any[] | null
  confidence_score: number | null
  performance_category: string | null
}

interface MLAnalyticsOverviewProps {
  studentId: string
}

export function MLAnalyticsOverview({ studentId }: MLAnalyticsOverviewProps) {
  const [analytics, setAnalytics] = useState<MLAnalytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchAnalytics()
  }, [studentId])

  const fetchAnalytics = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/ai/ml/analytics/${studentId}`)
      const data = await response.json()

      if (data.success) {
        setAnalytics(data.data)
      } else {
        setError(data.error || 'Failed to load analytics')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const generateAnalytics = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/ai/ml/predict/${studentId}`, {
        method: 'POST',
      })
      const data = await response.json()

      if (data.success) {
        setAnalytics(data.data)
      } else {
        setError(data.error || 'Failed to generate analytics')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Card className="p-6 animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-24 bg-gray-100 rounded"></div>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <Card className="p-6 border-red-200 bg-red-50">
        <p className="text-red-600">{error}</p>
        <button
          onClick={generateAnalytics}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Generate Analytics
        </button>
      </Card>
    )
  }

  if (!analytics) {
    return (
      <Card className="p-6">
        <p className="text-gray-600 mb-4">No analytics available yet.</p>
        <button
          onClick={generateAnalytics}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Generate Analytics
        </button>
      </Card>
    )
  }

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low':
        return 'text-green-600 bg-green-100'
      case 'medium':
        return 'text-yellow-600 bg-yellow-100'
      case 'high':
        return 'text-red-600 bg-red-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  const getTrendIcon = (trend: string | null) => {
    switch (trend) {
      case 'improving':
        return <ArrowUpIcon className="w-5 h-5 text-green-600" />
      case 'declining':
        return <ArrowDownIcon className="w-5 h-5 text-red-600" />
      default:
        return <TrendingUpIcon className="w-5 h-5 text-gray-600" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="text-sm text-gray-600 mb-1">Predicted Score</div>
          <div className="text-3xl font-bold text-blue-600">
            {analytics.predicted_score?.toFixed(1) || 'N/A'}
          </div>
          <div className="flex items-center mt-2 text-sm">
            {getTrendIcon(analytics.trend)}
            <span className="ml-1 capitalize">{analytics.trend || 'stable'}</span>
          </div>
        </Card>

        <Card className="p-4">
          <div className="text-sm text-gray-600 mb-1">Risk Level</div>
          <div className={`inline-flex px-3 py-1 rounded-full text-sm font-semibold ${getRiskColor(analytics.risk_level)}`}>
            {analytics.risk_level.toUpperCase()}
          </div>
          {analytics.risk_level === 'high' && (
            <div className="flex items-center mt-2 text-sm text-red-600">
              <AlertTriangleIcon className="w-4 h-4 mr-1" />
              <span>Needs attention</span>
            </div>
          )}
        </Card>

        <Card className="p-4">
          <div className="text-sm text-gray-600 mb-1">Engagement Index</div>
          <div className="text-3xl font-bold text-purple-600">
            {analytics.engagement_index?.toFixed(0) || 'N/A'}%
          </div>
          <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-purple-600 h-2 rounded-full"
              style={{ width: `${analytics.engagement_index || 0}%` }}
            ></div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="text-sm text-gray-600 mb-1">Performance Category</div>
          <div className="text-lg font-semibold text-gray-800 capitalize">
            {analytics.performance_category?.replace('_', ' ') || 'N/A'}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            Confidence: {((analytics.confidence_score || 0) * 100).toFixed(0)}%
          </div>
        </Card>
      </div>

      {/* Weak Topics */}
      {analytics.weak_topics && analytics.weak_topics.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Areas Needing Improvement</h3>
          <div className="flex flex-wrap gap-2">
            {analytics.weak_topics.map((topic, idx) => (
              <span
                key={idx}
                className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm"
              >
                {topic}
              </span>
            ))}
          </div>
        </Card>
      )}

      {/* AI Recommendations */}
      {analytics.recommendations && Array.isArray(analytics.recommendations) && analytics.recommendations.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <span className="mr-2">🤖</span>
            AI-Generated Recommendations
          </h3>
          <div className="space-y-3">
            {analytics.recommendations.map((rec: any, idx: number) => (
              <div
                key={idx}
                className="p-4 bg-blue-50 border border-blue-200 rounded-lg"
              >
                <div className="font-medium text-blue-900">{rec.title || rec.recommendation}</div>
                {rec.description && (
                  <p className="text-sm text-blue-700 mt-1">{rec.description}</p>
                )}
                {rec.priority && (
                  <span className="inline-block mt-2 text-xs px-2 py-1 bg-blue-200 text-blue-800 rounded">
                    Priority: {rec.priority}
                  </span>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Refresh Button */}
      <div className="flex justify-end">
        <button
          onClick={generateAnalytics}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Generating...' : 'Refresh Analytics'}
        </button>
      </div>
    </div>
  )
}
