'use client';

import { motion } from 'framer-motion';
import { HeartHandshake } from 'lucide-react';
import { MatchCard } from './MatchCard';
import type { MatchDTO } from '@/types';

interface MatchListProps {
  matches: MatchDTO[];
}

export function MatchList({ matches }: MatchListProps) {
  if (matches.length === 0) {
    return (
      <motion.div
        data-testid="no-matches-state"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center gap-5 py-20 text-center"
      >
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-accent">
          <HeartHandshake className="h-12 w-12 text-primary/60" aria-hidden="true" />
        </div>
        <div className="max-w-xs space-y-2">
          <h2 className="text-xl font-bold text-foreground">No matches yet</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            When you and someone both like each other, they'll appear here. Keep discovering!
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <section aria-label={`Your matches (${matches.length})`}>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-foreground">
          Matches{' '}
          <span className="ml-1 text-base font-semibold text-primary">({matches.length})</span>
        </h1>
        <p className="text-xs text-muted-foreground">Mutual likes only · fully private</p>
      </div>
      <ul className="flex flex-col gap-3" role="list">
        {matches.map((match) => (
          <li key={match.id}>
            <MatchCard match={match} />
          </li>
        ))}
      </ul>
    </section>
  );
}
