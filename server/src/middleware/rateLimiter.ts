import rateLimit from 'express-rate-limit';

const jsonTooManyRequests = (message: string) => ({
  success: false,
  message,
  statusCode: 429,
});

export const cfLookupRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  message: jsonTooManyRequests('Too many profile lookups, please slow down'),
  standardHeaders: true,
  legacyHeaders: false,
});
