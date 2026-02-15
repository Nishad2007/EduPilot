import { useState, useEffect, useCallback } from 'react'

interface MLAnalytics {
  student_id: string
  predicted_score: number
  risk_level: 'low' | 'medium' | 'high'
  engagement_index: number
  trend: 'improving' | 'stable' | 'declining'
  recommendations: any[]
  confidence_score: number
}

export function useMLAnalytics(studentId: string, autoLoad: boolean = true) {
  const [analytics, setAnalytics] = useState<MLAnalytics | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchAnalytics = useCallback(async () => {
    if (!studentId) return

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/ai/ml/analytics/${studentId}`)
      const data = await response.json()

      if (data.success) {
        setAnalytics(data.data)
      } else {
        throw new Error(data.error || 'Failed to fetch analytics')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [studentId])

  const generateAnalytics = useCallback(async () => {
    if (!studentId) return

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
  }, [studentId])

  const refresh = useCallback(() => {
    return generateAnalytics()
  }, [generateAnalytics])

  useEffect(() => {
    if (autoLoad && studentId) {
      fetchAnalytics()
    }
  }, [studentId, autoLoad, fetchAnalytics])

  return {
    analytics,
    loading,
    error,
    fetchAnalytics,
    generateAnalytics,
    refresh,
  }
}

export function useClassMLAnalytics(classId: string, autoLoad: boolean = true) {
  const [analytics, setAnalytics] = useState<MLAnalytics[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchAnalytics = useCallback(async () => {
    if (!classId) return

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/ai/ml/class/${classId}`)
      const data = await response.json()

      if (data.success) {
        setAnalytics(data.data || [])
      } else {
        throw new Error(data.error || 'Failed to fetch class analytics')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [classId])

  const generateAnalytics = useCallback(async () => {
    if (!classId) return

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/ai/ml/class/${classId}`, {
        method: 'POST',
      })
      const data = await response.json()

      if (data.success) {
        setAnalytics(data.data || [])
      } else {
        throw new Error(data.error || 'Failed to generate class analytics')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [classId])

  useEffect(() => {
    if (autoLoad && classId) {
      fetchAnalytics()
    }
  }, [classId, autoLoad, fetchAnalytics])

  return {
    analytics,
    loading,
    error,
    fetchAnalytics,
    generateAnalytics,
    refresh: generateAnalytics,
  }
}
