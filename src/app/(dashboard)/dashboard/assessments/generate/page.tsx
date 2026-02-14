'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { Brain, Loader, BookOpen, CheckCircle, AlertCircle } from 'lucide-react'
import type { AssessmentResponse } from '@/app/api/ai/generate-assessment/route'
import MCQSectionComponent from '@/components/assessment/MCQSection'
import ShortAnswerSectionComponent from '@/components/assessment/ShortAnswerSection'
import AnalyticalSectionComponent from '@/components/assessment/AnalyticalSection'

interface Class {
  id: string
  name: string
  subject: string
  grade_level: string
}

export default function GenerateAssessmentPage() {
  const router = useRouter()
  const [classes, setClasses] = useState<Class[]>([])
  const [loading, setLoading] = useState(false)
  const [generatedAssessment, setGeneratedAssessment] = useState<AssessmentResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    classId: '',
    subject: '',
    difficulty: 'medium',
    topic: '',
    curriculumStandard: '',
  })

  useEffect(() => {
    fetchClasses()
  }, [])

  const fetchClasses = async () => {
    try {
      const response = await fetch('/api/classes')
      const data = await response.json()
      if (data.success && data.classes) {
        setClasses(data.classes)
        if (data.classes.length > 0) {
          setFormData(prev => ({ 
            ...prev, 
            classId: data.classes[0].id,
            subject: data.classes[0].subject 
          }))
        }
      }
    } catch (error) {
      console.error('Failed to fetch classes:', error)
    }
  }

  const handleClassChange = (classId: string) => {
    const selectedClass = classes.find(c => c.id === classId)
    setFormData(prev => ({
      ...prev,
      classId,
      subject: selectedClass?.subject || prev.subject,
    }))
  }

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setGeneratedAssessment(null)
    setLoading(true)

    try {
      const response = await fetch('/api/ai/generate-assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Failed to generate assessment')
      }

      if (data.success && data.data.assessment) {
        setGeneratedAssessment(data.data.assessment)
      } else {
        throw new Error('Invalid response format')
      }
    } catch (error: any) {
      console.error('Failed to generate assessment:', error)
      setError(error.message || 'Failed to generate assessment')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          <Brain className="h-8 w-8 text-primary-600" />
          AI Assessment Generator
        </h1>
        <p className="mt-2 text-gray-600">
          Generate curriculum-aligned assessments powered by AI
        </p>
      </div>

      {/* Generation Form */}
      <Card>
        <CardHeader>
          <CardTitle>Assessment Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Select
                label="Select Class"
                value={formData.classId}
                onChange={(e) => handleClassChange(e.target.value)}
                options={classes.map(c => ({ 
                  value: c.id, 
                  label: `${c.name} - ${c.subject} (Grade ${c.grade_level})` 
                }))}
                required
              />

              <Input
                label="Subject"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="e.g., Mathematics, Biology"
                required
              />
            </div>

            <Input
              label="Curriculum Topic"
              value={formData.topic}
              onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
              placeholder="e.g., Photosynthesis, Quadratic Equations, World War II"
              required
            />

            <div className="grid gap-4 md:grid-cols-2">
              <Select
                label="Difficulty Level"
                value={formData.difficulty}
                onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                options={[
                  { value: 'easy', label: 'Easy - Basic Recall & Understanding' },
                  { value: 'medium', label: 'Medium - Application & Analysis' },
                  { value: 'hard', label: 'Hard - Evaluation & Synthesis' },
                ]}
                required
              />

              <Input
                label="Curriculum Standard (Optional)"
                value={formData.curriculumStandard}
                onChange={(e) => setFormData({ ...formData, curriculumStandard: e.target.value })}
                placeholder="e.g., NGSS MS-LS1-6, Common Core 8.EE.A.2"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-md bg-red-50 p-4 text-sm text-red-800">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? (
                <>
                  <Loader className="mr-2 h-5 w-5 animate-spin" />
                  Generating Assessment... (This may take 30-60 seconds)
                </>
              ) : (
                <>
                  <Brain className="mr-2 h-5 w-5" />
                  Generate Assessment with AI
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Generated Assessment Display */}
      {generatedAssessment && (
        <AssessmentDisplay assessment={generatedAssessment} />
      )}
    </div>
  )
}

function AssessmentDisplay({ assessment }: { assessment: AssessmentResponse }) {
  return (
    <div className="space-y-6">
      {/* Success Message */}
      <Card className="border-green-200 bg-green-50">
        <CardContent className="flex items-center gap-3 p-4">
          <CheckCircle className="h-6 w-6 text-green-600" />
          <div>
            <h3 className="font-semibold text-green-900">Assessment Generated Successfully!</h3>
            <p className="text-sm text-green-700">
              {assessment.metadata.totalQuestions} questions • {assessment.metadata.totalPoints} total points • 
              Estimated time: {assessment.metadata.estimatedTime} minutes
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Metadata */}
      <Card>
        <CardHeader>
          <CardTitle>Assessment Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <MetadataItem label="Subject" value={assessment.metadata.subject} />
            <MetadataItem label="Topic" value={assessment.metadata.topic} />
            <MetadataItem label="Difficulty" value={assessment.metadata.difficulty} />
            <MetadataItem label="Grade Level" value={assessment.metadata.gradeLevel} />
            <MetadataItem label="Total Questions" value={assessment.metadata.totalQuestions} />
            <MetadataItem label="Total Points" value={assessment.metadata.totalPoints} />
          </div>
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>General Instructions</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {assessment.instructions.general.map((instruction, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-primary-600">•</span>
                <span className="text-gray-700">{instruction}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* MCQ Questions */}
      {assessment.questions.mcq && assessment.questions.mcq.length > 0 && (
        <MCQSectionComponent 
          questions={assessment.questions.mcq} 
          instructions={assessment.instructions.mcq} 
        />
      )}

      {/* Short Answer Questions */}
      {assessment.questions.shortAnswer && assessment.questions.shortAnswer.length > 0 && (
        <ShortAnswerSectionComponent 
          questions={assessment.questions.shortAnswer} 
          instructions={assessment.instructions.shortAnswer} 
        />
      )}

      {/* Analytical Question */}
      {assessment.questions.analytical && assessment.questions.analytical.length > 0 && (
        <AnalyticalSectionComponent 
          questions={assessment.questions.analytical} 
          instructions={assessment.instructions.analytical} 
        />
      )}
    </div>
  )
}

function MetadataItem({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <p className="text-sm font-medium text-gray-600">{label}</p>
      <p className="mt-1 text-lg font-semibold text-gray-900 capitalize">{value}</p>
    </div>
  )
}
