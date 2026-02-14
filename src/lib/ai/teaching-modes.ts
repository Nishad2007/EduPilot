/**
 * AI Teaching Strategy Mode System
 * 
 * Dynamically adjusts teaching strategies based on:
 * - Student engagement levels
 * - Performance metrics
 * - Learning pace
 * - Class dynamics
 */

export type TeachingMode = 'traditional' | 'interactive' | 'remedial' | 'advanced'

export interface ModeCharacteristics {
  mode: TeachingMode
  name: string
  description: string
  icon: string
  color: string
  gradient: string
  idealFor: string[]
  techniques: string[]
  pace: 'slow' | 'moderate' | 'fast'
  interactionLevel: 'low' | 'medium' | 'high' | 'very-high'
  difficultyLevel: 'foundational' | 'standard' | 'challenging' | 'advanced'
}

export interface ModeRecommendation {
  suggestedMode: TeachingMode
  confidence: number // 0-100
  reasoning: string[]
  triggers: {
    engagementLevel: number
    performanceLevel: number
    paceMatch: number
  }
  benefits: string[]
  potentialChallenges: string[]
  transitionPlan?: string[]
}

export interface ClassMetrics {
  averageEngagement: number // 0-100
  averagePerformance: number // 0-100
  attendanceRate: number // 0-100
  participationRate: number // 0-100
  strugglingStudents: number
  advancedStudents: number
  totalStudents: number
}

/**
 * Teaching Mode Definitions
 */
export const TEACHING_MODES: Record<TeachingMode, ModeCharacteristics> = {
  traditional: {
    mode: 'traditional',
    name: 'Traditional Mode',
    description: 'Structured lecture-based teaching with clear objectives and assessments',
    icon: '📚',
    color: 'blue',
    gradient: 'from-blue-500 to-indigo-500',
    idealFor: [
      'Stable engagement (60-80%)',
      'Consistent performance',
      'Large class sizes',
      'Content-heavy subjects',
    ],
    techniques: [
      'Lecture-based instruction',
      'Structured note-taking',
      'Regular assessments',
      'Clear learning objectives',
      'Homework assignments',
    ],
    pace: 'moderate',
    interactionLevel: 'low',
    difficultyLevel: 'standard',
  },
  
  interactive: {
    mode: 'interactive',
    name: 'Interactive Mode',
    description: 'High-engagement activities with collaborative learning and hands-on practice',
    icon: '🎯',
    color: 'green',
    gradient: 'from-green-500 to-emerald-500',
    idealFor: [
      'High engagement (>80%)',
      'Good performance',
      'Active learners',
      'Skills-based subjects',
    ],
    techniques: [
      'Group discussions',
      'Hands-on activities',
      'Problem-solving exercises',
      'Peer collaboration',
      'Real-world applications',
      'Interactive demonstrations',
    ],
    pace: 'moderate',
    interactionLevel: 'very-high',
    difficultyLevel: 'standard',
  },
  
  remedial: {
    mode: 'remedial',
    name: 'Remedial Mode',
    description: 'Focused support with slower pace, repetition, and foundational skill building',
    icon: '🔧',
    color: 'orange',
    gradient: 'from-orange-500 to-amber-500',
    idealFor: [
      'Low engagement (<50%)',
      'Struggling performance',
      'Learning gaps identified',
      'Need for reinforcement',
    ],
    techniques: [
      'One-on-one attention',
      'Scaffolded learning',
      'Frequent check-ins',
      'Conceptual reviews',
      'Simplified explanations',
      'Extra practice time',
      'Positive reinforcement',
    ],
    pace: 'slow',
    interactionLevel: 'high',
    difficultyLevel: 'foundational',
  },
  
  advanced: {
    mode: 'advanced',
    name: 'Advanced Mode',
    description: 'Challenging content with independent learning and critical thinking focus',
    icon: '🚀',
    color: 'purple',
    gradient: 'from-purple-500 to-pink-500',
    idealFor: [
      'Excellent engagement (>90%)',
      'High performance',
      'Quick learners',
      'Self-motivated students',
    ],
    techniques: [
      'Independent research',
      'Complex problem-solving',
      'Critical analysis',
      'Project-based learning',
      'Peer mentorship',
      'Enrichment activities',
      'Advanced concepts',
    ],
    pace: 'fast',
    interactionLevel: 'medium',
    difficultyLevel: 'advanced',
  },
}

/**
 * Analyze class metrics and recommend optimal teaching mode
 */
