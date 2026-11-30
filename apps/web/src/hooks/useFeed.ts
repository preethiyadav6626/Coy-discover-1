'use client';

import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryClient';
import { profileService } from '@/services/profileService';
import { useUiStore } from '@/store/uiStore';

export function useFeed(limit = 50) {
  const filters = useUiStore((s) => s.feedFilters);
  return useQuery({
    queryKey: queryKeys.feedWithFilters(filters),
    queryFn: () => profileService.getFeed(1, limit, filters),
  });
}

export function useFilterOptions() {
  return useQuery({
    queryKey: queryKeys.filterOptions,
    queryFn: () => profileService.getFilterOptions(),
  });
}
