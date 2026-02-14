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
  TrendingDown,
  TrendingUp,
  Minus,
  Target,
  BookOpen,
  Users,
  Lightbulb
} from 'lucide-react'
import type { LearningGapAnalysis } from '@/app/api/ai/detect-learning-gaps/route'

interface LearningGapAnalyzerProps {
  classes: any[]
}

export default function LearningGapAnalyzer({ classes }: LearningGapAnalyzerProps) {
  const [selectedClass, setSelectedClass] = useState(classes[0]?.id || '')
  const [students, setStudents] = useState<any[]>([])
  const [selectedStudent, setSelectedStudent] = useState('')
  const [loading, setLoading] = useState(false)
  const [analysis, setAnalysis] = useState<LearningGapAnalysis | null>(null)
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
      const response = await fetch('/api/ai/detect-learning-gaps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: selectedStudent,
          classId: selectedClass,
          analysisDepth: 'comprehensive',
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
      setError(error.message || 'Failed to analyze learning gaps')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Selection Form */}
      <Card>
        <CardHeader>
          <CardTitle>Analyze Student Learning Gaps</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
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
                  Analyzing... (This may take 30-60 seconds)
                </>
              ) : (
                <>
                  <Brain className="mr-2 h-5 w-5" />
                  Analyze Learning Gaps with AI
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

function AnalysisDisplay({ analysis }: { analysis: LearningGapAnalysis }) {
  const [activeTab, setActiveTab] = useState<'overview' | 'gaps' | 'interventions' | 'plan' | 'explainable'>('overview')

  return (
    <div className="space-y-6">
      {/* Success Message */}
      <Card className="border-green-200 bg-green-50">
        <CardContent className="flex items-center gap-3 p-4">
          <CheckCircle2 className="h-6 w-6 text-green-600" />
          <div>
            <h3 className="font-semibold text-green-900">Analysis Complete!</h3>
            <p className="text-sm text-green-700">
              Comprehensive learning gap analysis for {analysis.studentInfo.name}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Status Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Overall Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <StatusBadge
              status={analysis.summary.overallStatus}
              label="Learning Gap Status"
            />
            <MetricItem
              label="Concept Weaknesses"
              value={analysis.conceptWeaknesses.length}
              icon={<AlertCircle className="h-5 w-5" />}
            />
            <MetricItem
              label="Confidence Score"
              value={`${Math.round(analysis.explainableAI.confidenceScore * 100)}%`}
              icon={<Target className="h-5 w-5" />}
            />
          </div>

          <div className="mt-6">
            <h4 className="font-semibold text-gray-900 mb-3">Key Findings</h4>
            <ul className="space-y-2">
              {analysis.summary.keyFindings.map((finding, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-primary-600 mt-1">•</span>
                  <span className="text-gray-700">{finding}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6">
            <h4 className="font-semibold text-gray-900 mb-3">Priority Actions</h4>
            <div className="space-y-2">
              {analysis.summary.priorityActions.map((action, idx) => (
                <div key={idx} className="flex items-start gap-2 rounded-lg bg-primary-50 p-3">
                  <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-700">
                    {idx + 1}
                  </span>
                  <span className="text-gray-800">{action}</span>
                </div>
              ))}
            </div>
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
              active={activeTab === 'gaps'}
              onClick={() => setActiveTab('gaps')}
              label="Concept Weaknesses"
            />
            <TabButton
              active={activeTab === 'interventions'}
              onClick={() => setActiveTab('interventions')}
              label="Interventions"
            />
            <TabButton
              active={activeTab === 'plan'}
              onClick={() => setActiveTab('plan')}
              label="Personalized Plan"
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
          {activeTab === 'gaps' && <ConceptWeaknessesTab weaknesses={analysis.conceptWeaknesses} />}
          {activeTab === 'interventions' && <InterventionsTab strategies={analysis.interventionStrategies} teaching={analysis.teachingStrategies} />}
          {activeTab === 'plan' && <PersonalizedPlanTab plan={analysis.personalizedPlan} />}
          {activeTab === 'explainable' && <ExplainableAITab explainable={analysis.explainableAI} />}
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

function StatusBadge({ status, label }: { status: string; label: string }) {
  const colors = {
    no_gaps: 'bg-green-100 text-green-800 border-green-300',
    minor_gaps: 'bg-blue-100 text-blue-800 border-blue-300',
    moderate_gaps: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    significant_gaps: 'bg-orange-100 text-orange-800 border-orange-300',
    critical_gaps: 'bg-red-100 text-red-800 border-red-300',
  }

  return (
    <div className={`rounded-lg border-2 p-4 ${colors[status as keyof typeof colors] || colors.moderate_gaps}`}>
      <p className="text-sm font-medium">{label}</p>
      <p className="mt-1 text-lg font-bold capitalize">{status.replace('_', ' ')}</p>
    </div>
  )
}

function MetricItem({ label, value, icon }: { label: string; value: string | number; icon: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <div className="flex items-center gap-2 text-gray-600">
        {icon}
        <p className="text-sm font-medium">{label}</p>
      </div>
      <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
    </div>
  )
}

function OverviewTab({ analysis }: { analysis: LearningGapAnalysis }) {
  return (
    <div className="space-y-6">
      {/* Root Cause Analysis */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Target className="h-5 w-5 text-primary-600" />
          Root Cause Analysis
        </h3>
        <div className="space-y-3">
          {analysis.rootCauseAnalysis.primaryFactors.map((factor, idx) => (
            <div key={idx} className="rounded-lg border border-purple-200 bg-purple-50 p-4">
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-semibold text-purple-900">{factor.factor}</h4>
                <span className="rounded-full bg-purple-200 px-3 py-1 text-xs font-medium text-purple-800">
                  {Math.round(factor.confidence * 100)}% confidence
                </span>
              </div>
              <p className="text-sm text-purple-800 mb-3">{factor.reasoning}</p>
              <div>
                <p className="text-xs font-medium text-purple-900 mb-1">Evidence:</p>
                <ul className="space-y-1">
                  {factor.evidence.map((ev, eidx) => (
                    <li key={eidx} className="text-xs text-purple-700 flex items-start gap-1">
                      <span>•</span>
                      <span>{ev}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Correlation Analysis */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Correlation Analysis</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border p-4">
            <h4 className="font-semibold text-gray-900 mb-2">Attendance Impact</h4>
            <p className="text-2xl font-bold text-gray-900 mb-1">
              {analysis.correlationAnalysis.attendanceCorrelation.attendanceRate}%
            </p>
            <span className={`inline-block rounded-full px-2 py-1 text-xs font-medium ${
              analysis.correlationAnalysis.attendanceCorrelation.impactLevel === 'high'
                ? 'bg-red-100 text-red-700'
                : analysis.correlationAnalysis.attendanceCorrelation.impactLevel === 'moderate'
                ? 'bg-yellow-100 text-yellow-700'
                : 'bg-green-100 text-green-700'
            }`}>
              {analysis.correlationAnalysis.attendanceCorrelation.impactLevel} impact
            </span>
            <p className="text-sm text-gray-700 mt-3">
              {analysis.correlationAnalysis.attendanceCorrelation.insight}
            </p>
          </div>

          <div className="rounded-lg border p-4">
            <h4 className="font-semibold text-gray-900 mb-2">Engagement Impact</h4>
            <p className="text-2xl font-bold text-gray-900 mb-1">
              {analysis.correlationAnalysis.engagementCorrelation.averageEngagement}/10
            </p>
            <span className={`inline-block rounded-full px-2 py-1 text-xs font-medium ${
              analysis.correlationAnalysis.engagementCorrelation.impactLevel === 'high'
                ? 'bg-red-100 text-red-700'
                : analysis.correlationAnalysis.engagementCorrelation.impactLevel === 'moderate'
                ? 'bg-yellow-100 text-yellow-700'
                : 'bg-green-100 text-green-700'
            }`}>
              {analysis.correlationAnalysis.engagementCorrelation.impactLevel} impact
            </span>
            <p className="text-sm text-gray-700 mt-3">
              {analysis.correlationAnalysis.engagementCorrelation.insight}
            </p>
          </div>
        </div>
        <div className="mt-4 rounded-lg bg-blue-50 border border-blue-200 p-4">
          <p className="text-sm text-blue-900">
            <strong>Combined Impact:</strong> {analysis.correlationAnalysis.combinedImpact}
          </p>
        </div>
      </div>
    </div>
  )
}

function ConceptWeaknessesTab({ weaknesses }: { weaknesses: any[] }) {
  if (weaknesses.length === 0) {
    return <p className="text-gray-600">No significant concept weaknesses detected.</p>
  }

  return (
    <div className="space-y-4">
      {weaknesses.map((weakness, idx) => (
        <div key={idx} className={`rounded-lg border p-4 ${
          weakness.severity === 'critical' ? 'border-red-300 bg-red-50' :
          weakness.severity === 'high' ? 'border-orange-300 bg-orange-50' :
          weakness.severity === 'medium' ? 'border-yellow-300 bg-yellow-50' :
          'border-blue-300 bg-blue-50'
        }`}>
          <div className="flex items-start justify-between mb-3">
            <div>
              <h4 className="font-semibold text-gray-900">{weakness.subject} - {weakness.topic}</h4>
              <p className="text-sm text-gray-700 mt-1">
                Average: {weakness.averageScore.toFixed(0)}% across {weakness.assessmentCount} assessments
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                weakness.severity === 'critical' ? 'bg-red-200 text-red-800' :
                weakness.severity === 'high' ? 'bg-orange-200 text-orange-800' :
                weakness.severity === 'medium' ? 'bg-yellow-200 text-yellow-800' :
                'bg-blue-200 text-blue-800'
              }`}>
                {weakness.severity}
              </span>
              <span className="flex items-center gap-1 text-xs font-medium text-gray-700">
                {weakness.trend === 'improving' ? <TrendingUp className="h-4 w-4 text-green-600" /> :
                 weakness.trend === 'declining' ? <TrendingDown className="h-4 w-4 text-red-600" /> :
                 <Minus className="h-4 w-4 text-gray-600" />}
                {weakness.trend}
              </span>
            </div>
          </div>

          {weakness.evidence && weakness.evidence.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-medium text-gray-700 mb-2">Evidence:</p>
              <div className="space-y-1">
                {weakness.evidence.slice(0, 3).map((ev: any, eidx: number) => (
                  <div key={eidx} className="text-xs text-gray-600">
                    {ev.assessmentTitle}: {ev.score}/{ev.maxScore} ({Math.round((ev.score / ev.maxScore) * 100)}%) - {new Date(ev.date).toLocaleDateString()}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

function InterventionsTab({ strategies, teaching }: { strategies: any; teaching: any }) {
  return (
    <div className="space-y-6">
      {/* Immediate Interventions */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-red-600" />
          Immediate Actions (1-2 weeks)
        </h3>
        <div className="space-y-3">
          {strategies.immediate.map((action: any, idx: number) => (
            <div key={idx} className="rounded-lg border border-red-200 bg-red-50 p-4">
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-semibold text-red-900">{action.action}</h4>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                  action.priority === 'critical' ? 'bg-red-200 text-red-800' :
                  action.priority === 'high' ? 'bg-orange-200 text-orange-800' :
                  'bg-yellow-200 text-yellow-800'
                }`}>
                  {action.priority} priority
                </span>
              </div>
              <p className="text-sm text-red-800 mb-2"><strong>Timeline:</strong> {action.timeline}</p>
              <p className="text-sm text-red-800"><strong>Expected Outcome:</strong> {action.expectedOutcome}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Short-term Interventions */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-orange-600" />
          Short-term Strategies (1-2 months)
        </h3>
        <div className="space-y-3">
          {strategies.shortTerm.map((action: any, idx: number) => (
            <div key={idx} className="rounded-lg border border-orange-200 bg-orange-50 p-4">
              <h4 className="font-semibold text-orange-900 mb-2">{action.action}</h4>
              <p className="text-sm text-orange-800 mb-2"><strong>Timeline:</strong> {action.timeline}</p>
              <p className="text-sm text-orange-800 mb-3"><strong>Expected Outcome:</strong> {action.expectedOutcome}</p>
              {action.resources && action.resources.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-orange-900 mb-1">Resources Needed:</p>
                  <ul className="space-y-1">
                    {action.resources.map((resource: string, ridx: number) => (
                      <li key={ridx} className="text-xs text-orange-700 flex items-start gap-1">
                        <span>•</span>
                        <span>{resource}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Long-term Interventions */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-green-600" />
          Long-term Strategies (3-6 months)
        </h3>
        <div className="space-y-3">
          {strategies.longTerm.map((action: any, idx: number) => (
            <div key={idx} className="rounded-lg border border-green-200 bg-green-50 p-4">
              <h4 className="font-semibold text-green-900 mb-2">{action.action}</h4>
              <p className="text-sm text-green-800 mb-2"><strong>Timeline:</strong> {action.timeline}</p>
              <p className="text-sm text-green-800 mb-2"><strong>Expected Outcome:</strong> {action.expectedOutcome}</p>
              <p className="text-sm text-green-800"><strong>Sustainability:</strong> {action.sustainabilityPlan}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Teaching Strategies */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-purple-600" />
          Differentiation Approaches
        </h3>
        <div className="space-y-3">
          {teaching.differentiationApproaches.map((approach: any, idx: number) => (
            <div key={idx} className="rounded-lg border border-purple-200 bg-purple-50 p-4">
              <h4 className="font-semibold text-purple-900 mb-2">{approach.strategy}</h4>
              <p className="text-sm text-purple-800 mb-3"><strong>Rationale:</strong> {approach.rationale}</p>
              
              <div className="mb-3">
                <p className="text-xs font-medium text-purple-900 mb-1">Implementation Steps:</p>
                <ol className="space-y-1">
                  {approach.implementation.map((step: string, sidx: number) => (
                    <li key={sidx} className="text-xs text-purple-700 flex items-start gap-2">
                      <span className="font-bold">{sidx + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {approach.materials && approach.materials.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-purple-900 mb-1">Materials:</p>
                  <ul className="space-y-1">
                    {approach.materials.map((material: string, midx: number) => (
                      <li key={midx} className="text-xs text-purple-700 flex items-start gap-1">
                        <span>•</span>
                        <span>{material}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function PersonalizedPlanTab({ plan }: { plan: any }) {
  return (
    <div className="space-y-6">
      {/* Student Profile */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-green-200 bg-green-50 p-4">
          <h4 className="font-semibold text-green-900 mb-3">Strengths</h4>
          <ul className="space-y-1">
            {plan.studentProfile.strengths.map((strength: string, idx: number) => (
              <li key={idx} className="text-sm text-green-800 flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <span>{strength}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <h4 className="font-semibold text-red-900 mb-3">Areas for Improvement</h4>
          <ul className="space-y-1">
            {plan.studentProfile.weaknesses.map((weakness: string, idx: number) => (
              <li key={idx} className="text-sm text-red-800 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <span>{weakness}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border p-4">
          <h4 className="font-semibold text-gray-900 mb-2">Learning Style</h4>
          <p className="text-lg font-medium text-primary-600 capitalize">{plan.studentProfile.learningStyle}</p>
        </div>

        <div className="rounded-lg border p-4">
          <h4 className="font-semibold text-gray-900 mb-2">Motivators</h4>
          <div className="flex flex-wrap gap-2">
            {plan.studentProfile.motivators.map((motivator: string, idx: number) => (
              <span key={idx} className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                {motivator}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Weekly Goals */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Improvement Plan</h3>
        <div className="space-y-3">
          {plan.weeklyGoals.map((week: any, idx: number) => (
            <div key={idx} className="rounded-lg border border-blue-200 bg-blue-50 p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-blue-900">Week {week.week}</h4>
                <span className="rounded-full bg-blue-200 px-3 py-1 text-xs font-medium text-blue-800">
                  Goal
                </span>
              </div>
              <p className="text-sm text-blue-800 mb-3"><strong>{week.goal}</strong></p>
              
              <div className="mb-3">
                <p className="text-xs font-medium text-blue-900 mb-1">Activities:</p>
                <ul className="space-y-1">
                  {week.activities.map((activity: string, aidx: number) => (
                    <li key={aidx} className="text-xs text-blue-700 flex items-start gap-1">
                      <span>•</span>
                      <span>{activity}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="text-xs text-blue-800"><strong>Success Criteria:</strong> {week.successCriteria}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Progress Monitoring */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Progress Monitoring</h3>
        <div className="space-y-2">
          {plan.progressMonitoring.map((metric: any, idx: number) => (
            <div key={idx} className="flex items-center justify-between rounded-lg border p-3">
              <div className="flex-1">
                <p className="font-medium text-gray-900">{metric.metric}</p>
                <p className="text-sm text-gray-600">{metric.assessmentMethod}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">Target: {metric.targetValue}</p>
                <p className="text-xs text-gray-600">{metric.checkpointFrequency}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Parent Communication */}
      <div className="rounded-lg border border-purple-200 bg-purple-50 p-4">
        <h3 className="text-lg font-semibold text-purple-900 mb-4 flex items-center gap-2">
          <Users className="h-5 w-5" />
          Parent Communication Guide
        </h3>
        
        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium text-purple-900 mb-2">Key Points to Share:</p>
            <ul className="space-y-1">
              {plan.parentCommunication.keyPoints.map((point: string, idx: number) => (
                <li key={idx} className="text-sm text-purple-800 flex items-start gap-2">
                  <span>•</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-sm font-medium text-purple-900 mb-2">Suggested Home Support:</p>
            <ul className="space-y-1">
              {plan.parentCommunication.suggestedHomeSupport.map((support: string, idx: number) => (
                <li key={idx} className="text-sm text-purple-800 flex items-start gap-2">
                  <span>•</span>
                  <span>{support}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-sm font-medium text-purple-900 mb-2">Progress Indicators to Watch:</p>
            <ul className="space-y-1">
              {plan.parentCommunication.progressIndicators.map((indicator: string, idx: number) => (
                <li key={idx} className="text-sm text-purple-800 flex items-start gap-2">
                  <span>•</span>
                  <span>{indicator}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

function ExplainableAITab({ explainable }: { explainable: any }) {
  return (
    <div className="space-y-6">
      {/* Confidence Score */}
      <div className="rounded-lg border-2 border-primary-300 bg-primary-50 p-6 text-center">
        <p className="text-sm font-medium text-primary-900 mb-2">Overall Confidence Score</p>
        <p className="text-5xl font-bold text-primary-600">
          {Math.round(explainable.confidenceScore * 100)}%
        </p>
        <p className="text-sm text-primary-700 mt-2">
          Based on {explainable.dataPoints.length} data points and {explainable.decisionProcess.length} analysis steps
        </p>
      </div>

      {/* Decision Process */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Decision Process</h3>
        <div className="space-y-3">
          {explainable.decisionProcess.map((step: any, idx: number) => (
            <div key={idx} className="rounded-lg border border-gray-200 p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-700">
                    {idx + 1}
                  </span>
                  <h4 className="font-semibold text-gray-900">{step.step}</h4>
                </div>
                <span className="rounded-full bg-gray-200 px-3 py-1 text-xs font-medium text-gray-700">
                  {Math.round(step.confidence * 100)}% confidence
                </span>
              </div>
              <p className="text-sm text-gray-700 mb-2 ml-11"><strong>Data Analyzed:</strong> {step.dataAnalyzed}</p>
              <p className="text-sm text-gray-700 ml-11"><strong>Conclusion:</strong> {step.conclusion}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Data Points */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Data Points Analyzed</h3>
        <div className="space-y-2">
          {explainable.dataPoints.map((point: any, idx: number) => (
            <div key={idx} className="flex items-center gap-4 rounded-lg border p-3">
              <div className="flex-1">
                <p className="font-medium text-gray-900">{point.metric}</p>
                <p className="text-sm text-gray-600">{point.interpretation}</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-gray-900">{typeof point.value === 'number' ? point.value.toFixed(1) : point.value}</p>
                <div className="mt-1 h-2 w-24 rounded-full bg-gray-200">
                  <div 
                    className="h-full rounded-full bg-primary-500"
                    style={{ width: `${point.weight * 100}%` }}
                  />
                </div>
                <p className="text-xs text-gray-600 mt-1">{Math.round(point.weight * 100)}% weight</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Alternative Hypotheses */}
      {explainable.alternativeHypotheses && explainable.alternativeHypotheses.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Alternative Hypotheses Considered</h3>
          <div className="space-y-3">
            {explainable.alternativeHypotheses.map((hyp: any, idx: number) => (
              <div key={idx} className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-medium text-gray-900">{hyp.hypothesis}</h4>
                  <span className="rounded-full bg-gray-200 px-3 py-1 text-xs font-medium text-gray-700">
                    {Math.round(hyp.likelihood * 100)}% likely
                  </span>
                </div>
                <p className="text-sm text-gray-600"><strong>Why Rejected:</strong> {hyp.whyRejected}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Limitations */}
      <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
        <h3 className="text-lg font-semibold text-yellow-900 mb-3 flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          Analysis Limitations
        </h3>
        <ul className="space-y-2">
          {explainable.limitations.map((limitation: string, idx: number) => (
            <li key={idx} className="text-sm text-yellow-800 flex items-start gap-2">
              <span>•</span>
              <span>{limitation}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
