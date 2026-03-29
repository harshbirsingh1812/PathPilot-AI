import { NextResponse } from 'next/server';
import { generateRoadmap } from '@/lib/ai/agent';
import { augmentWithScoutLinks } from '@/lib/ai/scout';
import { supabase } from '@/lib/db/client';
import { RoadmapRequestSchema } from '@/types/roadmap';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // 1. Validate incoming request
    const parseResult = RoadmapRequestSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Invalid request body Format', details: parseResult.error.format() },
        { status: 400 }
      );
    }

    const { goal, current_skills, timeline, user_id } = parseResult.data;

    // 2. AI Generation Layer with Self-Healing Retry
    const baseRoadmap = await generateRoadmap(goal, current_skills, timeline);

    // 3. Scout Agent Layer
    const finalRoadmap = await augmentWithScoutLinks(baseRoadmap);

    // 4. Memory Layer (Persistent Storage)
    try {
      const { error } = await supabase.from('roadmaps').insert([{
        user_id: user_id || '00000000-0000-0000-0000-000000000000',
        goal,
        skills: current_skills,
        timeline,
        generated_roadmap: finalRoadmap,
        created_at: new Date().toISOString()
      }]);

      if (error) {
        console.error('Supabase Memory Layer Error:', error.message);
      }
    } catch (dbError) {
      console.error('Memory Layer Exception:', dbError);
    }

    return NextResponse.json(finalRoadmap, { status: 200 });

  } catch (error) {
    console.error('[Generate Roadmap API] Fatal Error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
