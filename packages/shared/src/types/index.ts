export type SwipeAction = 'LIKE' | 'PASS';

/**
 * Public-facing profile payload.
 * Intentionally omits internal userId and never exposes incoming like metadata.
 */
export interface PublicProfile {
  id: string;
  name: string;
  age: number;
  photo: string;
  bio: string;
  city: string | null;
  college: string | null;
  interests: string[];
  createdAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalRemaining: number;
  hasMore: boolean;
}

export interface FeedResponseData {
  profiles: PublicProfile[];
  pagination: PaginationMeta;
  totalRemaining: number;
}

export interface LastMessageDTO {
  body: string;
  createdAt: string;
  fromMe: boolean;
}

export interface MatchDTO {
  id: string;
  matchedAt: string;
  profile: PublicProfile;
  /** Messages from the other person that you have not opened yet. */
  unreadCount?: number;
  lastMessage?: LastMessageDTO | null;
}

export interface MessageDTO {
  id: string;
  matchId: string;
  body: string;
  createdAt: string;
  fromMe: boolean;
  readAt: string | null;
}

export interface ConversationResponseData {
  match: MatchDTO;
  messages: MessageDTO[];
}

export type ReportReason = 'SPAM' | 'FAKE_PROFILE' | 'INAPPROPRIATE' | 'HARASSMENT' | 'OTHER';

export interface FeedFilters {
  minAge?: number;
  maxAge?: number;
  city?: string;
  interests?: string[];
}

export interface FeedFilterOptions {
  cities: string[];
  interests: string[];
  minAge: number | null;
  maxAge: number | null;
}

export interface UpdateProfileInput {
  name?: string;
  age?: number;
  bio?: string;
  city?: string | null;
  college?: string | null;
  interests?: string[];
  photo?: string;
}

export interface SwipeResponseData {
  success: true;
  action: SwipeAction;
  matched: boolean;
  match?: MatchDTO;
}

export interface MatchesResponseData {
  matches: MatchDTO[];
  total: number;
}

export interface HealthResponseData {
  status: 'ok' | 'degraded';
  database: 'connected' | 'disconnected';
  timestamp: string;
  uptimeSeconds: number;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorDetail {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorDetail;
}
