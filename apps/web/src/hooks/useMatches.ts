'use client';

import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryClient';
import { matchService } from '@/services/matchService';

export function useMatches() {
  return useQuery({
    queryKey: queryKeys.matches,
    queryFn: () => matchService.getMatches(),
  });
}
