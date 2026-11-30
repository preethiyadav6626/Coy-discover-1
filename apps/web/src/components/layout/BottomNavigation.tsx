'use client';

import { Flame, HeartHandshake, Home, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { useMatches } from '@/hooks/useMatches';
import { cn } from '@/lib/utils';
import { useUiStore } from '@/store/uiStore';
import type { NavTab } from '@/types';

const NAV_ITEMS: Array<{
  tab: NavTab;
  label: string;
  href: string;
  icon: typeof Home;
}> = [
  { tab: 'home', label: 'Home', href: '/home', icon: Home },
  { tab: 'discover', label: 'Discover', href: '/discover', icon: Flame },
  { tab: 'matches', label: 'Matches', href: '/matches', icon: HeartHandshake },
  { tab: 'profile', label: 'Profile', href: '/profile', icon: User },
];

export function BottomNavigation() {
  const pathname = usePathname();
  const setActiveTab = useUiStore((s) => s.setActiveTab);
  const { data: matchesData } = useMatches();
  const unreadCount = (matchesData?.matches ?? []).reduce(
    (sum, match) => sum + (match.unreadCount ?? 0),
    0,
  );

  useEffect(() => {
    if (pathname.startsWith('/home')) {
      setActiveTab('home');
    } else if (pathname.startsWith('/matches')) {
      setActiveTab('matches');
    } else if (pathname.startsWith('/profile')) {
      setActiveTab('profile');
    } else {
      setActiveTab('discover');
    }
  }, [pathname, setActiveTab]);

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-border/80 bg-card/95 backdrop-blur-md"
    >
      <div className="mx-auto grid h-16 max-w-md grid-cols-4 items-center px-2">
        {NAV_ITEMS.map(({ tab, label, href, icon: Icon }) => {
          const isActive =
            tab === 'discover'
              ? pathname === '/' || pathname.startsWith('/discover')
              : pathname.startsWith(href);

          return (
            <Link
              key={tab}
              href={href}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => setActiveTab(tab)}
              className={cn(
                'relative flex flex-col items-center justify-center gap-1 rounded-2xl py-1.5 text-xs font-medium transition-colors',
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <div className="relative">
                <Icon
                  className={cn('h-5 w-5 transition-transform', isActive && 'scale-110')}
                  aria-hidden="true"
                />
                {tab === 'matches' && unreadCount > 0 ? (
                  <span
                    data-testid="matches-badge"
                    aria-label={`${unreadCount} unread messages`}
                    className="absolute -right-3 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground"
                  >
                    {unreadCount}
                  </span>
                ) : null}
              </div>
              <span>{label}</span>
              {isActive ? (
                <span
                  className="absolute bottom-0.5 h-1 w-6 rounded-full bg-primary"
                  aria-hidden="true"
                />
              ) : null}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
