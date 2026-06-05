import type { NextFunction, Request, Response } from 'express';

type Handler<TReq extends Request = Request> = (
  req: TReq,
  res: Response,
  next: NextFunction,
) => Promise<unknown>;

/**
 * Wraps an async route handler so unhandled promise rejections are forwarded
 * to Express's next(err) — eliminating try/catch in every controller.
 */
export function asyncHandler<TReq extends Request = Request>(fn: Handler<TReq>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req as TReq, res, next)).catch(next);
  };
}
