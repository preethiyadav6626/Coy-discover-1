'use client';

import { Lock, Sparkles } from 'lucide-react';
import Link from 'next/link';

export function Header() {
  const demoUserName = process.env.NEXT_PUBLIC_DEMO_USER_NAME ?? '';

  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-2xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/discover"
          className="flex items-center gap-2.5 text-foreground transition-opacity hover:opacity-85"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="flex flex-col leading-tight">
            <span className="text-base font-bold tracking-tight">Coy Discover</span>
            <span className="text-[11px] font-medium text-muted-foreground">
              Mutual-only matching
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <span
            className="hidden items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground sm:inline-flex"
            title="Incoming likes stay private until you like each other"
          >
            <Lock className="h-3 w-3 text-primary" aria-hidden="true" />
            Private Likes
          </span>
          <Link
            href="/profile"
            className="flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1.5 pr-3 text-xs font-medium text-foreground shadow-sm transition-colors hover:bg-muted"
            aria-label={`Signed in as ${demoUserName}. Open your profile`}
          >
            <img
              src="/images/profiles/demo-user.svg"
              alt={demoUserName}
              className="h-6 w-6 rounded-full object-cover"
            />
            <span className="max-w-[100px] truncate">{demoUserName}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
