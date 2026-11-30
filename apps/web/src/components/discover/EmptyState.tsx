'use client';

import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  onRefresh?: () => void;
}

export function EmptyState({ onRefresh }: EmptyStateProps) {
  return (
    <motion.div
      data-testid="empty-state"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center gap-6 py-16 text-center"
    >
      <div className="relative">
        <div className="flex h-28 w-28 items-center justify-center rounded-full bg-accent">
          <Sparkles className="h-14 w-14 text-primary" aria-hidden="true" />
        </div>
        <div className="absolute -right-1 -top-1 h-6 w-6 animate-bounce rounded-full bg-primary" />
      </div>

      <div className="max-w-xs space-y-2">
        <h2 className="text-2xl font-bold text-foreground">You've seen everyone!</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          You've gone through all available profiles. Check your Matches tab, or come back later
          when new people join.
        </p>
      </div>

      {onRefresh ? (
        <Button onClick={onRefresh} variant="outline" className="mt-2">
          Refresh feed
        </Button>
      ) : null}
    </motion.div>
  );
}
