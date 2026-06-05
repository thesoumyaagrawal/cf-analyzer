import { Router } from 'express';

import { validate } from '../../middleware/validate';
import { suggestionsController } from './ai.controller';
import { aiRequestSchema } from './ai.schema';

const router = Router();

router.post('/suggestions', validate({ body: aiRequestSchema }), suggestionsController);

export default router;