export function recommendTeachingMode(metrics: ClassMetrics): ModeRecommendation {
  const {
    averageEngagement,
    averagePerformance,
    attendanceRate,
    participationRate,
    strugglingStudents,
    advancedStudents,
    totalStudents,
  } = metrics

  // Calculate percentages
  const strugglingPercentage = (strugglingStudents / totalStudents) * 100
  const advancedPercentage = (advancedStudents / totalStudents) * 100

  // Decision logic
  const scores = {
    traditional: 0,
    interactive: 0,
    remedial: 0,
    advanced: 0,
  }

  const reasoning: string[] = []
  const triggers = {
    engagementLevel: averageEngagement,
    performanceLevel: averagePerformance,
    paceMatch: 0,
  }

  // REMEDIAL MODE SCORING
  if (averageEngagement < 50) {
    scores.remedial += 40
    reasoning.push(`Low engagement (${averageEngagement.toFixed(0)}%) indicates need for intensive support`)
  }
  if (averagePerformance < 60) {
    scores.remedial += 40
    reasoning.push(`Below-average performance (${averagePerformance.toFixed(0)}%) suggests foundational gaps`)
  }
  if (strugglingPercentage > 30) {
    scores.remedial += 30
    reasoning.push(`${strugglingPercentage.toFixed(0)}% of students struggling - remedial intervention needed`)
  }
  if (attendanceRate < 80) {
    scores.remedial += 20
    reasoning.push(`Low attendance (${attendanceRate.toFixed(0)}%) may indicate disengagement`)
  }

  // ADVANCED MODE SCORING
  if (averageEngagement > 90) {
    scores.advanced += 40
    reasoning.push(`Excellent engagement (${averageEngagement.toFixed(0)}%) allows for advanced challenges`)
  }
  if (averagePerformance > 85) {
    scores.advanced += 40
    reasoning.push(`High performance (${averagePerformance.toFixed(0)}%) indicates readiness for advanced content`)
  }
  if (advancedPercentage > 40) {
    scores.advanced += 30
    reasoning.push(`${advancedPercentage.toFixed(0)}% of students performing at advanced level`)
  }
  if (participationRate > 85) {
    scores.advanced += 20
    reasoning.push(`High participation (${participationRate.toFixed(0)}%) shows student motivation`)
  }

  // INTERACTIVE MODE SCORING
  if (averageEngagement >= 70 && averageEngagement <= 90) {
    scores.interactive += 40
    reasoning.push(`Good engagement (${averageEngagement.toFixed(0)}%) is ideal for interactive activities`)
  }
  if (averagePerformance >= 70 && averagePerformance <= 85) {
    scores.interactive += 35
    reasoning.push(`Solid performance (${averagePerformance.toFixed(0)}%) benefits from hands-on learning`)
  }
  if (participationRate >= 60 && participationRate <= 85) {
    scores.interactive += 25
    reasoning.push(`Active participation (${participationRate.toFixed(0)}%) suits collaborative work`)
  }

  // TRADITIONAL MODE SCORING
  if (averageEngagement >= 60 && averageEngagement <= 75) {
    scores.traditional += 35
    reasoning.push(`Moderate engagement (${averageEngagement.toFixed(0)}%) works well with structured teaching`)
  }
  if (averagePerformance >= 65 && averagePerformance <= 75) {
    scores.traditional += 35
    reasoning.push(`Average performance (${averagePerformance.toFixed(0)}%) benefits from clear structure`)
  }
  if (totalStudents > 30) {
    scores.traditional += 20
    reasoning.push(`Large class size (${totalStudents} students) suits traditional methods`)
  }

  // Find highest score
  const sortedModes = Object.entries(scores).sort((a, b) => b[1] - a[1])
  const suggestedMode = sortedModes[0][0] as TeachingMode
  const confidence = Math.min(sortedModes[0][1], 100)

  // Calculate pace match
  triggers.paceMatch = calculatePaceMatch(suggestedMode, metrics)

  // Get benefits and challenges
  const modeInfo = TEACHING_MODES[suggestedMode]
  const benefits = getModebenefits(suggestedMode, metrics)
  const potentialChallenges = getModeChallenges(suggestedMode, metrics)
  const transitionPlan = getTransitionPlan(suggestedMode, metrics)

  return {
    suggestedMode,
    confidence,
    reasoning: reasoning.slice(0, 4), // Top 4 reasons
    triggers,
    benefits,
    potentialChallenges,
    transitionPlan,
  }
}

/**
 * Calculate how well the class pace matches the suggested mode
 */
function calculatePaceMatch(mode: TeachingMode, metrics: ClassMetrics): number {
  const modeInfo = TEACHING_MODES[mode]
  const { averageEngagement, averagePerformance } = metrics

  let paceScore = 0

  if (modeInfo.pace === 'slow' && averagePerformance < 65) {
    paceScore = 90
  } else if (modeInfo.pace === 'moderate' && averagePerformance >= 65 && averagePerformance <= 85) {
    paceScore = 95
  } else if (modeInfo.pace === 'fast' && averagePerformance > 85) {
    paceScore = 90
  } else {
    paceScore = 60
  }

  return paceScore
}

/**
 * Get benefits of switching to suggested mode
 */
function getModebenefits(mode: TeachingMode, metrics: ClassMetrics): string[] {
  const benefits: Record<TeachingMode, string[]> = {
    traditional: [
      'Clear structure helps students stay organized',
      'Predictable routine reduces anxiety',
      'Easier to manage large class sizes',
      'Measurable progress through regular assessments',
    ],
    interactive: [
      'Increased student engagement and motivation',
      'Better retention through active learning',
      'Develops critical thinking and collaboration skills',
      'Makes learning more enjoyable and memorable',
    ],
    remedial: [
      'Addresses foundational gaps systematically',
      'Builds student confidence through small wins',
      'Personalized attention for struggling learners',
      'Prevents students from falling further behind',
    ],
    advanced: [
      'Keeps high-achievers challenged and motivated',
      'Develops independent learning skills',
      'Prepares students for higher education',
      'Encourages creativity and innovation',
    ],
  }

  return benefits[mode]
}

