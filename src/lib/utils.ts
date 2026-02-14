import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function formatPercentage(value: number): string {
  return `${Math.round(value * 100)}%`
}

export function calculateAverage(numbers: number[]): number {
  if (numbers.length === 0) return 0
  return numbers.reduce((sum, num) => sum + num, 0) / numbers.length
}

export function getGradeColor(grade: number): string {
  if (grade >= 90) return 'text-green-600'
  if (grade >= 80) return 'text-blue-600'
  if (grade >= 70) return 'text-yellow-600'
  if (grade >= 60) return 'text-orange-600'
  return 'text-red-600'
}

export function getAttendanceStatus(
  attendanceRate: number
): { status: string; color: string } {
  if (attendanceRate >= 0.95) {
    return { status: 'Excellent', color: 'text-green-600' }
  } else if (attendanceRate >= 0.85) {
    return { status: 'Good', color: 'text-blue-600' }
  } else if (attendanceRate >= 0.75) {
    return { status: 'Fair', color: 'text-yellow-600' }
  } else {
    return { status: 'At Risk', color: 'text-red-600' }
  }
}
