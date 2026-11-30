import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EmptyState } from '@/components/discover/EmptyState';
import { MatchList } from '@/components/matches/MatchList';
import type { MatchDTO } from '@/types';

describe('EmptyState', () => {
  it('renders correctly with empty-state testid', () => {
    render(<EmptyState />);
    expect(screen.getByTestId('empty-state')).toBeInTheDocument();
    expect(screen.getByText("You've seen everyone!")).toBeInTheDocument();
  });

  it('shows refresh button when onRefresh is provided', () => {
    render(<EmptyState onRefresh={() => {}} />);
    expect(screen.getByRole('button', { name: /refresh feed/i })).toBeInTheDocument();
  });

  it('hides refresh button when onRefresh is not provided', () => {
    render(<EmptyState />);
    expect(screen.queryByRole('button', { name: /refresh/i })).not.toBeInTheDocument();
  });
});

describe('MatchList', () => {
  const mockMatches: MatchDTO[] = [
    {
      id: 'match-001',
      matchedAt: new Date().toISOString(),
      profile: {
        id: 'profile-002',
        name: 'Priya Nair',
        age: 22,
        photo: '/images/profiles/profile-02.svg',
        bio: 'Architecture grad student.',
        city: 'Oakland',
        college: 'UC Berkeley',
        interests: ['Architecture', 'Sketching'],
        createdAt: new Date().toISOString(),
      },
    },
  ];

  it('renders no-matches state when matches array is empty', () => {
    render(<MatchList matches={[]} />);
    expect(screen.getByTestId('no-matches-state')).toBeInTheDocument();
    expect(screen.getByText('No matches yet')).toBeInTheDocument();
  });

  it('renders match card for each match', () => {
    render(<MatchList matches={mockMatches} />);
    expect(screen.getByTestId('match-card')).toBeInTheDocument();
    expect(screen.getByText('Priya Nair')).toBeInTheDocument();
    expect(screen.getByText('22')).toBeInTheDocument();
  });

  it('shows match count in heading', () => {
    render(<MatchList matches={mockMatches} />);
    expect(screen.getByText('(1)')).toBeInTheDocument();
  });
});
