'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import type { ShortAnswerQuestion } from '@/app/api/ai/generate-assessment/route'

interface ShortAnswerSectionProps {
  questions: ShortAnswerQuestion[]
  instructions: string
}

export default function ShortAnswerSection({ questions, instructions }: ShortAnswerSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Short Answer Questions</span>
          <span className="text-sm font-normal text-gray-600">
            {questions.reduce((sum, q) => sum + q.points, 0)} points total
          </span>
        </CardTitle>
        <p className="text-sm text-gray-600">{instructions}</p>
      </CardHeader>
      <CardContent className="space-y-6">
        {questions.map((question, index) => (
          <ShortAnswerQuestionCard key={question.id} question={question} number={index + 1} />
        ))}
      </CardContent>
    </Card>
  )
}

function ShortAnswerQuestionCard({ question, number }: { question: ShortAnswerQuestion; number: number }) {
  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <div className="mb-3 flex items-start justify-between">
        <h4 className="text-lg font-semibold text-gray-900">
          Question {number}
          <span className="ml-2 text-sm font-normal text-gray-600">
            ({question.points} points • Max {question.maxWords} words)
          </span>
        </h4>
        <div className="flex gap-2">
          <DifficultyBadge level={question.difficultyLevel} />
          <span className="rounded-full bg-purple-100 px-2 py-1 text-xs font-medium text-purple-700">
            {question.bloomsTaxonomy}
          </span>
        </div>
      </div>

      <p className="mb-4 text-gray-800">{question.question}</p>

      {/* Answer Area Placeholder */}
      <div className="mb-4 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-4">
        <p className="text-sm text-gray-500">Student answer area ({question.maxWords} words maximum)</p>
        <div className="mt-2 h-24 rounded border border-gray-200 bg-white"></div>
      </div>

      {/* Expected Answer - Teacher View */}
      <div className="rounded-lg bg-green-50 p-4">
        <p className="text-sm font-medium text-green-900">Expected Answer:</p>
        <p className="mt-2 text-sm text-green-800">{question.expectedAnswer}</p>
      </div>

      {/* Key Points */}
      <div className="mt-3 rounded-lg bg-blue-50 p-4">
        <p className="text-sm font-medium text-blue-900">Key Points to Award Full Marks:</p>
        <ul className="mt-2 space-y-1">
          {question.keyPoints.map((point, idx) => (
            <li key={idx} className="flex items-start gap-2 text-sm text-blue-800">
              <span className="text-blue-600">•</span>
              <span>{point}</span>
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
