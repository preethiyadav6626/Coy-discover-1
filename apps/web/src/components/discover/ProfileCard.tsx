'use client';

import { motion, useAnimation, useMotionValue, useTransform } from 'framer-motion';
import { MapPin, GraduationCap } from 'lucide-react';
import { type PointerEvent, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { PublicProfile } from '@/types';

const SWIPE_THRESHOLD = 100;

interface ProfileCardProps {
  profile: PublicProfile;
  onLike: () => void;
  onPass: () => void;
  isTop: boolean;
  stackIndex: number;
  disabled?: boolean;
}

export function ProfileCard({
  profile,
  onLike,
  onPass,
  isTop,
  stackIndex,
  disabled = false,
}: ProfileCardProps) {
  const controls = useAnimation();
  const dragStartX = useRef(0);
  const isDragging = useRef(false);
  const [_indicator, setIndicator] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-300, 0, 300], [-25, 0, 25]);
  const likeOpacity = useTransform(x, [0, SWIPE_THRESHOLD], [0, 1]);
  const passOpacity = useTransform(x, [-SWIPE_THRESHOLD, 0], [1, 0]);
  const scale = useTransform(x, [-300, 0, 300], [0.95, 1, 0.95]);

  const stackOffset = stackIndex * 6;
  const stackRotation = stackIndex % 2 === 0 ? stackIndex * -1.5 : stackIndex * 1.5;

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!isDragging.current || !isTop) return;
    const delta = event.clientX - dragStartX.current;
    x.set(delta);
    if (delta > 40) setIndicator('LIKE');
    else if (delta < -40) setIndicator('PASS');
    else setIndicator(null);
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!isTop || disabled) return;
    isDragging.current = true;
    dragStartX.current = event.clientX;
    (event.currentTarget as HTMLDivElement).setPointerCapture(event.pointerId);
  }

  async function handlePointerUp() {
    if (!isDragging.current || !isTop) return;
    isDragging.current = false;
    setIndicator(null);
    const currentX = x.get();

    if (currentX > SWIPE_THRESHOLD) {
      await controls.start({ x: 800, opacity: 0, transition: { duration: 0.35 } });
      onLike();
    } else if (currentX < -SWIPE_THRESHOLD) {
      await controls.start({ x: -800, opacity: 0, transition: { duration: 0.35 } });
      onPass();
    } else {
      await controls.start({ x: 0, transition: { type: 'spring', stiffness: 500, damping: 40 } });
    }
    x.set(0);
  }

  const photoSrc = imageError ? '/images/profiles/fallback.svg' : profile.photo;

  return (
    <motion.div
      data-testid="profile-card"
      style={{
        x: isTop ? x : 0,
        rotate: isTop ? rotate : stackRotation,
        scale: isTop ? scale : 1 - stackIndex * 0.04,
        y: stackOffset,
        zIndex: 10 - stackIndex,
        touchAction: isTop ? 'none' : 'auto',
      }}
      animate={controls}
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      whileInView={{ opacity: 1, scale: isTop ? 1 : 1 - stackIndex * 0.04, y: stackOffset }}
      transition={{ type: 'spring', stiffness: 320, damping: 36, mass: 0.8 }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className={cn(
        'absolute inset-0 cursor-grab select-none overflow-hidden rounded-3xl border border-border/60 bg-card shadow-card',
        isTop ? 'active:cursor-grabbing' : 'pointer-events-none',
      )}
      aria-hidden={!isTop}
    >
      {/* Photo */}
      <div className="relative h-[65%] w-full overflow-hidden bg-secondary">
        <img
          src={photoSrc}
          alt={`${profile.name}, ${profile.age}`}
          className="h-full w-full object-cover"
          onError={() => setImageError(true)}
          draggable={false}
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/15 to-transparent" />

        {/* Like indicator */}
        <motion.div
          style={{ opacity: likeOpacity }}
          className="absolute left-4 top-6 rotate-[-22deg] rounded-xl border-4 border-emerald-500 px-3 py-1"
          aria-hidden="true"
        >
          <span className="text-2xl font-black tracking-wider text-emerald-500">LIKE</span>
        </motion.div>

        {/* Pass indicator */}
        <motion.div
          style={{ opacity: passOpacity }}
          className="absolute right-4 top-6 rotate-[22deg] rounded-xl border-4 border-rose-500 px-3 py-1"
          aria-hidden="true"
        >
          <span className="text-2xl font-black tracking-wider text-rose-500">NOPE</span>
        </motion.div>
      </div>

      {/* Info Panel */}
      <div className="flex flex-col gap-2.5 px-5 py-4">
        <div className="flex items-baseline gap-2">
          <h2 className="text-2xl font-bold leading-tight text-foreground">{profile.name}</h2>
          <span className="text-xl font-semibold text-muted-foreground">{profile.age}</span>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          {profile.city ? (
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
              {profile.city}
            </span>
          ) : null}
          {profile.college ? (
            <span className="flex items-center gap-1.5">
              <GraduationCap className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
              {profile.college}
            </span>
          ) : null}
        </div>

        <p className="line-clamp-2 text-sm leading-relaxed text-foreground/85">{profile.bio}</p>

        {profile.interests.length > 0 ? (
          <div
            className="flex flex-wrap gap-1.5"
            aria-label={`Interests: ${profile.interests.join(', ')}`}
          >
            {profile.interests.slice(0, 5).map((interest) => (
              <Badge key={interest} variant="default">
                {interest}
              </Badge>
            ))}
            {profile.interests.length > 5 ? (
              <Badge variant="outline">+{profile.interests.length - 5}</Badge>
            ) : null}
          </div>
        ) : null}
      </div>
    </motion.div>
  );
}
