import type { AnalysisPayload, ApiSuccess } from '@/types';

import api from './index';

export const cfApi = {
  getAnalysis: (handle: string) =>
    api.get<ApiSuccess<AnalysisPayload>>(`/cf/${handle}`),
};
