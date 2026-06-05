import express from 'express';
import request from 'supertest';

import { errorHandler } from '../../src/middleware/errorHandler';
import { ApiError } from '../../src/utils/ApiError';
import { asyncHandler } from '../../src/utils/asyncHandler';

function buildTestApp() {
  const app = express();
  app.use(express.json());

  app.get('/ok', asyncHandler(async (_req, res) => {
    res.json({ ok: true });
  }));

  app.get('/throw-api', asyncHandler(async () => {
    throw ApiError.badRequest('bad input');
  }));

  app.get('/throw-generic', asyncHandler(async () => {
    throw new Error('boom');
  }));

  app.use(errorHandler);
  return app;
}

describe('asyncHandler', () => {
  const app = buildTestApp();

  it('passes through successful responses', async () => {
    const res = await request(app).get('/ok');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });

  it('forwards ApiError to errorHandler (preserves statusCode)', async () => {
    const res = await request(app).get('/throw-api');
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('bad input');
    expect(res.body.success).toBe(false);
  });

  it('forwards generic Error as 500', async () => {
    const res = await request(app).get('/throw-generic');
    expect(res.status).toBe(500);
    expect(res.body.success).toBe(false);
  });
});
