import { create } from 'zustand';
import type { FeedFilters, MatchDTO, NavTab, SwipeIndicatorState } from '@/types';

interface UiState {
  activeTab: NavTab;
  activeMatchModal: MatchDTO | null;
  swipeFeedback: SwipeIndicatorState;
  expandedProfileId: string | null;
  feedFilters: FeedFilters;
  setFeedFilters: (filters: FeedFilters) => void;
  resetFeedFilters: () => void;
  setActiveTab: (tab: NavTab) => void;
  openMatchModal: (match: MatchDTO) => void;
  closeMatchModal: () => void;
  setSwipeFeedback: (feedback: SwipeIndicatorState) => void;
  setExpandedProfileId: (id: string | null) => void;
}

export const useUiStore = create<UiState>((set) => ({
  activeTab: 'discover',
  activeMatchModal: null,
  swipeFeedback: null,
  expandedProfileId: null,
  feedFilters: {},
  setFeedFilters: (filters) => set({ feedFilters: filters }),
  resetFeedFilters: () => set({ feedFilters: {} }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  openMatchModal: (match) => set({ activeMatchModal: match }),
  closeMatchModal: () => set({ activeMatchModal: null }),
  setSwipeFeedback: (feedback) => set({ swipeFeedback: feedback }),
  setExpandedProfileId: (id) => set({ expandedProfileId: id }),
}));
