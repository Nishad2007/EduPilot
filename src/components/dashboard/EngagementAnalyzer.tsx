'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { 
  Brain, 
  Loader, 
  AlertCircle, 
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  Minus,
  Activity,
  Target,
  Lightbulb,
  Users,
  Calendar
} from 'lucide-react'
import type { EngagementAnalysis } from '@/app/api/ai/analyze-engagement/route'

interface EngagementAnalyzerProps {
  classes: any[]
}

export default function EngagementAnalyzer({ classes }: EngagementAnalyzerProps) {
  const [selectedClass, setSelectedClass] = useState(classes[0]?.id || '')
  const [students, setStudents] = useState<any[]>([])
  const [selectedStudent, setSelectedStudent] = useState('')
  const [timeframe, setTimeframe] = useState('month')
  const [loading, setLoading] = useState(false)
  const [analysis, setAnalysis] = useState<EngagementAnalysis | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (selectedClass) {
      loadStudents()
    }
  }, [selectedClass])

  const loadStudents = async () => {
    try {
      const response = await fetch(`/api/classes/${selectedClass}/students`)
      const data = await response.json()
      if (data.success && data.students) {
        setStudents(data.students)
        if (data.students.length > 0) {
          setSelectedStudent(data.students[0].id)
        }
      }
    } catch (error) {
      console.error('Failed to load students:', error)
    }
  }

  const handleAnalyze = async () => {
    setError(null)
    setAnalysis(null)
    setLoading(true)

    try {
      const response = await fetch('/api/ai/analyze-engagement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: selectedStudent,
          classId: selectedClass,
          timeframe,
          includeRecommendations: true,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to analyze')
      }

      if (data.success && data.data.analysis) {
        setAnalysis(data.data.analysis)
      } else {
        throw new Error('Invalid response format')
      }
    } catch (error: any) {
      console.error('Analysis failed:', error)
      setError(error.message || 'Failed to analyze engagement')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Selection Form */}
      <Card>
        <CardHeader>
          <CardTitle>Analyze Student Engagement</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <Select
                label="Select Class"
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                options={classes.map(c => ({ 
                  value: c.id, 
                  label: `${c.name} - ${c.subject}` 
                }))}
              />

              <Select
                label="Select Student"
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
                options={students.map(s => ({ 
                  value: s.id, 
                  label: `${s.first_name} ${s.last_name}` 
                }))}
                disabled={students.length === 0}
              />

              <Select
                label="Timeframe"
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                options={[
                  { value: 'today', label: 'Today' },
                  { value: 'week', label: 'Last 7 Days' },
                  { value: 'month', label: 'Last 30 Days' },
                  { value: 'all', label: 'All Time' },
                ]}
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-md bg-red-50 p-4 text-sm text-red-800">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <Button 
              onClick={handleAnalyze} 
              disabled={loading || !selectedStudent}
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader className="mr-2 h-5 w-5 animate-spin" />
                  Analyzing Engagement...
                </>
              ) : (
                <>
                  <Brain className="mr-2 h-5 w-5" />
                  Analyze Engagement
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {analysis && <AnalysisDisplay analysis={analysis} />}
    </div>
  )
}

