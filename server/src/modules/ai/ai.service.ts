import { GoogleGenerativeAI } from '@google/generative-ai';
import { ZodError } from 'zod';

import { config } from '../../config/env';
import { logger } from '../../config/logger';
import type { AnalysisPayload } from '../../types';
import { type AISuggestions, aiSuggestionsSchema } from './ai.schema';

const genAI = new GoogleGenerativeAI(config.GEMINI_API_KEY);
const geminiModel = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

// ─── Prompt builder ────────────────────────────────────────────────────────────

export function buildPrompt(payload: AnalysisPayload): string {
  const { profile, stats, tags, ratingBuckets, ratingHistory } = payload;

  const allTags = tags
    .slice(0, 15)
    .map(
      (t) =>
        `${t.tag}(solved:${t.solved},attempted:${t.attempted},ac:${(t.acRate * 100).toFixed(0)}%${t.isWeak ? ',WEAK' : ''})`,
    )
    .join('; ');

  const bucketSummary = ratingBuckets
    .filter((b) => b.count > 0)
    .map((b) => `${b.bucket}:${b.count}`)
    .join(', ');

  const recentContests = [...ratingHistory]
    .slice(-8)
    .map((r) => {
      const d = r.newRating - r.oldRating;
      return `${r.contestName.slice(0, 30)}(${d >= 0 ? '+' : ''}${d})`;
    })
    .join('; ');

  return `You are an expert competitive programming coach. Analyze this Codeforces profile deeply and return ONLY a strict JSON object with no markdown, no extra keys.

JSON schema:
{
  "weakTags": [{ "tag": string, "reason": string, "studyTip": string, "suggestedRating": number }],
  "strongTags": [string],
  "recommendedProblemRating": { "min": number, "max": number },
  "contestStrategy": string,
  "practiceRoutine": string,
  "twoWeekPlan": [{ "day": number, "focus": string, "task": string, "problemCount": number }],
  "overallAdvice": string
}

Rules:
- weakTags: 3 entries. reason = specific diagnosis (e.g. "attempted 12 times but only 4 AC — misses key pattern"). studyTip = concrete study action (e.g. "Study segment trees on CP-algorithms.org, then solve 5 problems tagged segment-tree rated 1600–1900"). suggestedRating = exact difficulty to practice now (integer 800–3500).
- strongTags: 3 entries — genuinely strong tags with high AC rate and volume.
- recommendedProblemRating: integers 800–3500 based on current rating and weaknesses, max >= min.
- contestStrategy: 3–4 sentences — when to participate (Div 2/3/4), how to approach problems A/B/C in a round, time allocation strategy.
- practiceRoutine: 3–4 sentences — concrete daily/weekly schedule: how many problems per day, when to upsolve, how to balance topics vs contests.
- twoWeekPlan: exactly 7 entries for days 1, 2, 4, 6, 8, 10, 14. task must be very specific (include rating range, tag, technique). problemCount = realistic number of problems to solve that day (1–10).
- overallAdvice: 3–4 sentences — honest assessment of current level, biggest bottleneck, and single most impactful change to make.

Profile data:
Handle: ${profile.handle}
Rating: ${profile.rating} (${profile.rank}) | Peak: ${profile.maxRating} (${profile.maxRank})
Total solved: ${stats.totalSolved} | AC rate: ${(stats.acRate * 100).toFixed(1)}% | Total submissions: ${stats.totalSubmissions}
Tags (top 15): ${allTags || 'none'}
Difficulty spread: ${bucketSummary || 'no rated problems'}
Recent contests (last 8): ${recentContests || 'no contest history'}

Return ONLY the JSON object.`;
}

// ─── Response parser ───────────────────────────────────────────────────────────

