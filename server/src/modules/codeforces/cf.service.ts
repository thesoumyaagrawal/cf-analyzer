import { config } from '../../config/env';
import { logger } from '../../config/logger';
import type { AnalysisPayload } from '../../types';
import { runAnalysis } from './cf.analysis';
import { cfClient } from './cf.client';

interface CacheEntry {
  payload: AnalysisPayload;
  expiresAt: number;
}

const cache = new Map<string, CacheEntry>();

function getCached(handle: string): AnalysisPayload | null {
  const entry = cache.get(handle);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(handle);
    return null;
  }
  return entry.payload;
}

function setCached(handle: string, payload: AnalysisPayload): void {
  cache.set(handle, {
    payload,
    expiresAt: Date.now() + config.CACHE_TTL_SECONDS * 1000,
  });
}

export async function getAnalysis(handle: string): Promise<AnalysisPayload> {
  const key = handle.toLowerCase();

  const cached = getCached(key);
  if (cached) {
    logger.debug(`[cf-service] Cache hit for ${handle}`);
    return cached;
  }

  logger.info(`[cf-service] Fetching CF data for ${handle}`);

  const [userInfo, submissions, ratingHistory] = await Promise.all([
    cfClient.getUserInfo(handle),
    cfClient.getSubmissions(handle),
    cfClient.getRatingHistory(handle),
  ]);

  const { stats, tags, ratingBuckets, verdicts } = runAnalysis(submissions, {
    weakTagMinSolved: config.WEAK_TAG_MIN_SOLVED,
    weakTagMaxAcRate: config.WEAK_TAG_MAX_AC_RATE,
  });

  const payload: AnalysisPayload = {
    profile: {
      handle: userInfo.handle,
      rating: userInfo.rating ?? 0,
      maxRating: userInfo.maxRating ?? 0,
      rank: userInfo.rank ?? 'unrated',
      maxRank: userInfo.maxRank ?? 'unrated',
      avatar: userInfo.avatar,
      titlePhoto: userInfo.titlePhoto,
    },
    stats,
    tags,
    ratingBuckets,
    verdicts,
    ratingHistory,
  };

  setCached(key, payload);
  logger.info(`[cf-service] Cached analysis for ${handle}`, {
    solved: stats.totalSolved,
    tags: tags.length,
  });

  return payload;
}

export function invalidateCache(handle: string): void {
  cache.delete(handle.toLowerCase());
  logger.info(`[cf-service] Cache invalidated for ${handle}`);
}
