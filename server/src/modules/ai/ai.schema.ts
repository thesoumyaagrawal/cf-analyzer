import { z } from 'zod';

export const aiRequestSchema = z.object({
  handle: z
    .string()
    .regex(/^[a-zA-Z0-9_\-.]{3,24}$/, 'Invalid Codeforces handle format'),
});

export const aiSuggestionsSchema = z.object({
  weakTags: z
    .array(
      z.object({
        tag: z.string().min(1),
        reason: z.string().min(1),
        studyTip: z.string().min(1),
        suggestedRating: z.number().int().min(800).max(3500),
      }),
    )
    .min(1)
    .max(5),

  strongTags: z.array(z.string()).max(5),

  recommendedProblemRating: z
    .object({
      min: z.number().int().min(800).max(3500),
      max: z.number().int().min(800).max(3500),
    })
    .refine((d) => d.max >= d.min, { message: 'max must be >= min' }),

  contestStrategy: z.string().min(10),

  practiceRoutine: z.string().min(10),

  twoWeekPlan: z
    .array(
      z.object({
        day: z.number().int().min(1).max(14),
        focus: z.string().min(1),
        task: z.string().min(1),
        problemCount: z.number().int().min(1).max(10),
      }),
    )
    .min(1),

  overallAdvice: z.string().min(10),
});

export type AISuggestions = z.infer<typeof aiSuggestionsSchema>;
