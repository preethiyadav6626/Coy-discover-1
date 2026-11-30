'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryClient';
import { ApiClientError } from '@/services/api';
import { profileService } from '@/services/profileService';
import { useUiStore } from '@/store/uiStore';
import type { FeedResponseData, SwipeAction, SwipeResponseData } from '@/types';

interface SwipeVariables {
  targetProfileId: string;
  action: SwipeAction;
}

export function useSwipe() {
  const queryClient = useQueryClient();
  const openMatchModal = useUiStore((s) => s.openMatchModal);

  const removeProfileFromFeedCache = (profileId: string) => {
    let shouldRefetchMore = false;

    // Update every cached feed (one per filter combination)
    queryClient.setQueriesData<FeedResponseData>({ queryKey: queryKeys.feed }, (current) => {
      if (!current) return current;
      const filtered = current.profiles.filter((profile) => profile.id !== profileId);
      const removed = filtered.length !== current.profiles.length;
      const nextTotal = removed ? Math.max(0, current.totalRemaining - 1) : current.totalRemaining;
      shouldRefetchMore = filtered.length <= 3 && nextTotal > filtered.length;

      return {
        ...current,
        profiles: filtered,
        totalRemaining: nextTotal,
        pagination: {
          ...current.pagination,
          totalRemaining: nextTotal,
        },
      };
    });

    if (shouldRefetchMore) {
      void queryClient.invalidateQueries({ queryKey: queryKeys.feed });
    }
  };

  return useMutation<SwipeResponseData, Error, SwipeVariables>({
    mutationFn: ({ targetProfileId, action }) =>
      profileService.submitSwipe(targetProfileId, action),
    onSuccess: (data, variables) => {
      removeProfileFromFeedCache(variables.targetProfileId);

      if (data.matched && data.match) {
        openMatchModal(data.match);
        void queryClient.invalidateQueries({ queryKey: queryKeys.matches });
      }
    },
    onError: (error, variables) => {
      if (error instanceof ApiClientError && error.code === 'DUPLICATE_SWIPE') {
        removeProfileFromFeedCache(variables.targetProfileId);
        void queryClient.invalidateQueries({ queryKey: queryKeys.feed });
      }
    },
  });
}
