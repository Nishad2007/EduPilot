/**
 * Auto-Trigger Workflow for ML Analytics
 * Automatically triggers ML predictions when new student data is submitted
 */

const ML_API_URL = process.env.ML_API_URL || 'http://localhost:8001'

/**
 * Trigger ML analytics generation for a student
 * Called automatically after data submission
 */
export async function triggerMLAnalytics(studentId: string): Promise<void> {
  try {
    // Call ML prediction endpoint (non-blocking)
    const response = await fetch(`${ML_API_URL}/api/ai/predict/${studentId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ use_cache: false }), // Force fresh prediction
    })

    if (!response.ok) {
      console.error(`ML analytics trigger failed for student ${studentId}`)
    } else {
      console.log(`ML analytics generated for student ${studentId}`)
    }
  } catch (error) {
    console.error('Error triggering ML analytics:', error)
    // Don't throw - this is a background process
  }
}

/**
 * Trigger ML analytics for multiple students
 */
export async function triggerMLAnalyticsBatch(studentIds: string[]): Promise<void> {
  const promises = studentIds.map(id => triggerMLAnalytics(id))
  await Promise.allSettled(promises)
}

/**
 * Invalidate ML cache for a student
 * Called when student data changes significantly
 */
export async function invalidateMLCache(studentId: string): Promise<void> {
  try {
    await fetch(`${ML_API_URL}/api/ai/cache/${studentId}`, {
      method: 'DELETE',
    })
  } catch (error) {
    console.error('Error invalidating ML cache:', error)
  }
}
