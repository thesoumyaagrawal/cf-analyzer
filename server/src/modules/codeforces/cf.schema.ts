import { z } from 'zod';

export const cfHandleParamsSchema = z.object({
  handle: z
    .string()
    .regex(/^[a-zA-Z0-9_\-.]{3,24}$/, 'Invalid Codeforces handle format'),
});
