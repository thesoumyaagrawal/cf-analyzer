import type { Request, Response } from 'express';

import { asyncHandler } from '../../utils/asyncHandler';
import { getAnalysis, invalidateCache } from './cf.service';

export const getAnalysisController = asyncHandler<Request>(async (req, res: Response) => {
  const { handle } = req.params as { handle: string };
  const payload = await getAnalysis(handle);
  res.json({ success: true, data: payload });
});

export const invalidateCacheController = asyncHandler<Request>(async (req, res: Response) => {
  const { handle } = req.params as { handle: string };
  invalidateCache(handle);
  res.json({ success: true, data: { message: `Cache cleared for ${handle}` } });
});
