import type { ConversationResponseData, MatchesResponseData, MessageDTO } from '@/types';
import { apiFetch } from './api';

export const matchService = {
  getMatches(): Promise<MatchesResponseData> {
    return apiFetch<MatchesResponseData>('/matches');
  },

  getConversation(matchId: string): Promise<ConversationResponseData> {
    return apiFetch<ConversationResponseData>(`/matches/${encodeURIComponent(matchId)}/messages`);
  },

  sendMessage(matchId: string, body: string): Promise<MessageDTO> {
    return apiFetch<MessageDTO>(`/matches/${encodeURIComponent(matchId)}/messages`, {
      method: 'POST',
      body: JSON.stringify({ body }),
    });
  },

  markRead(matchId: string): Promise<{ marked: number }> {
    return apiFetch<{ marked: number }>(`/matches/${encodeURIComponent(matchId)}/read`, {
      method: 'POST',
    });
  },

  unmatch(matchId: string): Promise<{ unmatched: true }> {
    return apiFetch<{ unmatched: true }>(`/matches/${encodeURIComponent(matchId)}`, {
      method: 'DELETE',
    });
  },
};
