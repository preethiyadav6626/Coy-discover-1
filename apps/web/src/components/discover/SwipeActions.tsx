'use client';

import { Heart, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SwipeActionsProps {
  onLike: () => void;
  onPass: () => void;
  disabled?: boolean;
  isLoading?: boolean;
}

export function SwipeActions({
  onLike,
  onPass,
  disabled = false,
  isLoading = false,
}: SwipeActionsProps) {
  const isDisabled = disabled || isLoading;

  return (
    <div className="flex items-center justify-center gap-6" role="group" aria-label="Swipe actions">
      <Button
        onClick={onPass}
        disabled={isDisabled}
        variant="outline"
        size="icon"
        className={cn(
          'h-16 w-16 rounded-full border-2 border-rose-200 bg-card text-rose-500 shadow-soft transition-all',
          'hover:border-rose-400 hover:bg-rose-50 hover:text-rose-600 hover:shadow-md',
          'focus-visible:ring-rose-400',
          'disabled:opacity-40',
        )}
        aria-label="Pass on this profile"
        data-testid="pass-button"
      >
        <X className="h-7 w-7" aria-hidden="true" />
      </Button>

      <Button
        onClick={onLike}
        disabled={isDisabled}
        size="icon"
        className={cn(
          'h-20 w-20 rounded-full bg-primary text-primary-foreground shadow-md transition-all',
          'hover:bg-primary/90 hover:shadow-lg hover:scale-105',
          'focus-visible:ring-primary',
          'disabled:opacity-40',
        )}
        aria-label="Like this profile"
        data-testid="like-button"
      >
        <Heart className={cn('h-9 w-9', isLoading && 'animate-pulse')} aria-hidden="true" />
      </Button>
    </div>
  );
}
