'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/Card'
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  AlertTriangle, 
  CheckCircle,
  Activity,
  Brain,
  Target
} from 'lucide-react'

interface MLAnalytics {
  student_id: string
  predicted_score: number
  performance_category: string
  risk_level: 'low' | 'medium' | 'high'
  risk_factors: string[]
  engagement_index: number
  trend: 'improving' | 'stable' | 'declining'
  learning_pattern: string
  weak_topics: string[]
  recommendations: Array<{
    type: string
    title: string
    description: string
    priority: string
    confidence: number
  }>
  confidence_score: number
  model_version: string
  generated_at: string
}

interface MLAnalyticsCardProps {
  studentId: string
  autoLoad?: boolean
}

export function MLAnalyticsCard({ studentId, autoLoad = true }: MLAnalyticsCardProps) {
  const [analytics, setAnalytics] = useState<MLAnalytics | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadAnalytics = async () => {
    setLoading(true)
    setError(null)
    
    try {
      // First try to get existing analytics
      const response = await fetch(`/api/ai/ml/analytics/${studentId}`)
      const data = await response.json()
      
      if (data.success && data.data) {
        setAnalytics(data.data)
      } else {
        // No analytics exist, generate new ones
        await generateAnalytics()
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load analytics')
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
        throw new Error(data.error || 'Failed to generate analytics')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (autoLoad && studentId) {
      loadAnalytics()
    }
  }, [studentId, autoLoad])

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'high': return 'text-red-600 bg-red-50'
      case 'medium': return 'text-yellow-600 bg-yellow-50'
      case 'low': return 'text-green-600 bg-green-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return <TrendingUp className="w-5 h-5 text-green-600" />
      case 'declining': return <TrendingDown className="w-5 h-5 text-red-600" />
      case 'stable': return <Minus className="w-5 h-5 text-gray-600" />
      default: return <Minus className="w-5 h-5 text-gray-600" />
    }
  }

  if (loading) {
    return (
      <Card className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          <div className="h-20 bg-gray-200 rounded"></div>
          <div className="h-20 bg-gray-200 rounded"></div>
        </div>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="p-6 border-red-200">
        <div className="text-red-600 mb-4">Error: {error}</div>
        <button
          onClick={generateAnalytics}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Retry
        </button>
      </Card>
    )
  }

  if (!analytics) {
    return (
      <Card className="p-6">
        <div className="text-center">
          <Brain className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">No ML analytics available yet</p>
          <button
            onClick={generateAnalytics}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Generate Analytics
          </button>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Predicted Performance */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Predicted Score</span>
            <Target className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-3xl font-bold text-blue-600">
            {analytics.predicted_score?.toFixed(1) || 'N/A'}
          </div>
          <div className="text-xs text-gray-500 mt-1 capitalize">
            {analytics.performance_category?.replace('_', ' ')}
          </div>
        </Card>

        {/* Risk Level */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Risk Level</span>
            <AlertTriangle className="w-5 h-5 text-orange-600" />
          </div>
          <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${getRiskColor(analytics.risk_level)}`}>
            {analytics.risk_level.toUpperCase()}
          </div>
          {analytics.risk_factors && analytics.risk_factors.length > 0 && (
            <div className="text-xs text-gray-500 mt-2">
              {analytics.risk_factors.length} risk factor(s)
            </div>
          )}
        </Card>

        {/* Engagement Index */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Engagement</span>
            <Activity className="w-5 h-5 text-purple-600" />
          </div>
          <div className="text-3xl font-bold text-purple-600">
            {analytics.engagement_index?.toFixed(0) || 'N/A'}
          </div>
          <div className="flex items-center text-xs text-gray-500 mt-1">
            {getTrendIcon(analytics.trend)}
            <span className="ml-1 capitalize">{analytics.trend}</span>
          </div>
        </Card>
      </div>

      {/* Risk Factors */}
      {analytics.risk_factors && analytics.risk_factors.length > 0 && (
        <Card className="p-4">
          <h3 className="font-semibold mb-3 flex items-center">
            <AlertTriangle className="w-5 h-5 mr-2 text-orange-600" />
            Risk Factors
          </h3>
          <div className="space-y-2">
            {analytics.risk_factors.map((factor, index) => (
              <div key={index} className="flex items-start">
                <span className="w-2 h-2 bg-orange-500 rounded-full mt-1.5 mr-2 flex-shrink-0"></span>
                <span className="text-sm text-gray-700">{factor}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Weak Topics */}
      {analytics.weak_topics && analytics.weak_topics.length > 0 && (
        <Card className="p-4">
          <h3 className="font-semibold mb-3">Areas Needing Attention</h3>
          <div className="flex flex-wrap gap-2">
            {analytics.weak_topics.map((topic, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-red-50 text-red-700 text-sm rounded-full"
              >
                {topic}
              </span>
            ))}
          </div>
        </Card>
      )}

      {/* AI Recommendations */}
      {analytics.recommendations && analytics.recommendations.length > 0 && (
        <Card className="p-4">
          <h3 className="font-semibold mb-4 flex items-center">
            <Brain className="w-5 h-5 mr-2 text-blue-600" />
            AI Recommendations
          </h3>
          <div className="space-y-3">
            {analytics.recommendations.map((rec, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg border-l-4 ${
                  rec.priority === 'high'
                    ? 'border-red-500 bg-red-50'
                    : rec.priority === 'medium'
                    ? 'border-yellow-500 bg-yellow-50'
                    : 'border-green-500 bg-green-50'
                }`}
              >
                <div className="flex items-start justify-between mb-1">
                  <h4 className="font-semibold text-sm">{rec.title}</h4>
                  <span className="text-xs text-gray-500">
                    {(rec.confidence * 100).toFixed(0)}% confident
                  </span>
                </div>
                <p className="text-sm text-gray-700">{rec.description}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs px-2 py-0.5 bg-white rounded capitalize">
                    {rec.type}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded capitalize ${
                    rec.priority === 'high' ? 'bg-red-200 text-red-800' :
                    rec.priority === 'medium' ? 'bg-yellow-200 text-yellow-800' :
                    'bg-green-200 text-green-800'
                  }`}>
                    {rec.priority} priority
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Metadata */}
      <Card className="p-4 bg-gray-50">
        <div className="flex items-center justify-between text-xs text-gray-600">
          <div className="flex items-center gap-4">
            <span>Model: v{analytics.model_version}</span>
            <span>Confidence: {(analytics.confidence_score * 100).toFixed(0)}%</span>
            {analytics.learning_pattern && (
              <span className="capitalize">Pattern: {analytics.learning_pattern.replace('_', ' ')}</span>
            )}
          </div>
          <button
            onClick={generateAnalytics}
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            Refresh Analytics
          </button>
        </div>
        <div className="text-xs text-gray-500 mt-1">
          Generated: {new Date(analytics.generated_at).toLocaleString()}
        </div>
      </Card>
    </div>
  )
}
