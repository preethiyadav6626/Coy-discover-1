'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryClient';
import { matchService } from '@/services/matchService';
import { profileService } from '@/services/profileService';
import type { ReportReason, UpdateProfileInput } from '@/types';

const CHAT_POLL_MS = 3000;

export function useConversation(matchId: string) {
  return useQuery({
    queryKey: queryKeys.conversation(matchId),
    queryFn: () => matchService.getConversation(matchId),
    refetchInterval: CHAT_POLL_MS,
    retry: false,
  });
}

export function useSendMessage(matchId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => matchService.sendMessage(matchId, body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversation(matchId) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.matches });
    },
  });
}

export function useMarkRead(matchId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => matchService.markRead(matchId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.matches });
    },
  });
}

export function useUnmatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (matchId: string) => matchService.unmatch(matchId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.matches });
    },
  });
}

export function useBlockProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (profileId: string) => profileService.blockProfile(profileId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.matches });
      void queryClient.invalidateQueries({ queryKey: queryKeys.feed });
      void queryClient.invalidateQueries({ queryKey: queryKeys.filterOptions });
    },
  });
}

export function useReportProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { profileId: string; reason: ReportReason; details?: string }) =>
      profileService.reportProfile(input.profileId, input.reason, input.details),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.matches });
      void queryClient.invalidateQueries({ queryKey: queryKeys.feed });
      void queryClient.invalidateQueries({ queryKey: queryKeys.filterOptions });
    },
  });
}

export function useMyProfile() {
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: () => profileService.getMyProfile(),
  });
}

export function useUpdateMyProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateProfileInput) => profileService.updateMyProfile(input),
    onSuccess: (profile) => {
      queryClient.setQueryData(queryKeys.me, profile);
    },
  });
}
