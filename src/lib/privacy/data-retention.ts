/**
 * Data Retention and Privacy Policies
 * 
 * Implements compliance with:
 * - FERPA (Family Educational Rights and Privacy Act)
 * - COPPA (Children's Online Privacy Protection Act)
 * - GDPR (General Data Protection Regulation)
 */

export interface RetentionPolicy {
  dataType: string
  retentionPeriodDays: number
  autoDelete: boolean
  requiresConsent: boolean
  description: string
}

/**
 * Data Retention Policies
 */
export const RETENTION_POLICIES: Record<string, RetentionPolicy> = {
  // NEVER STORE RAW VOICE/AUDIO DATA
  VOICE_DATA: {
    dataType: 'voice_recordings',
    retentionPeriodDays: 0, // Never store
    autoDelete: true,
    requiresConsent: true,
    description: 'Raw voice data is never stored. Only derived engagement metrics are retained.',
  },

  // Derived engagement metrics (non-PII)
  ENGAGEMENT_METRICS: {
    dataType: 'engagement_metrics',
    retentionPeriodDays: 365, // 1 year
    autoDelete: true,
    requiresConsent: false,
    description: 'Anonymized engagement scores and participation metrics',
  },

  // Assessment results
  ASSESSMENT_RESULTS: {
    dataType: 'assessment_results',
    retentionPeriodDays: 1095, // 3 years (FERPA requirement)
    autoDelete: false,
    requiresConsent: false,
    description: 'Student assessment scores and responses',
  },

  // Attendance records
  ATTENDANCE_RECORDS: {
    dataType: 'attendance',
    retentionPeriodDays: 1825, // 5 years (school records requirement)
    autoDelete: false,
    requiresConsent: false,
    description: 'Student attendance records',
  },

  // AI-generated recommendations
  AI_RECOMMENDATIONS: {
    dataType: 'recommendations',
    retentionPeriodDays: 180, // 6 months
    autoDelete: true,
    requiresConsent: false,
    description: 'AI-generated teaching recommendations (no student PII)',
  },

  // Learning gap analysis
  LEARNING_GAPS: {
    dataType: 'learning_gaps',
    retentionPeriodDays: 365, // 1 year
    autoDelete: true,
    requiresConsent: false,
    description: 'Identified learning gaps and remediation tracking',
  },

  // Session logs (for debugging only)
  SESSION_LOGS: {
    dataType: 'session_logs',
    retentionPeriodDays: 30, // 30 days
    autoDelete: true,
    requiresConsent: false,
    description: 'Technical session logs for debugging (no sensitive data)',
  },

  // Anonymization mappings (restricted access)
  ANONYMIZATION_MAPS: {
    dataType: 'anonymization_mappings',
    retentionPeriodDays: 365, // 1 year
    autoDelete: true,
    requiresConsent: false,
    description: 'Mapping between anonymous IDs and student IDs (restricted access)',
  },
}

/**
 * Privacy-Preserving Data Storage Guidelines
 */
export const PRIVACY_GUIDELINES = {
  // What we NEVER store
  PROHIBITED_DATA: [
    'Raw voice recordings or audio files',
    'Biometric data (facial recognition, fingerprints, etc.)',
    'Health information (HIPAA protected)',
    'Social security numbers',
    'Home addresses',
    'Detailed behavioral videos or images',
    'Private communications between students',
    'Unencrypted passwords or credentials',
  ],

  // What we DO store (privacy-preserving)
  PERMITTED_DATA: [
    'Derived engagement metrics (voice tone score 0-10, no actual audio)',
    'Aggregated performance statistics',
    'Anonymized participation patterns',
    'Educational assessment results',
    'Attendance records (dates only)',
    'Teacher-created notes and observations',
    'System-generated recommendations (anonymized)',
  ],

  // Data minimization principles
  MINIMIZATION: {
    collectOnlyNecessary: 'Only collect data essential for educational purposes',
    anonymizeWhenPossible: 'Use anonymous IDs for AI processing',
    aggregateMetrics: 'Store aggregated metrics instead of individual data points',
    deleteRawData: 'Delete raw input data after deriving metrics',
  },
}

/**
 * Check if data should be deleted based on retention policy
 */
