import type { AISuggestions, ApiSuccess } from '@/types';

import api from './index';

export const aiApi = {
  getSuggestions: (handle: string) =>
    api.post<ApiSuccess<AISuggestions>>('/ai/suggestions', { handle }),
};
