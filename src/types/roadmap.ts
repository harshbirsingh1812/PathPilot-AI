import { z } from 'zod';

export const StepSchema = z.object({
  week: z.number().int().positive(),
  topic: z.string().min(1),
  resources_needed: z.array(z.string()),
});
export type Step = z.infer<typeof StepSchema>;

export const RoadmapSchema = z.object({
  title: z.string().min(1),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  steps: z.array(StepSchema),
});

export type Roadmap = z.infer<typeof RoadmapSchema>;

export const RoadmapRequestSchema = z.object({
  goal: z.string().min(1),
  current_skills: z.array(z.string()),
  timeline: z.string().min(1),
  user_id: z.string().optional(),
});

export type RoadmapRequest = z.infer<typeof RoadmapRequestSchema>;
