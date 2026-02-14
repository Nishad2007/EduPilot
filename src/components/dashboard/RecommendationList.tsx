'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { Brain, CheckCircle, Clock, XCircle, Loader } from 'lucide-react'

interface RecommendationListProps {
  recommendations: any[]
  classes: any[]
}

export default function RecommendationList({ recommendations: initialRecs, classes }: RecommendationListProps) {
  const [recommendations, setRecommendations] = useState(initialRecs)
  const [selectedClass, setSelectedClass] = useState(classes[0]?.id || '')
  const [generating, setGenerating] = useState(false)
  const [filter, setFilter] = useState<'all' | 'pending' | 'in_progress' | 'completed'>('all')

  const handleGenerate = async () => {
    if (!selectedClass) return

    setGenerating(true)
    try {
      const response = await fetch('/api/recommendations/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ classId: selectedClass }),
      })

      const data = await response.json()

      if (response.ok) {
        setRecommendations([...data.recommendations, ...recommendations])
        alert('Recommendations generated successfully!')
      } else {
        alert(data.error || 'Failed to generate recommendations')
      }
    } catch (error) {
      console.error('Failed to generate recommendations:', error)
      alert('Failed to generate recommendations')
    } finally {
      setGenerating(false)
    }
  }

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/recommendations/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })

      if (response.ok) {
        setRecommendations(recommendations.map(r => 
          r.id === id ? { ...r, status: newStatus } : r
        ))
      }
    } catch (error) {
      console.error('Failed to update status:', error)
    }
  }

  const filteredRecs = filter === 'all' 
    ? recommendations 
    : recommendations.filter(r => r.status === filter)

  return (
    <div className="space-y-6">
      {/* Generate New */}
      <Card>
        <CardHeader>
          <CardTitle>Generate New Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <Select
                label="Select Class"
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                options={classes.map(c => ({ value: c.id, label: `${c.name} - ${c.subject}` }))}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={handleGenerate} disabled={generating}>
                {generating ? (
                  <>
                    <Loader className="mr-2 h-5 w-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Brain className="mr-2 h-5 w-5" />
                    Generate AI Recommendations
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filter */}
      <Card>
        <CardContent className="p-6">
          <div className="flex gap-2">
            <FilterButton
              label="All"
              active={filter === 'all'}
              onClick={() => setFilter('all')}
              count={recommendations.length}
            />
            <FilterButton
              label="Pending"
              active={filter === 'pending'}
              onClick={() => setFilter('pending')}
              count={recommendations.filter(r => r.status === 'pending').length}
            />
            <FilterButton
              label="In Progress"
              active={filter === 'in_progress'}
              onClick={() => setFilter('in_progress')}
              count={recommendations.filter(r => r.status === 'in_progress').length}
            />
            <FilterButton
              label="Completed"
              active={filter === 'completed'}
              onClick={() => setFilter('completed')}
              count={recommendations.filter(r => r.status === 'completed').length}
            />
          </div>
        </CardContent>
      </Card>

      {/* Recommendations List */}
      <div className="space-y-4">
        {filteredRecs.map((rec) => (
          <Card key={rec.id} className="border-l-4" style={{
            borderLeftColor: 
              rec.priority === 'high' ? '#ef4444' :
              rec.priority === 'medium' ? '#f59e0b' : '#10b981'
          }}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {rec.generated_by_ai && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2 py-1 text-xs font-medium text-purple-700">
                        <Brain className="h-3 w-3" />
                        AI Generated
                      </span>
                    )}
                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${
                      rec.type === 'pedagogical' ? 'bg-blue-100 text-blue-700' :
                      rec.type === 'intervention' ? 'bg-red-100 text-red-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {rec.type}
                    </span>
                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${
                      rec.priority === 'high' ? 'bg-red-100 text-red-700' :
                      rec.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {rec.priority} priority
                    </span>
                  </div>
                  <CardTitle className="text-xl">{rec.title}</CardTitle>
                  <p className="mt-1 text-sm text-gray-600">{rec.class?.name} - {rec.class?.subject}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 whitespace-pre-line">{rec.description}</p>
              
              <div className="mt-4 flex gap-2">
                <Button
                  size="sm"
                  variant={rec.status === 'pending' ? 'primary' : 'secondary'}
                  onClick={() => handleStatusUpdate(rec.id, 'pending')}
                >
                  <Clock className="mr-1 h-4 w-4" />
                  Pending
                </Button>
                <Button
                  size="sm"
                  variant={rec.status === 'in_progress' ? 'primary' : 'secondary'}
                  onClick={() => handleStatusUpdate(rec.id, 'in_progress')}
                >
                  <Loader className="mr-1 h-4 w-4" />
                  In Progress
                </Button>
                <Button
                  size="sm"
                  variant={rec.status === 'completed' ? 'primary' : 'secondary'}
                  onClick={() => handleStatusUpdate(rec.id, 'completed')}
                >
                  <CheckCircle className="mr-1 h-4 w-4" />
                  Completed
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleStatusUpdate(rec.id, 'dismissed')}
                >
                  <XCircle className="mr-1 h-4 w-4" />
                  Dismiss
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredRecs.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-600">No recommendations match this filter</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function FilterButton({
  label,
  active,
  onClick,
  count,
}: {
  label: string
  active: boolean
  onClick: () => void
  count: number
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
        active
          ? 'bg-primary-600 text-white'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
      }`}
    >
      {label} ({count})
    </button>
  )
}
