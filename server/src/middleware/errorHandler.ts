import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

import { logger } from '../config/logger';
import { ApiError } from '../utils/ApiError';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  // Express requires 4-arg signature to treat this as error middleware
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  if (err instanceof ApiError) {
    if (!err.isOperational) {
      logger.error('[error] Non-operational error', { message: err.message, stack: err.stack });
    }
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      statusCode: err.statusCode,
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: 'Validation error',
      statusCode: 400,
      errors: err.flatten().fieldErrors,
    });
    return;
  }

  const message = err instanceof Error ? err.message : 'Internal server error';
  logger.error('[error] Unhandled error', { message, stack: err instanceof Error ? err.stack : undefined });

  res.status(500).json({
    success: false,
    message: 'Internal server error',
    statusCode: 500,
  });
}
