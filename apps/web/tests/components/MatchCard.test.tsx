import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MatchCard } from '@/components/matches/MatchCard';
import type { MatchDTO } from '@/types';

const baseMatch: MatchDTO = {
  id: 'match-1',
  matchedAt: '2026-11-30T10:00:00.000Z',
  profile: {
    id: 'profile-002',
    name: 'Priya Nair',
    age: 22,
    photo: '/images/profiles/profile-02.svg',
    bio: 'Architecture grad student',
    city: 'Oakland',
    college: 'UC Berkeley',
    interests: ['Sketching'],
    createdAt: '2026-11-01T00:00:00.000Z',
  },
};

describe('MatchCard', () => {
  it('links to the chat and invites you to say hello when there are no messages', () => {
    render(<MatchCard match={baseMatch} />);
    expect(screen.getByRole('link')).toHaveAttribute('href', '/matches/match-1');
    expect(screen.getByTestId('match-preview')).toHaveTextContent('Say hello');
    expect(screen.queryByTestId('unread-badge')).not.toBeInTheDocument();
  });

  it('shows the last message and the unread count', () => {
    render(
      <MatchCard
        match={{
          ...baseMatch,
          unreadCount: 3,
          lastMessage: {
            body: 'See you soon',
            createdAt: '2026-11-30T11:00:00.000Z',
            fromMe: false,
          },
        }}
      />,
    );
    expect(screen.getByTestId('match-preview')).toHaveTextContent('See you soon');
    expect(screen.getByTestId('unread-badge')).toHaveTextContent('3');
  });

  it('prefixes your own last message with "You:"', () => {
    render(
      <MatchCard
        match={{
          ...baseMatch,
          unreadCount: 0,
          lastMessage: { body: 'Hello!', createdAt: '2026-11-30T11:00:00.000Z', fromMe: true },
        }}
      />,
    );
    expect(screen.getByTestId('match-preview')).toHaveTextContent('You: Hello!');
  });
});
