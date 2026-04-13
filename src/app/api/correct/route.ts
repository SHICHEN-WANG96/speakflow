import { NextRequest, NextResponse } from 'next/server';
import { correctGrammar, getCorrectionServiceStatus } from '@/lib/correction-service';

export async function GET() {
  const status = getCorrectionServiceStatus();
  return NextResponse.json(status);
}

export async function POST(request: NextRequest) {
  try {
    const { userInput, correctAnswer, originalSentence } = await request.json();

    if (!userInput || !correctAnswer) {
      return NextResponse.json(
        { error: 'Missing required fields: userInput, correctAnswer' },
        { status: 400 }
      );
    }

    const result = await correctGrammar(
      userInput,
      correctAnswer,
      originalSentence || correctAnswer
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error('Correction API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
