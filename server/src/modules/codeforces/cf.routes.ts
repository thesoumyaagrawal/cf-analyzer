import { Router } from 'express';

import { cfLookupRateLimiter } from '../../middleware/rateLimiter';
import { validate } from '../../middleware/validate';
import { getAnalysisController, invalidateCacheController } from './cf.controller';
import { cfHandleParamsSchema } from './cf.schema';

const router = Router();

router.get(
  '/:handle',
  cfLookupRateLimiter,
  validate({ params: cfHandleParamsSchema }),
  getAnalysisController,
);

router.delete(
  '/:handle/cache',
  validate({ params: cfHandleParamsSchema }),
  invalidateCacheController,
);

export default router;
