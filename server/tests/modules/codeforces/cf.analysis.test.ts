import {
  analyzeTags,
  buildDifficultyBuckets,
  buildSolvedSet,
  countVerdicts,
  deduplicateSolved,
  getProblemKey,
  runAnalysis,
} from '../../../src/modules/codeforces/cf.analysis';
import type { CFSubmission } from '../../../src/types';

// ─── Fixtures ─────────────────────────────────────────────────────────────────

interface SubOverrides {
  contestId?: number;
  index?: string;
  verdict?: string;
  tags?: string[];
  rating?: number;
}

function makeSub(overrides: SubOverrides = {}): CFSubmission {
  const contestId = overrides.contestId ?? 1000;
  return {
    id: Math.random(),
    contestId,
    creationTimeSeconds: 1_700_000_000,
    problem: {
      contestId,
      index: overrides.index ?? 'A',
      name: 'Problem',
      type: 'PROGRAMMING',
      rating: overrides.rating,
      tags: overrides.tags ?? [],
    },
    author: { members: [{ handle: 'test' }], participantType: 'CONTESTANT' },
    programmingLanguage: 'C++17',
    verdict: overrides.verdict ?? 'OK',
    testset: 'TESTS',
    passedTestCount: 10,
    timeConsumedMillis: 100,
    memoryConsumedBytes: 1024,
  } as CFSubmission;
}

// ─── getProblemKey ─────────────────────────────────────────────────────────────

describe('getProblemKey()', () => {
  it('uses contestId + index', () => {
    const sub = makeSub({ contestId: 1500, index: 'B' });
    expect(getProblemKey(sub)).toBe('1500_B');
  });

  it('falls back to problemsetName when no contestId', () => {
    const sub = makeSub({});
    sub.problem.contestId = undefined;
    sub.problem.problemsetName = 'codeforces';
    sub.problem.index = 'C';
    expect(getProblemKey(sub)).toBe('codeforces_C');
  });
});

// ─── deduplicateSolved ─────────────────────────────────────────────────────────

describe('deduplicateSolved()', () => {
  it('counts a multi-attempt problem exactly once', () => {
    const submissions = [
      makeSub({ verdict: 'WRONG_ANSWER', contestId: 1000, index: 'A' }),
      makeSub({ verdict: 'WRONG_ANSWER', contestId: 1000, index: 'A' }),
      makeSub({ verdict: 'OK',           contestId: 1000, index: 'A' }),
      makeSub({ verdict: 'OK',           contestId: 1000, index: 'A' }), // duplicate AC
    ];
    const result = deduplicateSolved(submissions);
    expect(result.length).toBe(1);
  });

  it('excludes problems never solved', () => {
    const submissions = [
      makeSub({ verdict: 'WRONG_ANSWER', contestId: 2000, index: 'A' }),
      makeSub({ verdict: 'OK',           contestId: 1000, index: 'A' }),
    ];
    const result = deduplicateSolved(submissions);
    expect(result.length).toBe(1);
    expect(result[0].problem.contestId).toBe(1000);
  });
});

// ─── buildSolvedSet ────────────────────────────────────────────────────────────

describe('buildSolvedSet()', () => {
  it('includes any problem with at least one OK verdict', () => {
    const subs = [
      makeSub({ verdict: 'WRONG_ANSWER', contestId: 1 }),
      makeSub({ verdict: 'OK', contestId: 1 }),   // problem 1 → solved
      makeSub({ verdict: 'OK', contestId: 2 }),   // problem 2 → solved
    ];
    const solved = buildSolvedSet(subs);
    expect(solved.size).toBe(2);
  });
});

// ─── analyzeTags ──────────────────────────────────────────────────────────────

describe('analyzeTags()', () => {
  const cfg = { minSolved: 5, maxAcRate: 0.4 };

  it('computes correct solved/attempted/acRate per tag', () => {
    const subs = [
      makeSub({ verdict: 'OK', tags: ['dp', 'greedy'], contestId: 1 }),
      makeSub({ verdict: 'WRONG_ANSWER', tags: ['dp'], contestId: 2 }),  // dp attempted, not solved
    ];
    const tags = analyzeTags(subs, cfg);

    const dp = tags.find((t) => t.tag === 'dp')!;
    expect(dp.solved).toBe(1);
    expect(dp.attempted).toBe(2);
    expect(dp.acRate).toBeCloseTo(0.5);

    const greedy = tags.find((t) => t.tag === 'greedy')!;
    expect(greedy.solved).toBe(1);
    expect(greedy.attempted).toBe(1);
    expect(greedy.acRate).toBeCloseTo(1.0);
  });

  it('marks a tag as weak when solved < minSolved', () => {
    const subs = [makeSub({ verdict: 'OK', tags: ['graphs'], contestId: 1 })];
    const tags = analyzeTags(subs, cfg);
    expect(tags.find((t) => t.tag === 'graphs')!.isWeak).toBe(true);
  });

  it('marks a tag as weak when acRate < maxAcRate', () => {
    // 1 solved out of 3 attempted = 33% < 40%
    const subs = [
      makeSub({ verdict: 'OK', tags: ['trees'], contestId: 1 }),
      makeSub({ verdict: 'WRONG_ANSWER', tags: ['trees'], contestId: 2 }),
      makeSub({ verdict: 'WRONG_ANSWER', tags: ['trees'], contestId: 3 }),
    ];
    const tags = analyzeTags(subs, cfg);
    const t = tags.find((t) => t.tag === 'trees')!;
    expect(t.acRate).toBeCloseTo(1 / 3);
    expect(t.isWeak).toBe(true);
  });

  it('does not double-count when a problem has multiple AC submissions', () => {
    const subs = [
      makeSub({ verdict: 'OK', tags: ['math'], contestId: 1 }),
      makeSub({ verdict: 'OK', tags: ['math'], contestId: 1 }), // same problem, second AC
    ];
    const tags = analyzeTags(subs, cfg);
    const math = tags.find((t) => t.tag === 'math')!;
    expect(math.solved).toBe(1);
    expect(math.attempted).toBe(1);
  });

  it('returns tags sorted descending by solved count', () => {
    const subs = [
      ...Array.from({ length: 3 }, (_, i) =>
        makeSub({ verdict: 'OK', tags: ['dp'], contestId: i + 10 }),
      ),
      makeSub({ verdict: 'OK', tags: ['greedy'], contestId: 20 }),
    ];
    const tags = analyzeTags(subs, cfg);
    expect(tags[0].tag).toBe('dp');
    expect(tags[1].tag).toBe('greedy');
  });
});

