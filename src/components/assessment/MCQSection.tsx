'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import type { MCQQuestion } from '@/app/api/ai/generate-assessment/route'

interface MCQSectionProps {
  questions: MCQQuestion[]
  instructions: string
}

export default function MCQSection({ questions, instructions }: MCQSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Multiple Choice Questions</span>
          <span className="text-sm font-normal text-gray-600">
            {questions.reduce((sum, q) => sum + q.points, 0)} points total
          </span>
        </CardTitle>
        <p className="text-sm text-gray-600">{instructions}</p>
      </CardHeader>
      <CardContent className="space-y-6">
        {questions.map((question, index) => (
          <MCQQuestionCard key={question.id} question={question} number={index + 1} />
        ))}
      </CardContent>
    </Card>
  )
}

function MCQQuestionCard({ question, number }: { question: MCQQuestion; number: number }) {
  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <div className="mb-3 flex items-start justify-between">
        <h4 className="text-lg font-semibold text-gray-900">
          Question {number}
          <span className="ml-2 text-sm font-normal text-gray-600">({question.points} points)</span>
        </h4>
        <div className="flex gap-2">
          <DifficultyBadge level={question.difficultyLevel} />
          <span className="rounded-full bg-purple-100 px-2 py-1 text-xs font-medium text-purple-700">
            {question.bloomsTaxonomy}
          </span>
        </div>
      </div>

      <p className="mb-4 text-gray-800">{question.question}</p>

      <div className="space-y-2">
        {question.options.map((option) => (
          <div
            key={option.id}
            className={`rounded-lg border p-3 transition-colors ${
              option.id === question.correctAnswer
                ? 'border-green-300 bg-green-50'
                : 'border-gray-200 bg-white'
            }`}
          >
            <div className="flex items-start gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 text-sm font-semibold text-gray-700">
                {option.id}
              </span>
              <span className="flex-1 text-gray-800">{option.text}</span>
              {option.id === question.correctAnswer && (
                <span className="text-xs font-medium text-green-700">✓ Correct</span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-lg bg-blue-50 p-3">
        <p className="text-sm font-medium text-blue-900">Explanation:</p>
        <p className="mt-1 text-sm text-blue-800">{question.explanation}</p>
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
