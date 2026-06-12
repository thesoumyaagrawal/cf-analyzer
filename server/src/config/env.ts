import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  // Render automatically provides PORT in production
  PORT: z.coerce.number().default(3001),

  GEMINI_API_KEY: z.string().min(1, 'GEMINI_API_KEY is required'),

  // For local development fallback
  CLIENT_URL: z
    .string()
    .url('CLIENT_URL must be a valid URL')
    .default('http://localhost:5173'),

  CF_API_BASE: z.string().url().default('https://codeforces.com/api'),

  CACHE_TTL_SECONDS: z.coerce.number().int().positive().default(3600),
  WEAK_TAG_MIN_SOLVED: z.coerce.number().int().positive().default(5),
  WEAK_TAG_MAX_AC_RATE: z.coerce.number().min(0).max(1).default(0.4),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  process.stderr.write('[config]  Invalid environment variables:\n');
  process.stderr.write(JSON.stringify(parsed.error.flatten().fieldErrors, null, 2) + '\n');
  process.exit(1);
}

export const config = parsed.data;
export type Config = typeof config;