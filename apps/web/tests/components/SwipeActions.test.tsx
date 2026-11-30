import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SwipeActions } from '@/components/discover/SwipeActions';

describe('SwipeActions', () => {
  it('renders like and pass buttons', () => {
    render(<SwipeActions onLike={vi.fn()} onPass={vi.fn()} />);
    expect(screen.getByTestId('like-button')).toBeInTheDocument();
    expect(screen.getByTestId('pass-button')).toBeInTheDocument();
  });

  it('calls onLike when like button is clicked', () => {
    const onLike = vi.fn();
    render(<SwipeActions onLike={onLike} onPass={vi.fn()} />);
    fireEvent.click(screen.getByTestId('like-button'));
    expect(onLike).toHaveBeenCalledOnce();
  });

  it('calls onPass when pass button is clicked', () => {
    const onPass = vi.fn();
    render(<SwipeActions onLike={vi.fn()} onPass={onPass} />);
    fireEvent.click(screen.getByTestId('pass-button'));
    expect(onPass).toHaveBeenCalledOnce();
  });

  it('disables both buttons when disabled=true', () => {
    render(<SwipeActions onLike={vi.fn()} onPass={vi.fn()} disabled />);
    expect(screen.getByTestId('like-button')).toBeDisabled();
    expect(screen.getByTestId('pass-button')).toBeDisabled();
  });

  it('buttons have accessible aria-labels', () => {
    render(<SwipeActions onLike={vi.fn()} onPass={vi.fn()} />);
    expect(screen.getByLabelText('Like this profile')).toBeInTheDocument();
    expect(screen.getByLabelText('Pass on this profile')).toBeInTheDocument();
  });
});
