import axios from 'axios';
import type { AxiosInstance } from 'axios';

import { config } from '../../config/env';
import { logger } from '../../config/logger';
import type { CFRatingChange, CFSubmission, CFUser } from '../../types';
import { ApiError } from '../../utils/ApiError';

interface CFApiResponse<T> {
  status: 'OK' | 'FAILED';
  result?: T;
  comment?: string;
}

// Marks a request as already retried so the interceptor doesn't loop
const RETRIED_KEY = '__cfRetried';

function buildClient(): AxiosInstance {
  const client = axios.create({
    baseURL: config.CF_API_BASE,
    timeout: 15_000,
  });

  // Retry once on 503 with 1 s backoff — respects CF rate limit
  client.interceptors.response.use(undefined, async (err: unknown) => {
    if (
      axios.isAxiosError(err) &&
      err.response?.status === 503 &&
      err.config &&
      !(err.config as unknown as Record<string, unknown>)[RETRIED_KEY]
    ) {
      logger.warn('[cf-client] 503 received — retrying in 1 s');
      (err.config as unknown as Record<string, unknown>)[RETRIED_KEY] = true;
      await new Promise<void>((r) => setTimeout(r, 1_000));
      return client.request(err.config);
    }
    return Promise.reject(err);
  });

  return client;
}

const cfAxios = buildClient();

async function cfGet<T>(path: string, params: Record<string, string | number>): Promise<T> {
  try {
    const res = await cfAxios.get<CFApiResponse<T>>(path, { params });

    if (res.data.status === 'FAILED') {
      const comment = res.data.comment ?? 'Unknown Codeforces API error';
      const isNotFound =
        comment.toLowerCase().includes('not found') ||
        comment.toLowerCase().includes('no such');
      throw isNotFound
        ? ApiError.notFound('Codeforces handle not found')
        : ApiError.badRequest(`Codeforces API error: ${comment}`);
    }

    return res.data.result as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;

    if (axios.isAxiosError(err)) {
      const status = err.response?.status;
      const comment =
        (err.response?.data as CFApiResponse<unknown>)?.comment ?? err.message;

      if (status === 400) throw ApiError.notFound('Codeforces handle not found');
      if (status === 503) throw ApiError.internal('Codeforces API is temporarily unavailable');
      throw ApiError.internal(`Codeforces API unreachable: ${comment}`);
    }

    throw err;
  }
}

export const cfClient = {
  getUserInfo(handle: string): Promise<CFUser> {
    return cfGet<CFUser[]>('/user.info', { handles: handle }).then((users) => users[0]);
  },

  getSubmissions(handle: string): Promise<CFSubmission[]> {
    return cfGet<CFSubmission[]>('/user.status', { handle });
  },

  getRatingHistory(handle: string): Promise<CFRatingChange[]> {
    return cfGet<CFRatingChange[]>('/user.rating', { handle });
  },
};
