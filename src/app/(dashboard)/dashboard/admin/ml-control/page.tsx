'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { 
  Brain, 
  RefreshCw, 
  Activity, 
  Database, 
  TrendingUp, 
  CheckCircle,
  AlertCircle,
  BarChart3,
  Settings
} from 'lucide-react'

interface MLMetrics {
  total_predictions: number
  recent_predictions: number
  risk_distribution: {
    low: number
    medium: number
    high: number
  }
  avg_confidence: number
  database_stats: {
    total_analytics_records: number
    total_students: number
  }
}

export default function MLControlPanelPage() {
  const [metrics, setMetrics] = useState<MLMetrics | null>(null)
  const [loading, setLoading] = useState(false)
  const [retraining, setRetraining] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  const loadMetrics = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/ai/ml/metrics')
      const data = await response.json()
      
      if (data.success) {
        setMetrics(data.data)
      } else {
        throw new Error(data.error)
      }
    } catch (err: any) {
      showMessage('error', err.message || 'Failed to load metrics')
    } finally {
      setLoading(false)
    }
  }

  const triggerRetraining = async (force: boolean = false) => {
    if (!confirm(`Are you sure you want to ${force ? 'force ' : ''}retrain all ML models? This may take several minutes.`)) {
      return
    }

    setRetraining(true)
    try {
      const response = await fetch('/api/ai/ml/retrain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ force }),
      })
      const data = await response.json()
      
      if (data.success) {
        showMessage('success', data.message || 'Model retraining started successfully')
        setTimeout(loadMetrics, 2000) // Reload metrics after 2 seconds
      } else {
        throw new Error(data.error)
      }
    } catch (err: any) {
      showMessage('error', err.message || 'Failed to trigger retraining')
    } finally {
      setRetraining(false)
    }
  }

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 5000)
  }

  useEffect(() => {
    loadMetrics()
  }, [])

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center">
            <Brain className="w-8 h-8 mr-3 text-blue-600" />
            ML Analytics Engine Control Panel
          </h1>
          <p className="text-gray-600 mt-1">
            Monitor and manage the machine learning system
          </p>
        </div>
        <button
          onClick={() => loadMetrics()}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Message Alert */}
      {message && (
        <Card className={`p-4 ${message.type === 'success' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
          <div className="flex items-center">
            {message.type === 'success' ? (
              <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 mr-2" />
            )}
            <span className={message.type === 'success' ? 'text-green-800' : 'text-red-800'}>
              {message.text}
            </span>
          </div>
        </Card>
      )}

      {/* System Status */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center">
          <Activity className="w-6 h-6 mr-2 text-green-600" />
          System Status
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">ML Service</span>
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-lg font-bold text-green-600">Online</div>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Model Version</span>
              <Settings className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-lg font-bold text-blue-600">v1.0.0</div>
          </div>

          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Avg Confidence</span>
              <TrendingUp className="w-5 h-5 text-purple-600" />
            </div>
            <div className="text-lg font-bold text-purple-600">
              {metrics ? `${(metrics.avg_confidence * 100).toFixed(0)}%` : 'Loading...'}
            </div>
          </div>

          <div className="bg-orange-50 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Cache Status</span>
              <Database className="w-5 h-5 text-orange-600" />
            </div>
            <div className="text-lg font-bold text-orange-600">Active</div>
          </div>
        </div>
      </Card>

      {/* Metrics Overview */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
              Prediction Statistics
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Predictions</span>
                <span className="font-bold text-xl">{metrics.total_predictions}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Recent (Last 100)</span>
                <span className="font-bold text-xl">{metrics.recent_predictions}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Analytics Records</span>
                <span className="font-bold text-xl">{metrics.database_stats.total_analytics_records}</span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Risk Distribution</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">High Risk</span>
                <span className="font-bold text-xl text-red-600">
                  {metrics.risk_distribution.high}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Medium Risk</span>
                <span className="font-bold text-xl text-yellow-600">
                  {metrics.risk_distribution.medium}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Low Risk</span>
                <span className="font-bold text-xl text-green-600">
                  {metrics.risk_distribution.low}
                </span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Database Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Students</span>
                <span className="font-bold text-xl">{metrics.database_stats.total_students}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Coverage</span>
                <span className="font-bold text-xl">
                  {metrics.database_stats.total_students > 0
                    ? ((metrics.total_predictions / metrics.database_stats.total_students) * 100).toFixed(0)
                    : 0}%
                </span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Model Training Controls */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center">
          <Settings className="w-6 h-6 mr-2 text-gray-600" />
          Model Management
        </h2>
        
        <div className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold mb-2">Retrain Models</h3>
            <p className="text-sm text-gray-600 mb-4">
              Retrain all ML models with the latest data. This process runs in the background and may take several minutes.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => triggerRetraining(false)}
                disabled={retraining}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${retraining ? 'animate-spin' : ''}`} />
                {retraining ? 'Retraining...' : 'Retrain Models'}
              </button>
              <button
                onClick={() => triggerRetraining(true)}
                disabled={retraining}
                className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50"
              >
                Force Retrain
              </button>
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-semibold mb-2">Model Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <div className="text-gray-600">Performance Predictor</div>
                <div className="font-semibold">Gradient Boosting</div>
              </div>
              <div>
                <div className="text-gray-600">Risk Classifier</div>
                <div className="font-semibold">Random Forest</div>
              </div>
              <div>
                <div className="text-gray-600">Pattern Clustering</div>
                <div className="font-semibold">K-Means (4 clusters)</div>
              </div>
            </div>
          </div>

          <div className="bg-yellow-50 p-4 rounded-lg">
            <h3 className="font-semibold mb-2">Auto-Retraining Schedule</h3>
            <p className="text-sm text-gray-600">
              ✓ Automatic retraining is enabled
              <br />
              📅 Schedule: Every Sunday at 2:00 AM
              <br />
              📊 Trigger: After 100+ new samples
            </p>
          </div>
        </div>
      </Card>

      {/* System Configuration */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">Configuration</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Cache TTL</span>
              <span className="font-semibold">1 hour</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Inference Timeout</span>
              <span className="font-semibold">300ms</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Min Training Samples</span>
              <span className="font-semibold">50</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Batch Size</span>
              <span className="font-semibold">100</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Max Recommendations</span>
              <span className="font-semibold">5 per student</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Confidence Threshold</span>
              <span className="font-semibold">60%</span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
