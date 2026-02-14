import { NextRequest, NextResponse } from 'next/server';
import { generateContent } from '@/lib/gemini/client';

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    // Test Gemini API
    const response = await generateContent(prompt);

    return NextResponse.json({
      success: true,
      response,
      model: 'gemini-pro',
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to generate content with Gemini',
        details: error.message 
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    status: 'Gemini API endpoint is ready',
    model: process.env.GEMINI_MODEL || 'gemini-pro',
    configured: !!process.env.GEMINI_API_KEY,
  });
}
