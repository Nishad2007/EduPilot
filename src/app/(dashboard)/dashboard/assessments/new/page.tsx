'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import { Brain, Loader } from 'lucide-react'

export default function NewAssessmentPage() {
  const router = useRouter()
  const [classes, setClasses] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    classId: '',
    topic: '',
    difficulty: 'medium',
    gradeLevel: '',
    numberOfQuestions: 10,
  })

  useEffect(() => {
    fetchClasses()
  }, [])

  const fetchClasses = async () => {
    try {
      const response = await fetch('/api/classes')
      const data = await response.json()
      setClasses(data.classes || [])
      if (data.classes?.length > 0) {
        setFormData(prev => ({ ...prev, classId: data.classes[0].id }))
      }
    } catch (error) {
      console.error('Failed to fetch classes:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/assessments/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          questionTypes: ['multiple_choice', 'short_answer'],
        }),
      })

      const data = await response.json()

      if (response.ok) {
        router.push(`/dashboard/assessments/${data.assessment.id}`)
      } else {
        alert(data.error || 'Failed to generate assessment')
      }
    } catch (error) {
      console.error('Failed to generate assessment:', error)
      alert('Failed to generate assessment')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Generate New Assessment</h1>
        <p className="mt-2 text-gray-600">
          Use AI to create personalized assessments for your students
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary-600" />
            AI Assessment Generator
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Select
              label="Class"
              value={formData.classId}
              onChange={(e) => setFormData({ ...formData, classId: e.target.value })}
              options={classes.map(c => ({ value: c.id, label: `${c.name} - ${c.subject}` }))}
            />

            <Input
              label="Topic"
              value={formData.topic}
              onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
              placeholder="e.g., Photosynthesis, The American Revolution, Algebra"
              required
            />

            <Select
              label="Difficulty Level"
              value={formData.difficulty}
              onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
              options={[
                { value: 'easy', label: 'Easy' },
                { value: 'medium', label: 'Medium' },
                { value: 'hard', label: 'Hard' },
              ]}
            />

            <Input
              label="Grade Level"
              value={formData.gradeLevel}
              onChange={(e) => setFormData({ ...formData, gradeLevel: e.target.value })}
              placeholder="e.g., 9, 10, 11"
              required
            />

            <Input
              label="Number of Questions"
              type="number"
              min="1"
              max="20"
              value={formData.numberOfQuestions}
              onChange={(e) => setFormData({ ...formData, numberOfQuestions: parseInt(e.target.value) })}
              required
            />

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? (
                <>
                  <Loader className="mr-2 h-5 w-5 animate-spin" />
                  Generating Assessment...
                </>
              ) : (
                'Generate Assessment'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
