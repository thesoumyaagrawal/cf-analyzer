import { ApiError } from '../../src/utils/ApiError';

describe('ApiError', () => {
  it('stores statusCode, message, and defaults isOperational=true', () => {
    const err = new ApiError(422, 'Unprocessable entity');
    expect(err.statusCode).toBe(422);
    expect(err.message).toBe('Unprocessable entity');
    expect(err.isOperational).toBe(true);
    expect(err).toBeInstanceOf(Error);
  });

  it('static factories produce the right status codes', () => {
    expect(ApiError.badRequest('x').statusCode).toBe(400);
    expect(ApiError.unauthorized().statusCode).toBe(401);
    expect(ApiError.forbidden().statusCode).toBe(403);
    expect(ApiError.notFound('x').statusCode).toBe(404);
    expect(ApiError.tooManyRequests().statusCode).toBe(429);
    expect(ApiError.internal().statusCode).toBe(500);
  });

  it('ApiError.internal sets isOperational=false', () => {
    expect(ApiError.internal().isOperational).toBe(false);
  });

  it('uses default messages when none supplied', () => {
    expect(ApiError.unauthorized().message).toBe('Unauthorized');
    expect(ApiError.forbidden().message).toBe('Forbidden');
    expect(ApiError.internal().message).toBe('Internal server error');
  });
});
