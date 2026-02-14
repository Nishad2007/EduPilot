'use client'

import { useState, useEffect } from 'react'
import { Brain, Sparkles, CheckCircle, Clock, XCircle, ChevronRight } from 'lucide-react'
import RecommendationExplanation from './RecommendationExplanation'

interface Recommendation {
  id: string
  title: string
  description: string
  priority: 'low' | 'medium' | 'high'
  category: 'intervention' | 'assessment' | 'engagement' | 'curriculum'
  status: 'pending' | 'in_progress' | 'completed' | 'dismissed'
  aiConfidence: number
  createdAt: string
}

interface AIRecommendationsPanelProps {
  teacherId?: string
}

export default function AIRecommendationsPanel({ teacherId }: AIRecommendationsPanelProps) {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [filter, setFilter] = useState<'all' | 'pending' | 'in_progress' | 'completed'>('pending')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadRecommendations()
  }, [teacherId])

  const loadRecommendations = async () => {
    setLoading(true)
    try {
      // Mock data - replace with actual API call
      const mockRecommendations: Recommendation[] = [
        {
          id: '1',
          title: 'Schedule 1-on-1 with David Martinez',
          description: 'Student showing declining performance and attendance. Recommend immediate intervention.',
          priority: 'high',
          category: 'intervention',
          status: 'pending',
          aiConfidence: 94,
          createdAt: '2024-01-15T10:00:00Z',
        },
        {
          id: '2',
          title: 'Adjust Math Curriculum Pace',
          description: 'Class average suggests current pace is too fast. Consider adding review sessions.',
          priority: 'medium',
          category: 'curriculum',
          status: 'pending',
          aiConfidence: 87,
          createdAt: '2024-01-15T09:30:00Z',
        },
        {
          id: '3',
          title: 'Create Engagement Activity',
          description: 'Recent engagement scores down 12%. Suggest interactive group activity for next week.',
          priority: 'medium',
          category: 'engagement',
          status: 'in_progress',
          aiConfidence: 82,
          createdAt: '2024-01-14T14:00:00Z',
        },
        {
          id: '4',
          title: 'Quiz on Recent Topics',
          description: 'Students ready for assessment on Chapter 5-6. Optimal timing based on learning curves.',
          priority: 'low',
          category: 'assessment',
          status: 'pending',
          aiConfidence: 91,
          createdAt: '2024-01-14T11:00:00Z',
        },
        {
          id: '5',
          title: 'Reward High Performers',
          description: '5 students showing exceptional improvement. Recognition could boost class morale.',
          priority: 'low',
          category: 'engagement',
          status: 'completed',
          aiConfidence: 78,
          createdAt: '2024-01-13T16:00:00Z',
        },
      ]
      setRecommendations(mockRecommendations)
    } catch (error) {
      console.error('Failed to load recommendations:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (id: string, status: Recommendation['status']) => {
    setRecommendations(prev =>
      prev.map(rec => rec.id === id ? { ...rec, status } : rec)
    )
    // In production, call API to update status
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-500/20 text-red-300 border-red-500/50'
      case 'medium':
        return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50'
      default:
        return 'bg-blue-500/20 text-blue-300 border-blue-500/50'
    }
  }

  const getCategoryIcon = (category: string) => {
    const iconClass = "h-4 w-4"
    switch (category) {
      case 'intervention':
        return <Brain className={iconClass} />
      case 'assessment':
        return <CheckCircle className={iconClass} />
      case 'engagement':
        return <Sparkles className={iconClass} />
      default:
        return <ChevronRight className={iconClass} />
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-400" />
      case 'in_progress':
        return <Clock className="h-4 w-4 text-blue-400" />
      case 'dismissed':
        return <XCircle className="h-4 w-4 text-red-400" />
      default:
        return <Clock className="h-4 w-4 text-slate-400" />
    }
  }

  const filteredRecommendations = filter === 'all'
    ? recommendations
    : recommendations.filter(r => r.status === filter)

  const statusCounts = {
    pending: recommendations.filter(r => r.status === 'pending').length,
    in_progress: recommendations.filter(r => r.status === 'in_progress').length,
    completed: recommendations.filter(r => r.status === 'completed').length,
  }

  if (loading) {
    return (
      <div className="glass-card animate-pulse">
        <div className="h-96 bg-slate-700/50 rounded"></div>
      </div>
    )
  }

  return (
    <div className="glass-card fade-in">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-400" />
            AI Recommendations
          </h3>
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/50">
            <Sparkles className="h-4 w-4 text-purple-400" />
            <span className="text-xs font-semibold text-purple-300">AI Powered</span>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              filter === 'pending'
                ? 'bg-blue-500/20 text-blue-300 border border-blue-500/50'
                : 'text-slate-400 hover:bg-white/5'
            }`}
          >
            Pending ({statusCounts.pending})
          </button>
          <button
            onClick={() => setFilter('in_progress')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              filter === 'in_progress'
                ? 'bg-blue-500/20 text-blue-300 border border-blue-500/50'
                : 'text-slate-400 hover:bg-white/5'
            }`}
          >
            In Progress ({statusCounts.in_progress})
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              filter === 'completed'
                ? 'bg-blue-500/20 text-blue-300 border border-blue-500/50'
                : 'text-slate-400 hover:bg-white/5'
            }`}
          >
            Completed ({statusCounts.completed})
          </button>
        </div>
      </div>

      {/* Recommendations List */}
      <div className="space-y-4 max-h-96 overflow-y-auto custom-scrollbar pr-2">
        {filteredRecommendations.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            <Brain className="h-12 w-12 mx-auto mb-2 opacity-50" />
            No {filter !== 'all' && filter} recommendations
          </div>
        ) : (
          filteredRecommendations.map((rec, index) => (
            <div
              key={rec.id}
              className="slide-in glass-card-hover border-l-4 border-l-purple-500"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {getCategoryIcon(rec.category)}
                    <h4 className="font-semibold text-slate-100">{rec.title}</h4>
                  </div>
                  <p className="text-sm text-slate-400 mb-3">{rec.description}</p>
                </div>
                {getStatusIcon(rec.status)}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(rec.priority)}`}>
                    {rec.priority.toUpperCase()}
                  </span>
                  <span className="text-xs text-slate-500">
                    AI Confidence: {rec.aiConfidence}%
                  </span>
                </div>

                {rec.status === 'pending' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => updateStatus(rec.id, 'in_progress')}
                      className="px-3 py-1 rounded-lg bg-blue-500/20 text-blue-300 text-xs font-medium hover:bg-blue-500/30 transition-all"
                    >
                      Start
                    </button>
                    <button
                      onClick={() => updateStatus(rec.id, 'completed')}
                      className="px-3 py-1 rounded-lg bg-green-500/20 text-green-300 text-xs font-medium hover:bg-green-500/30 transition-all"
                    >
                      Done
                    </button>
                    <button
                      onClick={() => updateStatus(rec.id, 'dismissed')}
                      className="px-3 py-1 rounded-lg bg-red-500/20 text-red-300 text-xs font-medium hover:bg-red-500/30 transition-all"
                    >
                      Dismiss
                    </button>
                  </div>
                )}

                {rec.status === 'in_progress' && (
                  <button
                    onClick={() => updateStatus(rec.id, 'completed')}
                    className="px-3 py-1 rounded-lg bg-green-500/20 text-green-300 text-xs font-medium hover:bg-green-500/30 transition-all"
                  >
                    Mark Complete
                  </button>
                )}
              </div>

              {/* Progress bar for AI confidence */}
              <div className="mt-3 h-1 bg-slate-700/50 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-1000"
                  style={{ width: `${rec.aiConfidence}%` }}
                />
              </div>

              {/* "Why this recommendation?" expandable section */}
              <RecommendationExplanation
                recommendation={{
                  title: rec.title,
                  description: rec.description,
                  reasoning: {
                    dataPoints: [
                      'Anonymized student performance metrics',
                      'Aggregated engagement scores over 30 days',
                      'Learning gap analysis patterns',
                    ],
                    patterns: [
                      'Class participation declining by 12% over 2 weeks',
                      'Assessment completion rate below 85%',
                    ],
                    risks: [
                      'Risk of student disengagement',
                      'Potential learning gaps in core concepts',
                    ],
                    benefits: [
                      'Improved class participation and engagement',
                      'Better understanding of challenging topics',
                      'Increased student confidence',
                    ],
                  },
                  aiConfidence: rec.aiConfidence,
                  dataSource: {
                    anonymizedStudents: 28,
                    metricsAnalyzed: ['Performance', 'Engagement', 'Attendance'],
                    timeframe: 'Last 30 days',
                  },
                  privacyNote: 'This recommendation is based on anonymized, aggregated data only. No individual student identities were used in the AI analysis.',
                }}
              />
            </div>
          ))
        )}
      </div>
    </div>
  )
}
