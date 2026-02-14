'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import type { AnalyticalQuestion } from '@/app/api/ai/generate-assessment/route'

interface AnalyticalSectionProps {
  questions: AnalyticalQuestion[]
  instructions: string
}

export default function AnalyticalSection({ questions, instructions }: AnalyticalSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Analytical Question</span>
          <span className="text-sm font-normal text-gray-600">
            {questions.reduce((sum, q) => sum + q.totalPoints, 0)} points total
          </span>
        </CardTitle>
        <p className="text-sm text-gray-600">{instructions}</p>
      </CardHeader>
      <CardContent className="space-y-6">
        {questions.map((question, index) => (
          <AnalyticalQuestionCard key={question.id} question={question} number={index + 1} />
        ))}
      </CardContent>
    </Card>
  )
}

function AnalyticalQuestionCard({ question, number }: { question: AnalyticalQuestion; number: number }) {
  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <div className="mb-3 flex items-start justify-between">
        <h4 className="text-lg font-semibold text-gray-900">
          Question {number}
          <span className="ml-2 text-sm font-normal text-gray-600">({question.totalPoints} points)</span>
        </h4>
        <div className="flex gap-2">
          <DifficultyBadge level={question.difficultyLevel} />
          <span className="rounded-full bg-purple-100 px-2 py-1 text-xs font-medium text-purple-700">
            {question.bloomsTaxonomy}
          </span>
        </div>
      </div>

      {/* Context (if provided) */}
      {question.context && (
        <div className="mb-4 rounded-lg bg-gray-50 p-4">
          <p className="text-sm font-medium text-gray-900">Context:</p>
          <p className="mt-2 text-sm text-gray-700">{question.context}</p>
        </div>
      )}

      {/* Main Question */}
      <div className="mb-4">
        <p className="text-gray-800">{question.question}</p>
      </div>

      {/* Answer Area Placeholder */}
      <div className="mb-4 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-4">
        <p className="text-sm text-gray-500">Student answer area (Extended response expected)</p>
        <div className="mt-2 h-40 rounded border border-gray-200 bg-white"></div>
      </div>

      {/* Rubric */}
      <div className="mb-4 rounded-lg bg-purple-50 p-4">
        <p className="text-sm font-medium text-purple-900">Grading Rubric:</p>
        <div className="mt-3 space-y-3">
          {question.rubric.map((criterion, idx) => (
            <div key={idx} className="rounded-lg border border-purple-200 bg-white p-3">
              <div className="flex items-center justify-between">
                <h5 className="font-semibold text-purple-900">{criterion.criteria}</h5>
                <span className="rounded-full bg-purple-100 px-3 py-1 text-sm font-bold text-purple-700">
                  {criterion.points} pts
                </span>
              </div>
              <p className="mt-2 text-sm text-purple-800">{criterion.description}</p>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between rounded-lg bg-purple-100 p-3">
          <span className="font-semibold text-purple-900">Total Points:</span>
          <span className="text-xl font-bold text-purple-900">{question.totalPoints}</span>
        </div>
      </div>

      {/* Suggested Answer - Teacher View */}
      <div className="mb-3 rounded-lg bg-green-50 p-4">
        <p className="text-sm font-medium text-green-900">Model Answer:</p>
        <p className="mt-2 text-sm text-green-800 whitespace-pre-line">{question.suggestedAnswer}</p>
      </div>

      {/* Evaluation Guidelines */}
      <div className="rounded-lg bg-blue-50 p-4">
        <p className="text-sm font-medium text-blue-900">Evaluation Guidelines:</p>
        <ul className="mt-2 space-y-2">
          {question.evaluationGuidelines.map((guideline, idx) => (
            <li key={idx} className="flex items-start gap-2 text-sm text-blue-800">
              <span className="mt-1 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-blue-200 text-xs font-bold text-blue-900">
                {idx + 1}
              </span>
              <span>{guideline}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function DifficultyBadge({ level }: { level: 'easy' | 'medium' | 'hard' }) {
  const colors = {
    easy: 'bg-green-100 text-green-700',
    medium: 'bg-yellow-100 text-yellow-700',
    hard: 'bg-red-100 text-red-700',
  }

  return (
    <span className={`rounded-full px-2 py-1 text-xs font-medium capitalize ${colors[level]}`}>
      {level}
    </span>
  )
}
