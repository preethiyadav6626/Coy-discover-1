'use client';

import { useQueryClient } from '@tanstack/react-query';
import { AlertCircle, Loader2, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/discover/EmptyState';
import { countActiveFilters, FilterSheet } from '@/components/discover/FilterSheet';
import { MatchModal } from '@/components/discover/MatchModal';
import { SwipeDeck } from '@/components/discover/SwipeDeck';
import { useFeed } from '@/hooks/useFeed';
import { queryKeys } from '@/lib/queryClient';
import { useUiStore } from '@/store/uiStore';

export default function DiscoverPage() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError, refetch } = useFeed(50);
  const filters = useUiStore((s) => s.feedFilters);
  const resetFeedFilters = useUiStore((s) => s.resetFeedFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const profiles = data?.profiles ?? [];
  const activeFilters = countActiveFilters(filters);

  if (isLoading) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 py-20" role="status">
        <Loader2 className="h-10 w-10 animate-spin text-primary" aria-label="Loading profiles…" />
        <p className="text-sm text-muted-foreground">Finding people near you…</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div
        className="flex flex-1 flex-col items-center justify-center gap-5 py-20 text-center"
        role="alert"
      >
        <AlertCircle className="h-12 w-12 text-destructive" aria-hidden="true" />
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-foreground">Something went wrong</h2>
          <p className="text-sm text-muted-foreground">
            Could not load profiles. Is the API running?
          </p>
        </div>
        <Button onClick={() => void refetch()} variant="outline">
          Try again
        </Button>
      </div>
    );
  }

  const filterButton = (
    <Button
      variant="outline"
      size="sm"
      onClick={() => setFiltersOpen(true)}
      data-testid="open-filters"
      aria-label={activeFilters > 0 ? `Filters (${activeFilters} active)` : 'Filters'}
    >
      <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
      Filters
      {activeFilters > 0 ? (
        <span className="ml-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-foreground">
          {activeFilters}
        </span>
      ) : null}
    </Button>
  );

  if (profiles.length === 0) {
    return (
      <>
        <div className="mb-2 flex justify-end">{filterButton}</div>
        {activeFilters > 0 ? (
          <div
            data-testid="no-filter-results"
            className="flex flex-col items-center justify-center gap-4 py-16 text-center"
          >
            <h2 className="text-xl font-bold text-foreground">No one matches your filters</h2>
            <p className="max-w-xs text-sm text-muted-foreground">
              Try a wider age range or remove a filter to see more people.
            </p>
            <Button variant="outline" onClick={resetFeedFilters}>
              Clear filters
            </Button>
          </div>
        ) : (
          <EmptyState
            onRefresh={() => {
              void queryClient.invalidateQueries({ queryKey: queryKeys.feed });
            }}
          />
        )}
        <FilterSheet open={filtersOpen} onClose={() => setFiltersOpen(false)} />
        <MatchModal />
      </>
    );
  }

  return (
    <>
      {/* Count indicator */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-foreground">Discover</h1>
          <span className="text-sm font-medium text-muted-foreground">
            {data?.totalRemaining ?? profiles.length} profiles remaining
          </span>
        </div>
        {filterButton}
      </div>

      <SwipeDeck profiles={profiles} />
      <FilterSheet open={filtersOpen} onClose={() => setFiltersOpen(false)} />
      <MatchModal />
    </>
  );
}
