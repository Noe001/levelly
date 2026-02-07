import { NextRequest, NextResponse } from 'next/server';
import { analyzeUserResponses } from '@/lib/cerebras';

export async function POST(request: NextRequest) {
  try {
    const { responses } = await request.json();

    if (!responses || !Array.isArray(responses)) {
      return NextResponse.json(
        { error: 'Invalid request: responses array required' },
        { status: 400 }
      );
    }

    const result = await analyzeUserResponses(responses);
    console.log('Cerebras API result:', JSON.stringify(result, null, 2));
    return NextResponse.json(result);
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Analysis failed' },
      { status: 500 }
    );
  }
}
