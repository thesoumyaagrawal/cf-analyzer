import type { Request, Response } from 'express';

import { asyncHandler } from '../../utils/asyncHandler';
import { getAnalysis } from '../codeforces/cf.service';
import { getSuggestions } from './ai.service';

export const suggestionsController = asyncHandler<Request>(async (req, res: Response) => {
  const { handle } = req.body as { handle: string };
  const analysis = await getAnalysis(handle);
  const suggestions = await getSuggestions(analysis);
  res.json({ success: true, data: suggestions });
});
