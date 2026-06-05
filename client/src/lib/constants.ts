// Empty string in dev so axios uses a relative path — Vite proxy forwards /api → localhost:3001.
// Set VITE_API_URL to a full URL in production if client and server are on different origins.
export const API_BASE = import.meta.env.VITE_API_URL ?? '';

export const QUERY_KEYS = {
  ME: ['auth', 'me'] as const,
  CF_PROFILE: (handle: string) => ['cf', handle] as const,
  AI_SUGGESTIONS: (handle: string) => ['ai', handle] as const,
  FRIENDS: ['friends'] as const,
  HISTORY: ['history'] as const,
} as const;

export const CACHE_STALE_MS = 1000 * 60 * 60; // 1 hour — mirrors server TTL

export const HANDLE_REGEX = /^[a-zA-Z0-9_\-.]{3,24}$/;

export const WEAK_TAG_MIN_SOLVED = 5;
export const WEAK_TAG_MAX_AC_RATE = 0.4;
