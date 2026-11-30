export type {
  ApiErrorDetail,
  ApiErrorResponse,
  ApiSuccessResponse,
  ConversationResponseData,
  FeedFilterOptions,
  FeedFilters,
  FeedResponseData,
  HealthResponseData,
  LastMessageDTO,
  MatchDTO,
  MatchesResponseData,
  MessageDTO,
  PaginationMeta,
  PublicProfile,
  ReportReason,
  SwipeAction,
  SwipeResponseData,
  UpdateProfileInput,
} from '@coy/shared';

export type NavTab = 'home' | 'discover' | 'matches' | 'profile';

export type SwipeIndicatorState = 'LIKE' | 'PASS' | null;
