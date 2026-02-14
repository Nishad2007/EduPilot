import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    // TODO: Fetch from Firebase Firestore when auth is set up
    // For now, return mock data so the dropdown works
    
    const mockClasses = [
      {
        id: '1',
        name: 'Mathematics 101',
        subject: 'Mathematics',
        grade_level: '10',
        student_count: 25,
        schedule: 'Mon, Wed, Fri - 9:00 AM'
      },
      {
        id: '2',
        name: 'Physics Advanced',
        subject: 'Physics',
        grade_level: '11',
        student_count: 20,
        schedule: 'Tue, Thu - 10:30 AM'
      },
      {
        id: '3',
        name: 'English Literature',
        subject: 'English',
        grade_level: '10',
        student_count: 30,
        schedule: 'Mon, Wed - 2:00 PM'
      }
    ]

    return NextResponse.json({
      success: true,
      classes: mockClasses,
    })
  } catch (error: any) {
    console.error('Fetch classes error:', error)

    return NextResponse.json(
      { error: error.message || 'Failed to fetch classes' },
      { status: 500 }
    )
  }
}