function AnalysisDisplay({ analysis }: { analysis: EngagementAnalysis }) {
  const [activeTab, setActiveTab] = useState<'overview' | 'metrics' | 'strategy' | 'explainable'>('overview')

  return (
    <div className="space-y-6">
      {/* Success Message */}
      <Card className="border-green-200 bg-green-50">
        <CardContent className="flex items-center gap-3 p-4">
          <CheckCircle2 className="h-6 w-6 text-green-600" />
          <div>
            <h3 className="font-semibold text-green-900">Analysis Complete!</h3>
            <p className="text-sm text-green-700">
              Engagement analysis for {analysis.studentProfile?.studentName}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Engagement Index Card */}
      <Card className="border-2 border-primary-300">
        <CardHeader>
          <CardTitle className="text-center">Engagement Index</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center">
            <div className="mb-4">
              <p className="text-7xl font-bold text-primary-600">
                {analysis.engagementIndex.overallScore}
              </p>
              <p className="text-xl font-medium text-gray-600">out of 100</p>
            </div>

            <LevelBadge level={analysis.engagementIndex.level} />

            <div className="mt-6 flex items-center justify-center gap-2">
              <TrendIcon trend={analysis.engagementIndex.trend} />
              <span className="text-sm font-medium text-gray-700 capitalize">
                {analysis.engagementIndex.trend}
              </span>
            </div>
          </div>

          {/* Component Breakdown */}
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <ComponentScore
              label="Voice Tone"
              score={analysis.engagementIndex.breakdown.voiceTone}
              maxScore={25}
              color="bg-blue-500"
            />
            <ComponentScore
              label="Questioning"
              score={analysis.engagementIndex.breakdown.questioning}
              maxScore={25}
              color="bg-green-500"
            />
            <ComponentScore
              label="Participation"
              score={analysis.engagementIndex.breakdown.participation}
              maxScore={25}
              color="bg-purple-500"
            />
            <ComponentScore
              label="Behavior"
              score={analysis.engagementIndex.breakdown.behavior}
              maxScore={25}
              color="bg-orange-500"
            />
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Card>
        <CardHeader>
          <div className="flex gap-2 flex-wrap">
            <TabButton
              active={activeTab === 'overview'}
              onClick={() => setActiveTab('overview')}
              label="Overview"
            />
            <TabButton
              active={activeTab === 'metrics'}
              onClick={() => setActiveTab('metrics')}
              label="Detailed Metrics"
            />
            <TabButton
              active={activeTab === 'strategy'}
              onClick={() => setActiveTab('strategy')}
              label="Strategy"
            />
            <TabButton
              active={activeTab === 'explainable'}
              onClick={() => setActiveTab('explainable')}
              label="AI Reasoning"
            />
          </div>
        </CardHeader>
        <CardContent>
          {activeTab === 'overview' && <OverviewTab analysis={analysis} />}
          {activeTab === 'metrics' && <MetricsTab analysis={analysis} />}
          {activeTab === 'strategy' && <StrategyTab analysis={analysis} />}
          {activeTab === 'explainable' && <ExplainableTab analysis={analysis} />}
        </CardContent>
      </Card>
    </div>
  )
}

function TabButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
        active
          ? 'bg-primary-600 text-white'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
      }`}
    >
      {label}
    </button>
  )
}

function LevelBadge({ level }: { level: string }) {
  const colors = {
    critical: 'bg-red-100 text-red-800 border-red-300',
    low: 'bg-orange-100 text-orange-800 border-orange-300',
    moderate: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    good: 'bg-green-100 text-green-800 border-green-300',
    excellent: 'bg-blue-100 text-blue-800 border-blue-300',
  }

  return (
    <div className={`inline-block rounded-full border-2 px-6 py-2 text-lg font-bold uppercase ${colors[level as keyof typeof colors]}`}>
      {level}
    </div>
  )
}

function TrendIcon({ trend }: { trend: string }) {
  if (trend === 'improving') return <TrendingUp className="h-5 w-5 text-green-600" />
  if (trend === 'declining') return <TrendingDown className="h-5 w-5 text-red-600" />
  return <Minus className="h-5 w-5 text-gray-600" />
}

function ComponentScore({ label, score, maxScore, color }: { label: string; score: number; maxScore: number; color: string }) {
  const percentage = (score / maxScore) * 100

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className="text-sm font-bold text-gray-900">{score.toFixed(1)}/{maxScore}</span>
      </div>
      <div className="h-3 w-full rounded-full bg-gray-200">
        <div 
          className={`h-full rounded-full ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

