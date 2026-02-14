/**
 * Input Validation with Zod
 */

import { z } from 'zod'

// User schemas
export const signUpSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  displayName: z.string().min(2, 'Name must be at least 2 characters').max(50, 'Name is too long'),
  role: z.enum(['teacher', 'admin']).optional().default('teacher'),
})

export const signInSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const resetPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
})

// Class schemas
export const createClassSchema = z.object({
  name: z.string().min(1, 'Class name is required').max(100, 'Class name is too long'),
  subject: z.string().min(1, 'Subject is required').max(50, 'Subject is too long'),
  grade: z.string().min(1, 'Grade is required').max(20, 'Grade is too long'),
  schedule: z.string().optional(),
  description: z.string().max(500, 'Description is too long').optional(),
})

export const updateClassSchema = createClassSchema.partial()

// Assessment schemas
export const createAssessmentSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title is too long'),
  classId: z.string().min(1, 'Class ID is required'),
  type: z.enum(['quiz', 'test', 'assignment', 'project']),
  questions: z.array(z.object({
    question: z.string().min(1, 'Question is required'),
    type: z.enum(['mcq', 'short-answer', 'essay']),
    options: z.array(z.string()).optional(),
    correctAnswer: z.string().optional(),
    points: z.number().min(0).optional(),
  })).min(1, 'At least one question is required'),
  totalPoints: z.number().min(0).optional(),
  dueDate: z.string().optional(),
})

// Student schemas
export const createStudentSchema = z.object({
  name: z.string().min(2, 'Student name must be at least 2 characters').max(100, 'Name is too long'),
  email: z.string().email('Invalid email address').optional(),
  studentId: z.string().min(1, 'Student ID is required').max(50, 'Student ID is too long'),
  classId: z.string().min(1, 'Class ID is required'),
})

// Attendance schemas
export const recordAttendanceSchema = z.object({
  classId: z.string().min(1, 'Class ID is required'),
  studentId: z.string().min(1, 'Student ID is required'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)'),
  status: z.enum(['present', 'absent', 'late', 'excused']),
  notes: z.string().max(500, 'Notes are too long').optional(),
})

// Helper function to validate and parse
export function validateInput<T>(schema: z.ZodSchema<T>, data: unknown): {
  success: boolean
  data?: T
  errors?: z.ZodError
} {
  try {
    const validated = schema.parse(data)
    return { success: true, data: validated }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, errors: error }
    }
    throw error
  }
}

// Sanitize HTML input to prevent XSS
export function sanitizeHtml(input: string): string {
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
}

// Validate file uploads
export function validateFileUpload(file: File, options: {
  maxSize?: number // in bytes
  allowedTypes?: string[]
}): { valid: boolean; error?: string } {
  const maxSize = options.maxSize || 10 * 1024 * 1024 // 10MB default
  const allowedTypes = options.allowedTypes || ['image/*', 'application/pdf', 'application/msword']

  if (file.size > maxSize) {
    return { valid: false, error: `File size exceeds ${maxSize / 1024 / 1024}MB` }
  }

  const isAllowed = allowedTypes.some(type => {
    if (type.endsWith('/*')) {
      const baseType = type.split('/')[0]
      return file.type.startsWith(baseType)
    }
    return file.type === type
  })

  if (!isAllowed) {
    return { valid: false, error: 'File type not allowed' }
  }

  return { valid: true }
}