export function parseGeminiResponse(raw: string): AISuggestions {
  const cleaned = raw
    .replace(/^```json\s*/im, '')
    .replace(/^```\s*/im, '')
    .replace(/```\s*$/m, '')
    .trim();

  const parsed = JSON.parse(cleaned) as unknown;
  return aiSuggestionsSchema.parse(parsed);
}

// ─── Rule-based fallback ───────────────────────────────────────────────────────

export function generateFallback(payload: AnalysisPayload): AISuggestions {
  const { profile, stats, tags } = payload;

  const weakTags = tags
    .filter((t) => t.isWeak)
    .slice(0, 3)
    .map((t) => ({
      tag: t.tag,
      reason: `${t.solved} solved out of ${t.attempted} attempts (${(t.acRate * 100).toFixed(0)}% AC rate) — below the proficiency threshold`,
      studyTip: `Study ${t.tag} theory, then solve 5 problems tagged "${t.tag}" just above your comfort zone`,
      suggestedRating: Math.min(3500, Math.max(800, (profile.rating || 1200) + 100)),
    }));

  const strongTags = tags
    .filter((t) => !t.isWeak && t.solved >= 10)
    .slice(0, 3)
    .map((t) => t.tag);

  const base = profile.rating || 1200;
  const rMin = Math.max(800, base - 100);
  const rMax = Math.min(3500, base + 300);
  const focuses = weakTags.length > 0 ? weakTags.map((w) => w.tag) : ['implementation', 'math', 'greedy'];

  const twoWeekPlan = [
    { day: 1,  focus: focuses[0] ?? 'implementation', task: `Solve 3 easy "${focuses[0] ?? 'implementation'}" problems at rating ${rMin}–${rMin + 100}`, problemCount: 3 },
    { day: 2,  focus: focuses[0] ?? 'implementation', task: `Upsolve 2 harder "${focuses[0] ?? 'implementation'}" problems at rating ${rMin + 200}`, problemCount: 2 },
    { day: 4,  focus: focuses[1] ?? 'math',   task: `Solve 3 "${focuses[1] ?? 'math'}" problems at rating ${rMin}–${rMin + 200}`, problemCount: 3 },
    { day: 6,  focus: 'contest', task: 'Participate in a Codeforces Div. 2 or Div. 3 round — aim to solve at least 3 problems', problemCount: 3 },
    { day: 8,  focus: focuses[2] ?? 'greedy', task: `Solve 3 "${focuses[2] ?? 'greedy'}" problems at rating ${rMin}–${rMin + 200}`, problemCount: 3 },
    { day: 10, focus: focuses[0] ?? 'implementation', task: `Tackle 2 hard "${focuses[0] ?? 'implementation'}" problems at rating ${rMax - 100}–${rMax}`, problemCount: 2 },
    { day: 14, focus: 'review', task: 'Upsolve all incorrect submissions from this period, write notes on each new technique', problemCount: 2 },
  ];

  const acPct = (stats.acRate * 100).toFixed(0);

  return {
    weakTags: weakTags.length > 0 ? weakTags : [{ tag: 'analysis', reason: 'Insufficient submission history for detailed tag analysis', studyTip: 'Start with Codeforces Div. 3 rounds to build a submission history', suggestedRating: rMin }],
    strongTags,
    recommendedProblemRating: { min: rMin, max: rMax },
    contestStrategy: `Participate in Codeforces Div. 3 or Div. 2 rounds weekly. In each round spend at most 10 minutes on problem A, 20 on B, and the rest on C. If stuck on a problem for 30 minutes, skip and return later. Post-contest, upsolve every problem you couldn't solve during the round.`,
    practiceRoutine: `Solve 3–5 problems per day: 2 in your weak tags and 1–2 slightly above your comfort zone. Dedicate one day per week purely to upsolving. Keep a notebook of new techniques. Aim for one rated contest per week to track progress.`,
    twoWeekPlan,
    overallAdvice: `Your rating is ${profile.rating} (${profile.rank}) with a ${acPct}% overall AC rate across ${stats.totalSolved} solved problems. ${weakTags.length > 0 ? `Your biggest bottleneck is ${weakTags[0].tag} — targeted practice here will yield the fastest gains.` : 'Build a broader tag distribution by trying more problem types.'} Combine daily focused practice with weekly contest participation and consistent upsolving for steady improvement.`,
    isFallback: true,
  } as AISuggestions & { isFallback: boolean };
}

// ─── Orchestrator ──────────────────────────────────────────────────────────────

async function callGemini(prompt: string, temperature: number): Promise<string> {
  const result = await geminiModel.generateContent({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { temperature, maxOutputTokens: 3000 },
  });
  return result.response.text();
}

export async function getSuggestions(
  payload: AnalysisPayload,
): Promise<AISuggestions & { isFallback?: boolean }> {
  const prompt = buildPrompt(payload);

  try {
    const raw = await callGemini(prompt, 0.7);
    try {
      return parseGeminiResponse(raw);
    } catch (parseErr) {
      logger.warn('[ai] Parse failed — retrying at temperature 0.2', {
        err: parseErr instanceof ZodError ? parseErr.flatten() : String(parseErr),
      });
      const rawRetry = await callGemini(prompt, 0.2);
      return parseGeminiResponse(rawRetry);
    }
  } catch (err) {
    const isQuota = /429|quota|resource.?exhausted/i.test(String(err));
    logger.warn('[ai] Gemini unavailable — using rule-based fallback', {
      reason: isQuota ? 'quota exceeded' : String(err),
    });
    return { ...generateFallback(payload), isFallback: true };
  }
}
