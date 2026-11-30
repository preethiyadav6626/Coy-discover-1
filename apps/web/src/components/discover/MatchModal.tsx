'use client';

import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { useUiStore } from '@/store/uiStore';

export function MatchModal() {
  const matchData = useUiStore((s) => s.activeMatchModal);
  const closeMatchModal = useUiStore((s) => s.closeMatchModal);
  const router = useRouter();

  return (
    <Dialog
      open={matchData !== null}
      onClose={closeMatchModal}
      ariaLabel="It's a match!"
      data-testid="match-modal"
    >
      {matchData ? (
        <div className="flex flex-col items-center gap-6 py-4 text-center">
          {/* Animated header */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            className="flex flex-col items-center gap-3"
          >
            <div className="relative flex items-center justify-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-accent">
                <Heart className="h-10 w-10 fill-primary text-primary" aria-hidden="true" />
              </div>
              {/* Sparkle dots */}
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <motion.div
                  key={deg}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: [0, 1, 0], scale: [0, 1, 0] }}
                  transition={{ delay: 0.3 + deg / 1800, duration: 0.8 }}
                  style={{
                    position: 'absolute',
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: 'hsl(var(--primary))',
                    transform: `rotate(${deg}deg) translateY(-48px)`,
                  }}
                  aria-hidden="true"
                />
              ))}
            </div>

            <div>
              <h2 className="text-3xl font-black tracking-tight text-foreground">
                It&apos;s a Match! 🎉
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                You and {matchData.profile.name} liked each other
              </p>
            </div>
          </motion.div>

          {/* Matched profile photo */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 300, damping: 25 }}
            className="relative"
          >
            <div className="h-32 w-32 overflow-hidden rounded-full border-4 border-primary shadow-lg">
              <img
                src={matchData.profile.photo}
                alt={matchData.profile.name}
                className="h-full w-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/images/profiles/fallback.svg';
                }}
              />
            </div>

            <div className="absolute -bottom-2 -right-2 flex h-10 w-10 items-center justify-center rounded-full bg-primary shadow-md">
              <Heart className="h-5 w-5 fill-white text-white" aria-hidden="true" />
            </div>
          </motion.div>

          <div className="text-sm leading-relaxed text-muted-foreground">
            <span className="font-semibold text-foreground">{matchData.profile.name}</span>
            {matchData.profile.age ? `, ${matchData.profile.age}` : ''}
            {matchData.profile.city ? ` · ${matchData.profile.city}` : ''}
          </div>

          <div className="flex w-full flex-col gap-2 pt-2">
            <Button
              onClick={closeMatchModal}
              className="w-full"
              data-testid="continue-discovering-btn"
            >
              Continue Discovering
            </Button>
            <Button
              onClick={() => {
                const id = matchData.id;
                closeMatchModal();
                router.push(`/matches/${id}`);
              }}
              variant="outline"
              className="w-full"
              data-testid="send-message-btn"
            >
              Send a message
            </Button>
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}
