// mockGenerateContent must start with "mock" — Jest hoists jest.mock before const declarations
// but makes an exception for identifiers starting with "mock"
const mockGenerateContent = jest.fn();

jest.mock('@google/generative-ai', () => ({
  GoogleGenerativeAI: jest.fn().mockImplementation(() => ({
    getGenerativeModel: jest.fn().mockReturnValue({
      generateContent: mockGenerateContent,
    }),
  })),
}));

import {
  buildPrompt,
  generateFallback,
  getSuggestions,
  parseGeminiResponse,
} from '../../../src/modules/ai/ai.service';
import type { AnalysisPayload } from '../../../src/types';

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const mockPayload: AnalysisPayload = {
  profile: {
    handle: 'alice',
    rating: 1500,
    maxRating: 1650,
    rank: 'specialist',
    maxRank: 'expert',
    avatar: 'https://example.com/avatar.png',
    titlePhoto: 'https://example.com/title.png',
  },
  stats: { totalSolved: 120, totalSubmissions: 200, acRate: 0.6 },
  tags: [
    { tag: 'dp',     solved: 2,  attempted: 8,  acRate: 0.25, isWeak: true },
    { tag: 'greedy', solved: 20, attempted: 22, acRate: 0.91, isWeak: false },
    { tag: 'graphs', solved: 1,  attempted: 5,  acRate: 0.20, isWeak: true },
    { tag: 'math',   solved: 30, attempted: 32, acRate: 0.94, isWeak: false },
  ],
  ratingBuckets: [
    { bucket: '1400-1599', count: 40 },
    { bucket: '1600-1799', count: 20 },
  ],
  verdicts: [{ verdict: 'OK', count: 120 }, { verdict: 'WRONG_ANSWER', count: 80 }],
  ratingHistory: [
    { contestId: 1, contestName: 'Round 1', handle: 'alice', rank: 100, ratingUpdateTimeSeconds: 0, oldRating: 1400, newRating: 1450 },
    { contestId: 2, contestName: 'Round 2', handle: 'alice', rank: 80,  ratingUpdateTimeSeconds: 0, oldRating: 1450, newRating: 1500 },
  ],
};

const validGeminiJson = JSON.stringify({
  weakTags: [
    { tag: 'dp',      reason: 'Low AC rate' },
    { tag: 'graphs',  reason: 'Few attempts' },
    { tag: 'strings', reason: 'Never tried' },
  ],
  strongTags: ['math', 'greedy', 'implementation'],
  recommendedProblemRating: { min: 1400, max: 1800 },
  twoWeekPlan: [
    { day: 1,  focus: 'dp',     task: 'Solve 3 dp problems at 1400' },
    { day: 2,  focus: 'dp',     task: 'Upsolve 1 dp problem' },
    { day: 4,  focus: 'graphs', task: 'Solve 3 graph problems' },
    { day: 6,  focus: 'contest',task: 'Participate in a round' },
    { day: 8,  focus: 'strings',task: 'Solve 3 string problems' },
    { day: 10, focus: 'dp',     task: 'Tackle hard dp' },
    { day: 14, focus: 'review', task: 'Upsolve 2 problems' },
  ],
  overallAdvice: 'Focus on DP and graphs. Practice daily. Compete every week.',
});

beforeEach(() => jest.clearAllMocks());

// ─── buildPrompt ───────────────────────────────────────────────────────────────

describe('buildPrompt()', () => {
  it('contains the handle and current rating', () => {
    const prompt = buildPrompt(mockPayload);
    expect(prompt).toContain('alice');
    expect(prompt).toContain('1500');
    expect(prompt).toContain('specialist');
  });

  it('lists top tags with solved/attempted counts', () => {
    const prompt = buildPrompt(mockPayload);
    expect(prompt).toContain('dp');
    expect(prompt).toContain('greedy');
  });

  it('includes the overall AC rate', () => {
    const prompt = buildPrompt(mockPayload);
    expect(prompt).toContain('60.0%');
  });
});

// ─── parseGeminiResponse ──────────────────────────────────────────────────────