function OverviewTab({ analysis }: { analysis: EngagementAnalysis }) {
  const profile = analysis.studentProfile!

  return (
    <div className="space-y-6">
      {/* Student Profile */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-green-200 bg-green-50 p-4">
          <h4 className="font-semibold text-green-900 mb-3 flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5" />
            Strengths
          </h4>
          {profile.strengths.length > 0 ? (
            <ul className="space-y-1">
              {profile.strengths.map((strength, idx) => (
                <li key={idx} className="text-sm text-green-800 flex items-start gap-2">
                  <span>•</span>
                  <span>{strength}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-green-700">Analyze more sessions to identify strengths</p>
          )}
        </div>

        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <h4 className="font-semibold text-red-900 mb-3 flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            Areas for Improvement
          </h4>
          {profile.weaknesses.length > 0 ? (
            <ul className="space-y-1">
              {profile.weaknesses.map((weakness, idx) => (
                <li key={idx} className="text-sm text-red-800 flex items-start gap-2">
                  <span>•</span>
                  <span>{weakness}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-red-700">No significant weaknesses detected</p>
          )}
        </div>
      </div>

      {/* Recommendation Preview */}
      <Card className="border-purple-200 bg-purple-50">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-purple-900 mb-3 flex items-center gap-2">
            <Lightbulb className="h-5 w-5" />
            Recommended Strategy: {analysis.recommendation.title}
          </h3>
          <p className="text-purple-800 mb-4">{analysis.recommendation.description}</p>
          
          {analysis.recommendation.quickWins && analysis.recommendation.quickWins.length > 0 && (
            <div>
              <p className="text-sm font-medium text-purple-900 mb-2">Quick Wins:</p>
              <ul className="space-y-1">
                {analysis.recommendation.quickWins.map((win, idx) => (
                  <li key={idx} className="text-sm text-purple-700 flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 flex-shrink-0 mt-0.5" />
                    <span>{win}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function MetricsTab({ analysis }: { analysis: EngagementAnalysis }) {
  const metrics = analysis.engagementMetrics

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <MetricCard
          label="Voice Tone Score"
          value={`${metrics.voiceToneScore.toFixed(1)}/10`}
          description="Average positivity and enthusiasm in voice"
          icon={<Activity className="h-6 w-6" />}
          color="bg-blue-100 text-blue-600"
        />
        <MetricCard
          label="Question Frequency"
          value={`${metrics.questionFrequency.toFixed(1)}`}
          description="Average questions asked per session"
          icon={<Target className="h-6 w-6" />}
          color="bg-green-100 text-green-600"
        />
        <MetricCard
          label="Participation Score"
          value={`${metrics.participationScore.toFixed(1)}/10`}
          description="Active involvement in class activities"
          icon={<Users className="h-6 w-6" />}
          color="bg-purple-100 text-purple-600"
        />
        <MetricCard
          label="Behavioral Score"
          value={`${metrics.behavioralScore.toFixed(1)}/10`}
          description="On-task behavior and focus"
          icon={<CheckCircle2 className="h-6 w-6" />}
          color="bg-orange-100 text-orange-600"
        />
      </div>

      <div className="rounded-lg border p-4">
        <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Analysis Period
        </h4>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <p className="text-sm text-gray-600">Sessions Analyzed</p>
            <p className="text-2xl font-bold text-gray-900">{metrics.sessionCount}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Start Date</p>
            <p className="text-lg font-medium text-gray-900">{new Date(metrics.dateRange.start).toLocaleDateString()}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">End Date</p>
            <p className="text-lg font-medium text-gray-900">{new Date(metrics.dateRange.end).toLocaleDateString()}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function MetricCard({ label, value, description, icon, color }: any) {
  return (
    <div className="rounded-lg border p-4">
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-sm font-medium text-gray-600">{label}</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        <div className={`rounded-lg p-3 ${color}`}>
          {icon}
        </div>
      </div>
      <p className="text-sm text-gray-600">{description}</p>
    </div>
  )
}

// Continue with StrategyTab and ExplainableTab...
function StrategyTab({ analysis }: { analysis: EngagementAnalysis }) {
  return (
    <div className="space-y-6">
      <div className="rounded-lg border-2 border-primary-300 bg-primary-50 p-6">
        <h3 className="text-xl font-bold text-primary-900 mb-2">{analysis.recommendation.title}</h3>
        <p className="text-primary-800 mb-4">{analysis.recommendation.description}</p>
        <span className="inline-block rounded-full bg-primary-200 px-4 py-1 text-sm font-medium text-primary-900 capitalize">
          {analysis.recommendation.strategyType} Strategy
        </span>
      </div>

      {analysis.recommendation.techniques && analysis.recommendation.techniques.length > 0 && (
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Recommended Techniques</h4>
          <div className="space-y-4">
            {analysis.recommendation.techniques.map((technique, idx) => (
              <div key={idx} className="rounded-lg border border-gray-200 p-4">
                <h5 className="font-semibold text-gray-900 mb-2">{technique.technique}</h5>
                <p className="text-sm text-gray-700 mb-3"><strong>Rationale:</strong> {technique.rationale}</p>
                
                <div className="mb-3">
                  <p className="text-sm font-medium text-gray-900 mb-1">Implementation Steps:</p>
                  <ol className="space-y-1">
                    {technique.implementation.map((step, sidx) => (
                      <li key={sidx} className="text-sm text-gray-700 flex items-start gap-2">
                        <span className="font-bold">{sidx + 1}.</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="grid gap-4 md:grid-cols-2 text-sm">
                  <div>
                    <strong className="text-gray-900">Expected Outcome:</strong>
                    <p className="text-gray-700">{technique.expectedOutcome}</p>
                  </div>
                  <div>
                    <strong className="text-gray-900">Timeframe:</strong>
                    <p className="text-gray-700">{technique.timeframe}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {analysis.recommendation.resources && analysis.recommendation.resources.length > 0 && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
          <h4 className="font-semibold text-blue-900 mb-2">Recommended Resources</h4>
          <ul className="space-y-1">
            {analysis.recommendation.resources.map((resource, idx) => (
              <li key={idx} className="text-sm text-blue-800 flex items-start gap-2">
                <span>•</span>
                <span>{resource}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function ExplainableTab({ analysis }: { analysis: EngagementAnalysis }) {
  const reasoning = analysis.explainableReasoning

  return (
    <div className="space-y-6">
      {/* Confidence and Reliability */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border-2 border-primary-300 bg-primary-50 p-6 text-center">
          <p className="text-sm font-medium text-primary-900 mb-2">Recommendation Confidence</p>
          <p className="text-5xl font-bold text-primary-600">
            {Math.round(reasoning.recommendationJustification.confidence * 100)}%
          </p>
        </div>

        <div className="rounded-lg border-2 border-blue-300 bg-blue-50 p-6 text-center">
          <p className="text-sm font-medium text-blue-900 mb-2">Data Reliability</p>
          <p className="text-3xl font-bold text-blue-600 capitalize">
            {reasoning.dataQuality.reliability}
          </p>
          <p className="text-sm text-blue-700 mt-1">
            {reasoning.dataQuality.sessionCount} sessions analyzed
          </p>
        </div>
      </div>

      {/* Index Calculation */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">How the Index was Calculated</h3>
        <div className="space-y-3">
          {reasoning.indexCalculation.map((step, idx) => (
            <div key={idx} className="rounded-lg border border-gray-200 p-4">
              <h4 className="font-semibold text-gray-900 mb-2">{step.step}</h4>
              <p className="text-sm font-mono text-gray-700 bg-gray-50 p-2 rounded mb-2">{step.calculation}</p>
              <p className="text-sm text-gray-600">{step.explanation}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Threshold Reasoning */}
      <div className="rounded-lg border border-purple-200 bg-purple-50 p-4">
        <h3 className="text-lg font-semibold text-purple-900 mb-3">Strategy Selection Reasoning</h3>
        <div className="space-y-2 text-sm text-purple-800">
          <p><strong>Student Score:</strong> {reasoning.thresholdReasoning.studentScore}/100</p>
          <p><strong>Threshold:</strong> {reasoning.thresholdReasoning.threshold}</p>
          <p><strong>Category:</strong> {reasoning.thresholdReasoning.category}</p>
          <p><strong>Rationale:</strong> {reasoning.thresholdReasoning.why}</p>
        </div>
      </div>

      {/* Evidence Points */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Evidence for Recommendation</h3>
        <ul className="space-y-2">
          {reasoning.recommendationJustification.evidencePoints.map((point, idx) => (
            <li key={idx} className="flex items-start gap-2 text-gray-700">
              <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Limitations */}
      {reasoning.dataQuality.limitations.length > 0 && (
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
          <h3 className="text-lg font-semibold text-yellow-900 mb-3 flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            Analysis Limitations
          </h3>
          <ul className="space-y-2">
            {reasoning.dataQuality.limitations.map((limitation, idx) => (
              <li key={idx} className="text-sm text-yellow-800 flex items-start gap-2">
                <span>•</span>
                <span>{limitation}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