/**
 * Get potential challenges of the mode
 */
function getModeChallenges(mode: TeachingMode, metrics: ClassMetrics): string[] {
  const challenges: Record<TeachingMode, string[]> = {
    traditional: [
      'May not engage all learning styles',
      'Less opportunity for hands-on practice',
      'Can feel monotonous for active learners',
    ],
    interactive: [
      'Requires more preparation time',
      'Can be challenging with large classes',
      'May be noisy or chaotic if not well-managed',
    ],
    remedial: [
      'Time-intensive for teacher',
      'Advanced students may feel held back',
      'Requires patience and persistence',
    ],
    advanced: [
      'Risk of leaving some students behind',
      'Requires strong foundational knowledge',
      'May increase student stress if too challenging',
    ],
  }

  return challenges[mode]
}

/**
 * Get transition plan for switching modes
 */
function getTransitionPlan(mode: TeachingMode, metrics: ClassMetrics): string[] {
  const plans: Record<TeachingMode, string[]> = {
    traditional: [
      'Introduce structured daily schedule',
      'Set clear learning objectives for each lesson',
      'Establish homework and assessment routines',
      'Create organized note-taking templates',
    ],
    interactive: [
      'Start with short group activities (10-15 min)',
      'Introduce collaborative problem-solving exercises',
      'Incorporate hands-on demonstrations',
      'Gradually increase student-led discussions',
    ],
    remedial: [
      'Conduct diagnostic assessments to identify gaps',
      'Break content into smaller, manageable chunks',
      'Schedule one-on-one check-ins with struggling students',
      'Provide additional practice materials and resources',
    ],
    advanced: [
      'Introduce challenging extension problems',
      'Assign independent research projects',
      'Encourage peer mentoring opportunities',
      'Provide access to advanced learning resources',
    ],
  }

  return plans[mode]
}

/**
 * Generate natural language explanation of mode recommendation
 */
export function generateModeExplanation(recommendation: ModeRecommendation): string {
  const modeInfo = TEACHING_MODES[recommendation.suggestedMode]
  
  const explanation = `Based on my analysis of your class data, I recommend switching to **${modeInfo.name}**.

Here's why (${recommendation.confidence}% confidence):

${recommendation.reasoning.map((r, i) => `${i + 1}. ${r}`).join('\n')}

**What this means for your teaching:**
${modeInfo.description}

**Key techniques to implement:**
${modeInfo.techniques.slice(0, 3).map(t => `• ${t}`).join('\n')}

**Expected benefits:**
${recommendation.benefits.slice(0, 3).map(b => `✓ ${b}`).join('\n')}

This mode is particularly effective for classes with ${modeInfo.idealFor[0].toLowerCase()} and ${modeInfo.idealFor[1].toLowerCase()}.`

  return explanation
}

/**
 * Get mode change impact summary
 */
export function getModeChangeImpact(
  currentMode: TeachingMode,
  newMode: TeachingMode
): {
  difficulty: 'easy' | 'moderate' | 'significant'
  timeRequired: string
  steps: string[]
  warnings: string[]
} {
  const currentInfo = TEACHING_MODES[currentMode]
  const newInfo = TEACHING_MODES[newMode]

  const paceDiff = Math.abs(
    ['slow', 'moderate', 'fast'].indexOf(currentInfo.pace) -
    ['slow', 'moderate', 'fast'].indexOf(newInfo.pace)
  )

  const interactionDiff = Math.abs(
    ['low', 'medium', 'high', 'very-high'].indexOf(currentInfo.interactionLevel) -
    ['low', 'medium', 'high', 'very-high'].indexOf(newInfo.interactionLevel)
  )

  let difficulty: 'easy' | 'moderate' | 'significant'
  let timeRequired: string

  if (paceDiff <= 1 && interactionDiff <= 1) {
    difficulty = 'easy'
    timeRequired = '1-2 weeks'
  } else if (paceDiff <= 2 && interactionDiff <= 2) {
    difficulty = 'moderate'
    timeRequired = '3-4 weeks'
  } else {
    difficulty = 'significant'
    timeRequired = '4-6 weeks'
  }

  const steps = [
    `Gradually introduce ${newInfo.name} techniques over ${timeRequired}`,
    'Communicate changes to students and set expectations',
    'Monitor engagement and adjust as needed',
    'Seek feedback from students after 2 weeks',
  ]

  const warnings = []
  if (paceDiff > 1) {
    warnings.push(`Significant pace change - monitor student stress levels`)
  }
  if (interactionDiff > 2) {
    warnings.push(`Major shift in interaction style - provide clear guidelines`)
  }

  return {
    difficulty,
    timeRequired,
    steps,
    warnings,
  }
}
