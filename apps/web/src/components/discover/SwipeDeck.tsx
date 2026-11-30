'use client';

import { AnimatePresence } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SafetyDialog } from '@/components/safety/SafetyDialog';
import { ProfileCard } from './ProfileCard';
import { SwipeActions } from './SwipeActions';
import type { PublicProfile } from '@/types';
import { useSwipe } from '@/hooks/useSwipe';
import { useUiStore } from '@/store/uiStore';

interface SwipeDeckProps {
  profiles: PublicProfile[];
  isLoading?: boolean;
}

export function SwipeDeck({ profiles, isLoading = false }: SwipeDeckProps) {
  const { mutate: submitSwipe, isPending } = useSwipe();
  const setSwipeFeedback = useUiStore((s) => s.setSwipeFeedback);
  const isSwiping = useRef(false);
  const [safetyOpen, setSafetyOpen] = useState(false);

  const handleLike = useCallback(
    (profileId: string) => {
      if (isSwiping.current || isPending) return;
      isSwiping.current = true;
      setSwipeFeedback('LIKE');
      submitSwipe(
        { targetProfileId: profileId, action: 'LIKE' },
        {
          onSettled: () => {
            isSwiping.current = false;
            setSwipeFeedback(null);
          },
        },
      );
    },
    [isPending, submitSwipe, setSwipeFeedback],
  );

  const handlePass = useCallback(
    (profileId: string) => {
      if (isSwiping.current || isPending) return;
      isSwiping.current = true;
      setSwipeFeedback('PASS');
      submitSwipe(
        { targetProfileId: profileId, action: 'PASS' },
        {
          onSettled: () => {
            isSwiping.current = false;
            setSwipeFeedback(null);
          },
        },
      );
    },
    [isPending, submitSwipe, setSwipeFeedback],
  );

  const topProfile = profiles[0];

  // Keyboard navigation
  useEffect(() => {
    if (!topProfile) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.target !== document.body && event.target !== null) {
        const target = event.target as HTMLElement;
        if (target.tagName === 'BUTTON' || target.tagName === 'INPUT') return;
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleLike(topProfile.id);
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePass(topProfile.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [topProfile, handleLike, handlePass]);

  const visibleProfiles = profiles.slice(0, 3);

  return (
    <div className="flex flex-col items-center gap-8">
      {/* Card stack */}
      <div
        className="relative mx-auto w-full"
        style={{ height: 'clamp(440px, 70vh, 580px)', maxWidth: '400px' }}
        aria-label="Profile discovery deck"
        aria-live="polite"
      >
        <AnimatePresence mode="popLayout">
          {[...visibleProfiles].reverse().map((profile, reverseIndex) => {
            const stackIndex = visibleProfiles.length - 1 - reverseIndex;
            const isTop = stackIndex === 0;

            return (
              <ProfileCard
                key={profile.id}
                profile={profile}
                isTop={isTop}
                stackIndex={stackIndex}
                disabled={isPending || isLoading}
                onLike={() => handleLike(profile.id)}
                onPass={() => handlePass(profile.id)}
              />
            );
          })}
        </AnimatePresence>
      </div>

      {/* Action Buttons */}
      {topProfile ? (
        <SwipeActions
          onLike={() => handleLike(topProfile.id)}
          onPass={() => handlePass(topProfile.id)}
          disabled={isPending || isLoading}
          isLoading={isPending}
        />
      ) : null}

      {topProfile ? (
        <>
          <button
            type="button"
            onClick={() => setSafetyOpen(true)}
            className="text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
            data-testid="report-block-btn"
          >
            Report or block {topProfile.name}
          </button>
          <SafetyDialog
            open={safetyOpen}
            onClose={() => setSafetyOpen(false)}
            profile={topProfile}
          />
        </>
      ) : null}

      {/* Keyboard hint on desktop */}
      <p className="hidden text-xs text-muted-foreground sm:block">
        Use{' '}
        <kbd className="rounded border border-border px-1.5 py-0.5 font-mono text-[11px]">←</kbd> to
        pass and{' '}
        <kbd className="rounded border border-border px-1.5 py-0.5 font-mono text-[11px]">→</kbd> to
        like
      </p>
    </div>
  );
}