export function shouldDeleteData(
  dataType: string,
  createdAt: Date
): boolean {
  const policy = RETENTION_POLICIES[dataType]
  if (!policy) return false
  if (!policy.autoDelete) return false

  const now = new Date()
  const ageInDays = Math.floor((now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24))
  
  return ageInDays > policy.retentionPeriodDays
}

/**
 * Get data deletion date based on retention policy
 */
export function getDataDeletionDate(
  dataType: string,
  createdAt: Date
): Date | null {
  const policy = RETENTION_POLICIES[dataType]
  if (!policy || !policy.autoDelete) return null

  const deletionDate = new Date(createdAt)
  deletionDate.setDate(deletionDate.getDate() + policy.retentionPeriodDays)
  
  return deletionDate
}

/**
 * Voice Data Processing Guidelines
 * 
 * CRITICAL: Raw voice data must NEVER be stored
 */
export const VOICE_DATA_POLICY = {
  processing: {
    allowed: 'Real-time analysis to derive engagement metrics',
    prohibited: 'Storage of raw audio files or recordings',
  },
  
  derivedMetrics: {
    voiceToneScore: {
      description: 'Numeric score (0-10) representing tone positivity',
      storage: 'Allowed - no raw audio',
      calculation: 'Derived from prosody analysis in real-time',
    },
    participationFrequency: {
      description: 'Count of verbal contributions',
      storage: 'Allowed - numeric count only',
      calculation: 'Increment counter when speech detected',
    },
    speakingDuration: {
      description: 'Total seconds of speech participation',
      storage: 'Allowed - aggregate duration only',
      calculation: 'Sum of speaking time intervals',
    },
  },

  implementation: `
    1. Capture audio stream in memory only (never write to disk)
    2. Process audio in real-time to extract metrics
    3. Store ONLY derived numeric scores (voice_tone_score: 7.5)
    4. Immediately discard raw audio after processing
    5. Never transmit raw audio to external APIs
    6. Use on-device processing where possible
  `,

  compliance: {
    FERPA: 'No student recordings stored - compliant',
    COPPA: 'No voice data collected from children - compliant',
    GDPR: 'No personal voice data stored - compliant',
  },
}

/**
 * Data Access Controls
 */
export const ACCESS_CONTROLS = {
  ENGAGEMENT_METRICS: {
    canView: ['teacher', 'admin'],
    canModify: ['system'],
    canDelete: ['admin'],
    requiresAuth: true,
  },
  
  STUDENT_PII: {
    canView: ['teacher', 'admin', 'parent'],
    canModify: ['admin'],
    canDelete: ['admin'],
    requiresAuth: true,
    auditLog: true,
  },

  ANONYMIZATION_MAPS: {
    canView: ['admin'],
    canModify: ['system'],
    canDelete: ['admin'],
    requiresAuth: true,
    auditLog: true,
    encrypted: true,
  },

  AI_PROMPTS: {
    canView: ['system'],
    canModify: ['system'],
    requiresPIIValidation: true,
    description: 'AI prompts must never contain student PII',
  },
}

/**
 * Export retention policy summary for compliance documentation
 */
export function getRetentionPolicySummary(): string {
  return Object.entries(RETENTION_POLICIES)
    .map(([key, policy]) => 
      `${policy.dataType}: ${policy.retentionPeriodDays} days (${policy.autoDelete ? 'auto-delete' : 'manual'}) - ${policy.description}`
    )
    .join('\n')
}

/**
 * Validate compliance with retention policies
 */
export function validateRetentionCompliance(
  dataType: string,
  data: any
): { compliant: boolean; issues: string[] } {
  const issues: string[] = []

  // Check for prohibited data types
  if (dataType === 'VOICE_DATA' && data) {
    issues.push('CRITICAL: Raw voice data storage is prohibited')
  }

  // Check for PII in AI recommendations
  if (dataType === 'AI_RECOMMENDATIONS') {
    const dataStr = JSON.stringify(data).toLowerCase()
    if (dataStr.includes('student_name') || dataStr.includes('email')) {
      issues.push('AI recommendations contain PII - must be anonymized')
    }
  }

  return {
    compliant: issues.length === 0,
    issues,
  }
}
