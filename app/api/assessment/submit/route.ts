import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { analyzeUserResponses } from '@/lib/cerebras';
import type { Question } from '@/types/database';

type SubmitRequestBody = {
  responses: Array<{ question: string; answer: string; category: string }>;
  answers: Record<string, string>;
  questions: Question[];
};

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Get current user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const body = (await request.json()) as Partial<SubmitRequestBody>;
    const responses = body.responses;
    const answers = body.answers;
    const questions = body.questions;

    if (!responses || !Array.isArray(responses)) {
      return NextResponse.json(
        { error: 'Invalid request: responses array required' },
        { status: 400 }
      );
    }

    if (!answers || typeof answers !== 'object') {
      return NextResponse.json(
        { error: 'Invalid request: answers object required' },
        { status: 400 }
      );
    }

    if (!questions || !Array.isArray(questions)) {
      return NextResponse.json(
        { error: 'Invalid request: questions array required' },
        { status: 400 }
      );
    }

    // Call Cerebras API to analyze responses
    const result = await analyzeUserResponses(responses);
    console.log('Analysis result:', JSON.stringify(result, null, 2));

    // Ensure profile exists (users created before trigger may not have profiles row)
    const { error: profileUpsertError } = await supabase
      .from('profiles')
      .upsert(
        {
          id: user.id,
          username: user.email,
          full_name: (user.user_metadata as { full_name?: string } | null)?.full_name ?? null,
          avatar_url: null,
        },
        { onConflict: 'id' }
      );

    if (profileUpsertError) {
      console.error('Profile upsert error:', profileUpsertError);
      return NextResponse.json(
        { error: `Failed to upsert profile: ${profileUpsertError.message}` },
        { status: 500 }
      );
    }

    // Create assessment record
    const { data: assessment, error: assessmentError } = await supabase
      .from('assessments')
      .insert({
        user_id: user.id,
        overall_level: result.overall_level,
        technical_skills: result.technical_skills,
        soft_skills: result.soft_skills,
        knowledge_areas: result.knowledge_areas,
        achievements: result.achievements,
        growth_potential_1m: result.growth_potential_1m,
        growth_potential_1y: result.growth_potential_1y,
        recommendations: result.recommendations,
        market_position: result.market_position,
        strengths: result.strengths,
        weaknesses: result.weaknesses,
      })
      .select()
      .single();

    if (assessmentError || !assessment) {
      console.error('Assessment insert error:', assessmentError);
      return NextResponse.json(
        { error: `Failed to insert assessment: ${assessmentError?.message ?? 'unknown error'}` },
        { status: 500 }
      );
    }

    // Prepare user responses data
    const responsesToInsert = questions.map((q) => ({
      user_id: user.id,
      assessment_id: assessment.id,
      question_id: q.id,
      response_text: answers[q.id] || '',
    }));

    // Save user responses
    const { error: responsesError } = await supabase
      .from('user_responses')
      .insert(responsesToInsert);

    if (responsesError) {
      console.error('User responses insert error:', responsesError);
      return NextResponse.json(
        { error: `Failed to insert user responses: ${responsesError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, assessmentId: assessment.id });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Failed to submit assessment' },
      { status: 500 }
    );
  }
}
