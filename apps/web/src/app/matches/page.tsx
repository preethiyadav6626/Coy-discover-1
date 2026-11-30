'use client';

import { AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MatchList } from '@/components/matches/MatchList';
import { useMatches } from '@/hooks/useMatches';

export default function MatchesPage() {
  const { data, isLoading, isError, refetch } = useMatches();

  if (isLoading) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 py-20" role="status">
        <Loader2 className="h-10 w-10 animate-spin text-primary" aria-label="Loading matches…" />
        <p className="text-sm text-muted-foreground">Loading your matches…</p>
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
          <h2 className="text-lg font-semibold text-foreground">Could not load matches</h2>
          <p className="text-sm text-muted-foreground">
            Please check your connection and try again.
          </p>
        </div>
        <Button onClick={() => void refetch()} variant="outline">
          Retry
        </Button>
      </div>
    );
  }

  return <MatchList matches={data?.matches ?? []} />;
}
