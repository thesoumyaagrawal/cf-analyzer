import 'dotenv/config';

import app from './app';
import { config } from './config/env';
import { logger } from './config/logger';

app.listen(config.PORT, () => {
  logger.info(`[server] Listening on http://localhost:${config.PORT}`, {
    env: config.NODE_ENV,
  });
});
