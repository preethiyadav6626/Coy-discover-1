import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProfileCard } from '@/components/discover/ProfileCard';
import type { PublicProfile } from '@/types';

const mockProfile: PublicProfile = {
  id: 'profile-001',
  name: 'Maya Lin',
  age: 23,
  photo: '/images/profiles/profile-01.svg',
  bio: 'Ceramics nerd, vinyl collector.',
  city: 'San Francisco',
  college: 'Stanford University',
  interests: ['Ceramics', 'Vinyl', 'Ramen', 'Indie Film'],
  createdAt: new Date().toISOString(),
};

describe('ProfileCard', () => {
  it('renders profile name, age, city, college and bio', () => {
    const onLike = vi.fn();
    const onPass = vi.fn();

    render(
      <ProfileCard
        profile={mockProfile}
        onLike={onLike}
        onPass={onPass}
        isTop={true}
        stackIndex={0}
      />,
    );

    expect(screen.getByText('Maya Lin')).toBeInTheDocument();
    expect(screen.getByText('23')).toBeInTheDocument();
    expect(screen.getByText('San Francisco')).toBeInTheDocument();
    expect(screen.getByText('Stanford University')).toBeInTheDocument();
    expect(screen.getByText(/Ceramics nerd/)).toBeInTheDocument();
  });

  it('renders all interests as badges', () => {
    const onLike = vi.fn();
    const onPass = vi.fn();

    render(
      <ProfileCard
        profile={mockProfile}
        onLike={onLike}
        onPass={onPass}
        isTop={true}
        stackIndex={0}
      />,
    );

    expect(screen.getByText('Ceramics')).toBeInTheDocument();
    expect(screen.getByText('Vinyl')).toBeInTheDocument();
    expect(screen.getByText('Ramen')).toBeInTheDocument();
  });

  it('renders profile image with correct alt text', () => {
    render(
      <ProfileCard
        profile={mockProfile}
        onLike={vi.fn()}
        onPass={vi.fn()}
        isTop={true}
        stackIndex={0}
      />,
    );

    const img = screen.getByAltText('Maya Lin, 23');
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', '/images/profiles/profile-01.svg');
  });

  it('profile card has data-testid attribute', () => {
    render(
      <ProfileCard
        profile={mockProfile}
        onLike={vi.fn()}
        onPass={vi.fn()}
        isTop={true}
        stackIndex={0}
      />,
    );
    expect(screen.getByTestId('profile-card')).toBeInTheDocument();
  });
});
