'use client';

import { motion } from 'framer-motion';
import { GraduationCap, Heart, MapPin } from 'lucide-react';
import Link from 'next/link';
import { formatMatchDate } from '@/lib/utils';
import type { MatchDTO } from '@/types';

interface MatchCardProps {
  match: MatchDTO;
}

export function MatchCard({ match }: MatchCardProps) {
  const { profile, matchedAt, lastMessage } = match;
  const unread = match.unreadCount ?? 0;

  return (
    <motion.article
      data-testid="match-card"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border bg-card shadow-soft transition-shadow hover:shadow-md"
      aria-label={`Match with ${profile.name}`}
    >
      <Link href={`/matches/${match.id}`} className="flex items-center gap-4 p-4">
        {/* Avatar */}
        <div className="relative shrink-0">
          <div className="h-16 w-16 overflow-hidden rounded-full border-2 border-primary/30">
            <img
              src={profile.photo}
              alt={`${profile.name}'s photo`}
              className="h-full w-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/images/profiles/fallback.svg';
              }}
            />
          </div>
          <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-card bg-primary">
            <Heart className="h-3 w-3 fill-white text-white" aria-hidden="true" />
          </div>
        </div>

        {/* Info */}
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <h3 className="truncate text-base font-semibold text-foreground">{profile.name}</h3>
            <span className="shrink-0 text-sm text-muted-foreground">{profile.age}</span>
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5">
            {profile.city ? (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3 text-primary" aria-hidden="true" />
                {profile.city}
              </span>
            ) : null}
            {profile.college ? (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <GraduationCap className="h-3 w-3 text-primary" aria-hidden="true" />
                {profile.college}
              </span>
            ) : null}
          </div>
          <p
            className={
              unread > 0
                ? 'mt-1 truncate text-xs font-semibold text-foreground'
                : 'mt-1 truncate text-xs text-muted-foreground'
            }
            data-testid="match-preview"
          >
            {lastMessage
              ? `${lastMessage.fromMe ? 'You: ' : ''}${lastMessage.body}`
              : 'Say hello 👋'}
          </p>
        </div>

        {/* Date + unread */}
        <div className="flex shrink-0 flex-col items-end gap-1.5 text-right">
          <p className="text-xs text-muted-foreground">
            {formatMatchDate(lastMessage?.createdAt ?? matchedAt)}
          </p>
          {unread > 0 ? (
            <span
              data-testid="unread-badge"
              aria-label={`${unread} unread messages`}
              className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground"
            >
              {unread}
            </span>
          ) : null}
        </div>
      </Link>
    </motion.article>
  );
}
