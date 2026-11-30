import type {
  FeedFilterOptions,
  FeedFilters,
  FeedResponseData,
  PublicProfile,
  ReportReason,
  SwipeAction,
  SwipeResponseData,
  UpdateProfileInput,
} from '@/types';
import { apiFetch } from './api';

function buildFeedQuery(page: number, limit: number, filters: FeedFilters): string {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (filters.minAge !== undefined) params.set('minAge', String(filters.minAge));
  if (filters.maxAge !== undefined) params.set('maxAge', String(filters.maxAge));
  if (filters.city) params.set('city', filters.city);
  if (filters.interests && filters.interests.length > 0) {
    params.set('interests', filters.interests.join(','));
  }
  return params.toString();
}

export const profileService = {
  getFeed(page = 1, limit = 50, filters: FeedFilters = {}): Promise<FeedResponseData> {
    return apiFetch<FeedResponseData>(`/feed?${buildFeedQuery(page, limit, filters)}`);
  },

  getFilterOptions(): Promise<FeedFilterOptions> {
    return apiFetch<FeedFilterOptions>('/feed/filter-options');
  },

  getProfileById(id: string): Promise<PublicProfile> {
    return apiFetch<PublicProfile>(`/profiles/${encodeURIComponent(id)}`);
  },

  submitSwipe(targetProfileId: string, action: SwipeAction): Promise<SwipeResponseData> {
    return apiFetch<SwipeResponseData>('/swipe', {
      method: 'POST',
      body: JSON.stringify({ targetProfileId, action }),
    });
  },

  blockProfile(id: string): Promise<{ blocked: true }> {
    return apiFetch<{ blocked: true }>(`/profiles/${encodeURIComponent(id)}/block`, {
      method: 'POST',
    });
  },

  reportProfile(
    id: string,
    reason: ReportReason,
    details?: string,
  ): Promise<{ reported: true; blocked: true }> {
    return apiFetch<{ reported: true; blocked: true }>(
      `/profiles/${encodeURIComponent(id)}/report`,
      { method: 'POST', body: JSON.stringify({ reason, details }) },
    );
  },

  getMyProfile(): Promise<PublicProfile> {
    return apiFetch<PublicProfile>('/me');
  },

  updateMyProfile(input: UpdateProfileInput): Promise<PublicProfile> {
    return apiFetch<PublicProfile>('/me', { method: 'PATCH', body: JSON.stringify(input) });
  },
};
