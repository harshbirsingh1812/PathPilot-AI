import { GoogleGenerativeAI } from '@google/generative-ai';
import { RoadmapSchema, Roadmap } from '@/types/roadmap';
import { SYSTEM_PROMPT } from './prompt';

const apiKey = process.env.GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(apiKey);

const MAX_RETRIES = 3;

/**
 * Extracts JSON from a string that might contain <thought> blocks or markdown
 */
function extractJSON(text: string): string {
  // Remove thought blocks completely if they exist
  let cleaned = text.replace(/<thought>[\s\S]*?<\/thought>/gi, '').trim();
  
  // Try to find the JSON block if it's wrapped in markdown
  const jsonMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (jsonMatch) {
    cleaned = jsonMatch[1].trim();
  }
  return cleaned;
}

export async function generateRoadmap(goal: string, current_skills: string[], timeline: string): Promise<Roadmap> {
  const userPrompt = `Goal: ${goal}\nCurrent Skills: ${current_skills.join(', ')}\nTimeline: ${timeline}`;
  
  // Configure Gemini 1.5 Flash with the required responseMimeType for strict JSON
  const model = genAI.getGenerativeModel({ 
    model: 'gemini-flash-latest',
    systemInstruction: SYSTEM_PROMPT,
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.7,
    }
  });

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const result = await model.generateContent(userPrompt);
      const responseText = result.response.text();
      
      const jsonString = extractJSON(responseText);
      
      const parsedJson = JSON.parse(jsonString);
      
      // Validate strongly with Zod
      const roadmap = RoadmapSchema.parse(parsedJson);
      return roadmap;

    } catch (error) {
      console.warn(`[Agent] Attempt ${attempt} failed:`, error instanceof Error ? error.message : error);
      if (attempt === MAX_RETRIES) {
        throw new Error('Failed to generate a valid roadmap after multiple retries.');
      }
      // Self-healing: wait before retrying
      await new Promise(res => setTimeout(res, 1000 * attempt));
    }
  }
  
  throw new Error('Failed to generate a valid roadmap');
}
