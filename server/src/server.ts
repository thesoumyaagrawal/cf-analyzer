import 'dotenv/config';

import app from './app';
import { config } from './config/env';
import { logger } from './config/logger';

app.listen(config.PORT, '0.0.0.0', () => {
  logger.info(`[server] Listening on port ${config.PORT}`, {
    env: config.NODE_ENV,
  });
});