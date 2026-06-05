import { useQuery } from '@tanstack/react-query';

import { aiApi } from '@/api/ai';
import { cfApi } from '@/api/cf';
import { CACHE_STALE_MS, QUERY_KEYS } from '@/lib/constants';

export function useAnalysis(handle: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.CF_PROFILE(handle ?? ''),
    queryFn: () => cfApi.getAnalysis(handle!).then((r) => r.data.data),
    enabled: !!handle,
    staleTime: CACHE_STALE_MS,
  });
}

export function useSuggestions(handle: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.AI_SUGGESTIONS(handle ?? ''),
    queryFn: () => aiApi.getSuggestions(handle!).then((r) => r.data.data),
    enabled: !!handle,
    staleTime: CACHE_STALE_MS,
    retry: 1,
  });
}