// ─── buildDifficultyBuckets ────────────────────────────────────────────────────

describe('buildDifficultyBuckets()', () => {
  it('always returns all buckets from 800-999 to 3400-3599', () => {
    const buckets = buildDifficultyBuckets([]);
    expect(buckets.length).toBe(14); // (3400-800)/200 + 1 = 14
    expect(buckets[0].bucket).toBe('800-999');
    expect(buckets[13].bucket).toBe('3400-3599');
    expect(buckets.every((b) => b.count === 0)).toBe(true);
  });

  it('places a 1500-rated problem in the 1400-1599 bucket', () => {
    const sub = makeSub({ verdict: 'OK', rating: 1500 });
    const buckets = buildDifficultyBuckets([sub]);
    const b = buckets.find((b) => b.bucket === '1400-1599')!;
    expect(b.count).toBe(1);
  });

  it('skips problems without a rating', () => {
    const sub = makeSub({ verdict: 'OK', rating: undefined });
    const buckets = buildDifficultyBuckets([sub]);
    expect(buckets.every((b) => b.count === 0)).toBe(true);
  });

  it('clamps extreme ratings into edge buckets', () => {
    const low = makeSub({ verdict: 'OK', rating: 200 }); // below 800 → 800-999
    const high = makeSub({ verdict: 'OK', rating: 4000 }); // above 3400 → 3400-3599
    const buckets = buildDifficultyBuckets([low, high]);
    expect(buckets.find((b) => b.bucket === '800-999')!.count).toBe(1);
    expect(buckets.find((b) => b.bucket === '3400-3599')!.count).toBe(1);
  });
});

// ─── countVerdicts ─────────────────────────────────────────────────────────────

describe('countVerdicts()', () => {
  it('counts all submissions including duplicates', () => {
    const subs = [
      makeSub({ verdict: 'OK' }),
      makeSub({ verdict: 'OK' }),
      makeSub({ verdict: 'WRONG_ANSWER' }),
      makeSub({ verdict: 'TIME_LIMIT_EXCEEDED' }),
    ];
    const verdicts = countVerdicts(subs);
    expect(verdicts.find((v) => v.verdict === 'OK')!.count).toBe(2);
    expect(verdicts.find((v) => v.verdict === 'WRONG_ANSWER')!.count).toBe(1);
    expect(verdicts.find((v) => v.verdict === 'TIME_LIMIT_EXCEEDED')!.count).toBe(1);
  });

  it('returns verdicts sorted descending by count', () => {
    const subs = [
      makeSub({ verdict: 'WRONG_ANSWER' }),
      makeSub({ verdict: 'OK' }),
      makeSub({ verdict: 'OK' }),
      makeSub({ verdict: 'OK' }),
    ];
    const verdicts = countVerdicts(subs);
    expect(verdicts[0].verdict).toBe('OK');
    expect(verdicts[0].count).toBe(3);
  });
});

// ─── runAnalysis (integration of all above) ────────────────────────────────────

describe('runAnalysis()', () => {
  it('computes correct totalSolved (deduped) and totalSubmissions', () => {
    const subs = [
      makeSub({ verdict: 'WRONG_ANSWER', contestId: 1 }),
      makeSub({ verdict: 'OK', contestId: 1 }), // same problem as above, now solved
      makeSub({ verdict: 'OK', contestId: 2 }),
    ];
    const result = runAnalysis(subs, { weakTagMinSolved: 5, weakTagMaxAcRate: 0.4 });

    expect(result.stats.totalSolved).toBe(2);         // 2 distinct solved
    expect(result.stats.totalSubmissions).toBe(3);    // 3 total submissions
    expect(result.stats.acRate).toBeCloseTo(2 / 3);
  });

  it('acRate is based on raw submissions, not unique problems', () => {
    const subs = [
      makeSub({ verdict: 'OK', contestId: 1 }),   // AC
      makeSub({ verdict: 'WRONG_ANSWER', contestId: 2 }),  // WA
    ];
    const { stats } = runAnalysis(subs, { weakTagMinSolved: 5, weakTagMaxAcRate: 0.4 });
    expect(stats.acRate).toBeCloseTo(0.5);
  });
});
