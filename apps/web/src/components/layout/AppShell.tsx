'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { createQueryClient } from '@/lib/queryClient';
import { BottomNavigation } from './BottomNavigation';
import { Header } from './Header';

export function AppShell({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => createQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <Header />
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 pb-24 pt-4 sm:px-6 sm:pt-6">
          {children}
        </main>
        <BottomNavigation />
      </div>
    </QueryClientProvider>
  );
}
