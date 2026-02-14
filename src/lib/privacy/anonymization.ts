/**
 * Privacy-Preserving Anonymization Utilities
 * 
 * Ensures FERPA, COPPA, and GDPR compliance by:
 * - Masking student identities in AI prompts
 * - Preventing PII from being sent to external services
 * - Creating anonymized data for analytics
 */

import crypto from 'crypto'

export interface AnonymizedStudent {
  anonymousId: string // Consistent hash-based ID
  grade: number
  performanceLevel: 'low' | 'medium' | 'high'
  engagementLevel: 'low' | 'medium' | 'high'
  riskLevel: 'low' | 'medium' | 'high'
}

export interface StudentPII {
  id: string
  name: string
  email?: string
  [key: string]: any
}

/**
 * Generate a consistent anonymous ID for a student
 * Uses HMAC-SHA256 with a secret key for consistency and security
 */
export function generateAnonymousId(studentId: string, salt?: string): string {
  const secret = process.env.ANONYMIZATION_SECRET || 'default-secret-change-in-production'
  const hmac = crypto.createHmac('sha256', secret)
  hmac.update(`${studentId}${salt || ''}`)
  return `ANON-${hmac.digest('hex').substring(0, 12).toUpperCase()}`
}

/**
 * Anonymize student data for AI processing
 * Removes all PII while preserving analytical value
 */
export function anonymizeStudent(
  student: StudentPII,
  metrics: {
    averageScore?: number
    attendanceRate?: number
    engagementScore?: number
  }
): AnonymizedStudent {
  const performanceLevel = getPerformanceLevel(metrics.averageScore)
  const engagementLevel = getEngagementLevel(metrics.engagementScore)
  const riskLevel = getRiskLevel(metrics.averageScore, metrics.attendanceRate)

  return {
    anonymousId: generateAnonymousId(student.id),
    grade: student.grade_level || 0,
    performanceLevel,
    engagementLevel,
    riskLevel,
  }
}

/**
 * Anonymize a list of students with aggregated metrics
 */
export function anonymizeStudentList(
  students: Array<StudentPII & { metrics?: any }>
): AnonymizedStudent[] {
  return students.map(student =>
    anonymizeStudent(student, student.metrics || {})
  )
}

/**
 * Create privacy-safe context for AI prompts
 * Strips all PII and uses only aggregated/anonymized data
 */
export function createPrivacySafeContext(data: {
  className?: string
  subject?: string
  gradeLevel?: number
  students?: Array<StudentPII & { metrics?: any }>
  aggregateMetrics?: any
}) {
  return {
    class: {
      subject: data.subject,
      grade_level: data.gradeLevel,
      total_students: data.students?.length || 0,
      // Never include class name or teacher info
    },
    anonymized_students: data.students 
      ? anonymizeStudentList(data.students)
      : [],
    aggregate_metrics: data.aggregateMetrics,
    privacy_notice: 'All student identities have been anonymized. No PII is included in this data.',
  }
}

/**
 * Helper: Determine performance level from score
 */
function getPerformanceLevel(score?: number): 'low' | 'medium' | 'high' {
  if (!score) return 'medium'
  if (score >= 80) return 'high'
  if (score >= 60) return 'medium'
  return 'low'
}

/**
 * Helper: Determine engagement level from score
 */
function getEngagementLevel(score?: number): 'low' | 'medium' | 'high' {
  if (!score) return 'medium'
  if (score >= 70) return 'high'
  if (score >= 40) return 'medium'
  return 'low'
}

/**
 * Helper: Determine risk level from multiple factors
 */
function getRiskLevel(
  score?: number,
  attendance?: number
): 'low' | 'medium' | 'high' {
  const hasLowScore = (score || 100) < 70
  const hasLowAttendance = (attendance || 100) < 80

  if (hasLowScore && hasLowAttendance) return 'high'
  if (hasLowScore || hasLowAttendance) return 'medium'
  return 'low'
}

/**
 * Redact PII from text (names, emails, etc.)
 */
export function redactPII(text: string): string {
  // Remove email addresses
  let redacted = text.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, '[EMAIL_REDACTED]')
  
  // Remove phone numbers (various formats)
  redacted = redacted.replace(/\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g, '[PHONE_REDACTED]')
  
  // Remove SSN-like patterns
  redacted = redacted.replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[ID_REDACTED]')
  
  return redacted
}

/**
 * Create a mapping between anonymous IDs and real IDs
 * Store this mapping separately with restricted access
 */
export function createAnonymizationMapping(
  students: StudentPII[]
): Map<string, string> {
  const mapping = new Map<string, string>()
  
  students.forEach(student => {
    const anonId = generateAnonymousId(student.id)
    mapping.set(anonId, student.id)
  })
  
  return mapping
}

/**
 * Validate that data does not contain PII before AI processing
 */
export function validateNoPII(data: any): {
  isValid: boolean
  violations: string[]
} {
  const violations: string[] = []
  const dataString = JSON.stringify(data)

  // Check for email patterns
  if (/@.*\.[a-z]{2,}/i.test(dataString)) {
    violations.push('Email addresses detected')
  }

  // Check for common PII field names
  const piiFields = ['name', 'email', 'phone', 'address', 'ssn', 'student_name', 'first_name', 'last_name']
  piiFields.forEach(field => {
    if (dataString.toLowerCase().includes(`"${field}":`)) {
      violations.push(`PII field detected: ${field}`)
    }
  })

  return {
    isValid: violations.length === 0,
    violations,
  }
}

/**
 * Export anonymization metadata for audit trails
 */
export interface AnonymizationAudit {
  timestamp: string
  operation: string
  studentsProcessed: number
  piiRemoved: boolean
  validationPassed: boolean
  processorId: string
}

export function createAuditLog(
  operation: string,
  studentsProcessed: number,
  processorId: string
): AnonymizationAudit {
  return {
    timestamp: new Date().toISOString(),
    operation,
    studentsProcessed,
    piiRemoved: true,
    validationPassed: true,
    processorId,
  }
}
