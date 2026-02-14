// ============================================================================
// ASSESSMENT TYPE DEFINITIONS
// ============================================================================
// Shared types for assessment generation and display

export type DifficultyLevel = 'easy' | 'medium' | 'hard'
export type QuestionType = 'mcq' | 'short_answer' | 'analytical'

export interface BaseQuestion {
  id: string
  type: QuestionType
  question: string
  points: number
  difficultyLevel: DifficultyLevel
  bloomsTaxonomy: string
}

export interface MCQOption {
  id: string
  text: string
}

export interface MCQQuestion extends BaseQuestion {
  type: 'mcq'
  options: MCQOption[]
  correctAnswer: string
  explanation: string
}

export interface ShortAnswerQuestion extends BaseQuestion {
  type: 'short_answer'
  expectedAnswer: string
  keyPoints: string[]
  maxWords: number
}

export interface AnalyticalQuestion extends BaseQuestion {
  type: 'analytical'
  context?: string
  rubric: {
    criteria: string
    points: number
    description: string
  }[]
  totalPoints: number
  suggestedAnswer: string
  evaluationGuidelines: string[]
}

export interface AssessmentMetadata {
  subject: string
  topic: string
  difficulty: DifficultyLevel
  gradeLevel: string
  totalQuestions: number
  totalPoints: number
  estimatedTime: number
  generatedAt: string
}

export interface AssessmentInstructions {
  general: string[]
  mcq: string
  shortAnswer: string
  analytical: string
}

export interface AssessmentQuestions {
  mcq: MCQQuestion[]
  shortAnswer: ShortAnswerQuestion[]
  analytical: AnalyticalQuestion[]
}

export interface Assessment {
  metadata: AssessmentMetadata
  questions: AssessmentQuestions
  instructions: AssessmentInstructions
}

// Database stored assessment
export interface StoredAssessment {
  id: string
  class_id: string
  teacher_id: string
  subject: string
  title: string
  topic: string
  difficulty: DifficultyLevel
  questions: AssessmentQuestions
  metadata: AssessmentMetadata
  total_points: number
  created_at: string
  updated_at: string
}
