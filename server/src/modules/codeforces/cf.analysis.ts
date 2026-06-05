/**
 * Pure analysis functions — no I/O, no side effects.
 * All inputs are plain data so every function here is straightforward to unit-test.
 */

import type { CFSubmission, RatingBucket, TagStat, VerdictStat } from '../../types';

const BUCKET_SIZE = 200;
const MIN_BUCKET_LO = 800;
const MAX_BUCKET_LO = 3400;

// ─── Problem identity ──────────────────────────────────────────────────────────

/**
 * Returns a stable string key that uniquely identifies a problem.
 * Uses contestId when present; falls back to problemsetName then problem name.
 */
export function getProblemKey(sub: Pick<CFSubmission, 'problem'>): string {
  const ns = sub.problem.contestId ?? sub.problem.problemsetName ?? sub.problem.name;
  return `${ns}_${sub.problem.index}`;
}

// ─── Dedup ─────────────────────────────────────────────────────────────────────

/**
 * Returns one representative AC submission per problem (the first one encountered).
 * Used for difficulty bucket counting.
 */
export function deduplicateSolved(submissions: CFSubmission[]): CFSubmission[] {
  const seen = new Set<string>();
  const result: CFSubmission[] = [];

  for (const sub of submissions) {
    if (sub.verdict === 'OK') {
      const key = getProblemKey(sub);
      if (!seen.has(key)) {
        seen.add(key);
        result.push(sub);
      }
    }
  }

  return result;
}

/** Set of problem keys where at least one AC submission exists. */
export function buildSolvedSet(submissions: CFSubmission[]): Set<string> {
  const solved = new Set<string>();
  for (const sub of submissions) {
    if (sub.verdict === 'OK') solved.add(getProblemKey(sub));
  }
  return solved;
}

// ─── Tag analysis ──────────────────────────────────────────────────────────────

export interface WeakTagConfig {
  minSolved: number;
  maxAcRate: number;
}

/**
 * For every tag that appears across all submissions computes:
 *   solved    = distinct problems with this tag where any sub had verdict OK
 *   attempted = distinct problems with this tag where any sub was made
 *   acRate    = solved / attempted
 *   isWeak    = solved < minSolved || acRate < maxAcRate
 *
 * Returned sorted descending by solved count.
 */
export function analyzeTags(submissions: CFSubmission[], cfg: WeakTagConfig): TagStat[] {
  const solvedKeys = buildSolvedSet(submissions);

  const tagData = new Map<string, { solved: Set<string>; attempted: Set<string> }>();

  for (const sub of submissions) {
    const key = getProblemKey(sub);

    for (const tag of sub.problem.tags) {
      if (!tagData.has(tag)) tagData.set(tag, { solved: new Set(), attempted: new Set() });

      const entry = tagData.get(tag)!;
      entry.attempted.add(key);
      if (solvedKeys.has(key)) entry.solved.add(key);
    }
  }

  const stats: TagStat[] = [];
  for (const [tag, { solved, attempted }] of tagData) {
    const s = solved.size;
    const a = attempted.size;
    const acRate = a > 0 ? s / a : 0;
    stats.push({
      tag,
      solved: s,
      attempted: a,
      acRate,
      isWeak: s < cfg.minSolved || acRate < cfg.maxAcRate,
    });
  }

  return stats.sort((a, b) => b.solved - a.solved);
}

// ─── Difficulty distribution ───────────────────────────────────────────────────

/**
 * Buckets solved (deduped) problems by problem.rating in 200-point ranges.
 * Problems without a rating are skipped.
 * All buckets from 800-999 through 3400-3599 are always present (count=0 if empty).
 */
export function buildDifficultyBuckets(solvedSubmissions: CFSubmission[]): RatingBucket[] {
  const bucketMap = new Map<string, number>();

  for (let lo = MIN_BUCKET_LO; lo <= MAX_BUCKET_LO; lo += BUCKET_SIZE) {
    bucketMap.set(`${lo}-${lo + BUCKET_SIZE - 1}`, 0);
  }

  for (const sub of solvedSubmissions) {
    const rating = sub.problem.rating;
    if (rating == null) continue;

    const rawLo = Math.floor(rating / BUCKET_SIZE) * BUCKET_SIZE;
    const lo = Math.max(MIN_BUCKET_LO, Math.min(MAX_BUCKET_LO, rawLo));
    const key = `${lo}-${lo + BUCKET_SIZE - 1}`;
    bucketMap.set(key, (bucketMap.get(key) ?? 0) + 1);
  }

  return [...bucketMap.entries()].map(([bucket, count]) => ({ bucket, count }));
}

// ─── Verdict breakdown ─────────────────────────────────────────────────────────

/**
 * Counts ALL submissions (not deduped) by verdict.
 * Sorted descending by count.
 */
export function countVerdicts(submissions: CFSubmission[]): VerdictStat[] {
  const verdictMap = new Map<string, number>();

  for (const sub of submissions) {
    const v = sub.verdict ?? 'UNKNOWN';
    verdictMap.set(v, (verdictMap.get(v) ?? 0) + 1);
  }

  return [...verdictMap.entries()]
    .map(([verdict, count]) => ({ verdict, count }))
    .sort((a, b) => b.count - a.count);
}

// ─── Orchestration ─────────────────────────────────────────────────────────────

export interface AnalysisConfig {
  weakTagMinSolved: number;
  weakTagMaxAcRate: number;
}

export interface AnalysisResult {
  stats: { totalSolved: number; totalSubmissions: number; acRate: number };
  tags: TagStat[];
  ratingBuckets: RatingBucket[];
  verdicts: VerdictStat[];
}

export function runAnalysis(submissions: CFSubmission[], cfg: AnalysisConfig): AnalysisResult {
  const solvedDeduped = deduplicateSolved(submissions);

  const totalSolved = solvedDeduped.length;
  const totalSubmissions = submissions.length;
  const acSubmissions = submissions.filter((s) => s.verdict === 'OK').length;
  const acRate = totalSubmissions > 0 ? acSubmissions / totalSubmissions : 0;

  return {
    stats: { totalSolved, totalSubmissions, acRate },
    tags: analyzeTags(submissions, { minSolved: cfg.weakTagMinSolved, maxAcRate: cfg.weakTagMaxAcRate }),
    ratingBuckets: buildDifficultyBuckets(solvedDeduped),
    verdicts: countVerdicts(submissions),
  };
}
