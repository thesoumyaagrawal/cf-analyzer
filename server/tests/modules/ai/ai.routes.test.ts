import request from 'supertest';

jest.mock('../../../src/modules/ai/ai.service');
jest.mock('../../../src/modules/codeforces/cf.service');

import app from '../../../src/app';
import * as aiService from '../../../src/modules/ai/ai.service';
import * as cfService from '../../../src/modules/codeforces/cf.service';
import { signAccessToken } from '../../../src/utils/tokens';

const token = signAccessToken({ sub: 'user-123', email: 'alice@example.com' });

const mockAnalysis = {
  profile: { handle: 'alice', rating: 1500, maxRating: 1650, rank: 'specialist', maxRank: 'expert', avatar: '', titlePhoto: '' },
  stats: { totalSolved: 100, totalSubmissions: 150, acRate: 0.67 },
  tags: [], ratingBuckets: [], verdicts: [], ratingHistory: [],
};

const mockSuggestions = {
  weakTags: [{ tag: 'dp', reason: 'low AC' }],
  strongTags: ['math'],
  recommendedProblemRating: { min: 1400, max: 1800 },
  twoWeekPlan: [{ day: 1, focus: 'dp', task: 'Solve dp' }],
  overallAdvice: 'Keep practicing.',
};

beforeEach(() => jest.clearAllMocks());

describe('POST /api/ai/suggestions', () => {
  it('returns 401 without auth', async () => {
    const res = await request(app).post('/api/ai/suggestions').send({ handle: 'alice' });
    expect(res.status).toBe(401);
  });

  it('returns 400 on invalid handle format', async () => {
    const res = await request(app)
      .post('/api/ai/suggestions')
      .set('Authorization', `Bearer ${token}`)
      .send({ handle: 'a' }); // too short
    expect(res.status).toBe(400);
  });

  it('returns 200 with suggestions on valid request', async () => {
    (cfService.getAnalysis as jest.Mock).mockResolvedValue(mockAnalysis);
    (aiService.getSuggestions as jest.Mock).mockResolvedValue(mockSuggestions);

    const res = await request(app)
      .post('/api/ai/suggestions')
      .set('Authorization', `Bearer ${token}`)
      .send({ handle: 'alice' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.weakTags).toBeDefined();
  });

  it('forwards CF service errors (e.g. handle not found → 404)', async () => {
    const { ApiError } = await import('../../../src/utils/ApiError');
    (cfService.getAnalysis as jest.Mock).mockRejectedValue(
      ApiError.notFound('Codeforces handle not found'),
    );

    const res = await request(app)
      .post('/api/ai/suggestions')
      .set('Authorization', `Bearer ${token}`)
      .send({ handle: 'unknownXYZ' });

    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/not found/i);
  });
});
