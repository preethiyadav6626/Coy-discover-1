import { QueryClient } from '@tanstack/react-query';
import type { FeedFilters } from '@/types';

export const queryKeys = {
  /** Prefix shared by every feed query, whatever its filters. */
  feed: ['feed'] as const,
  feedWithFilters: (filters: FeedFilters) => ['feed', filters] as const,
  filterOptions: ['filter-options'] as const,
  matches: ['matches'] as const,
  conversation: (matchId: string) => ['conversation', matchId] as const,
  me: ['me'] as const,
  profile: (id: string) => ['profile', id] as const,
};

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}