describe('parseGeminiResponse()', () => {
  it('parses a clean JSON string', () => {
    const result = parseGeminiResponse(validGeminiJson);
    expect(result.weakTags).toHaveLength(3);
    expect(result.strongTags).toContain('math');
    expect(result.twoWeekPlan).toHaveLength(7);
  });

  it('strips leading ```json fences', () => {
    const fenced = `\`\`\`json\n${validGeminiJson}\n\`\`\``;
    const result = parseGeminiResponse(fenced);
    expect(result.overallAdvice).toBeTruthy();
  });

  it('strips plain ``` fences', () => {
    const fenced = `\`\`\`\n${validGeminiJson}\n\`\`\``;
    const result = parseGeminiResponse(fenced);
    expect(result.overallAdvice).toBeTruthy();
  });

  it('throws on invalid JSON', () => {
    expect(() => parseGeminiResponse('not json at all')).toThrow();
  });

  it('throws on JSON that fails the Zod schema', () => {
    const bad = JSON.stringify({ weakTags: 'not-an-array' });
    expect(() => parseGeminiResponse(bad)).toThrow();
  });

  it('throws when recommendedProblemRating.max < min', () => {
    const bad = JSON.stringify({
      ...JSON.parse(validGeminiJson),
      recommendedProblemRating: { min: 2000, max: 1000 },
    });
    expect(() => parseGeminiResponse(bad)).toThrow();
  });
});

// ─── generateFallback ─────────────────────────────────────────────────────────

describe('generateFallback()', () => {
  it('returns the correct structure', () => {
    const fb = generateFallback(mockPayload);
    expect(fb.weakTags.length).toBeGreaterThan(0);
    expect(fb.twoWeekPlan).toHaveLength(7);
    expect(fb.twoWeekPlan.map((p) => p.day)).toEqual([1, 2, 4, 6, 8, 10, 14]);
    expect(typeof fb.overallAdvice).toBe('string');
    expect(fb.recommendedProblemRating.max).toBeGreaterThanOrEqual(
      fb.recommendedProblemRating.min,
    );
  });

  it('picks weak tags from the analysis data', () => {
    const fb = generateFallback(mockPayload);
    const fbTagNames = fb.weakTags.map((t) => t.tag);
    expect(fbTagNames).toContain('dp');
    expect(fbTagNames).toContain('graphs');
  });

  it('uses default placeholder when no weak tags found', () => {
    const noWeak: AnalysisPayload = {
      ...mockPayload,
      tags: [{ tag: 'math', solved: 50, attempted: 50, acRate: 1.0, isWeak: false }],
    };
    const fb = generateFallback(noWeak);
    expect(fb.weakTags[0].tag).toBe('analysis');
  });

  it('clamps recommendedProblemRating within 800–3500', () => {
    const newbie: AnalysisPayload = { ...mockPayload, profile: { ...mockPayload.profile, rating: 100 } };
    const fb = generateFallback(newbie);
    expect(fb.recommendedProblemRating.min).toBeGreaterThanOrEqual(800);

    const legend: AnalysisPayload = { ...mockPayload, profile: { ...mockPayload.profile, rating: 3600 } };
    const fb2 = generateFallback(legend);
    expect(fb2.recommendedProblemRating.max).toBeLessThanOrEqual(3500);
  });
});

// ─── getSuggestions ───────────────────────────────────────────────────────────

describe('getSuggestions()', () => {
  const geminiSuccess = () => ({
    response: { text: () => validGeminiJson },
  });

  it('returns parsed Gemini response on success', async () => {
    mockGenerateContent.mockResolvedValue(geminiSuccess());
    const result = await getSuggestions(mockPayload);
    expect(result.weakTags).toHaveLength(3);
    expect(result.isFallback).toBeUndefined();
  });

  it('retries with temperature=0.2 when first parse fails', async () => {
    mockGenerateContent
      .mockResolvedValueOnce({ response: { text: () => 'bad json' } })   // first attempt
      .mockResolvedValueOnce(geminiSuccess());                             // retry

    const result = await getSuggestions(mockPayload);
    expect(mockGenerateContent).toHaveBeenCalledTimes(2);
    expect(result.weakTags).toHaveLength(3);
  });

  it('falls back to rule-based when both Gemini calls fail', async () => {
    mockGenerateContent
      .mockResolvedValueOnce({ response: { text: () => 'bad json' } })
      .mockResolvedValueOnce({ response: { text: () => 'still bad' } });

    const result = await getSuggestions(mockPayload);
    expect(result.isFallback).toBe(true);
    expect(result.weakTags.length).toBeGreaterThan(0);
  });

  it('falls back when Gemini throws (e.g. quota error)', async () => {
    mockGenerateContent.mockRejectedValue(new Error('429 quota exceeded'));

    const result = await getSuggestions(mockPayload);
    expect(result.isFallback).toBe(true);
  });
});
