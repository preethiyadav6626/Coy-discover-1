import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { countActiveFilters, FilterSheet } from '@/components/discover/FilterSheet';
import { useUiStore } from '@/store/uiStore';

vi.mock('@/services/profileService', () => ({
  profileService: {
    getFilterOptions: vi.fn().mockResolvedValue({
      cities: ['Oakland', 'Seattle'],
      interests: ['Baking', 'Chess'],
      minAge: 21,
      maxAge: 30,
    }),
  },
}));

function renderSheet(onClose = vi.fn()) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <FilterSheet open onClose={onClose} />
    </QueryClientProvider>,
  );
  return onClose;
}

describe('countActiveFilters', () => {
  it('counts age, city and interests as one filter each', () => {
    expect(countActiveFilters({})).toBe(0);
    expect(countActiveFilters({ minAge: 20, maxAge: 30 })).toBe(1);
    expect(countActiveFilters({ minAge: 20, city: 'Oakland', interests: ['Chess'] })).toBe(3);
    expect(countActiveFilters({ interests: [] })).toBe(0);
  });
});

describe('FilterSheet', () => {
  beforeEach(() => {
    useUiStore.setState({ feedFilters: {} });
  });

  it('applies the chosen filters to the store and closes', async () => {
    const user = userEvent.setup();
    const onClose = renderSheet();

    await user.type(screen.getByLabelText('Minimum age'), '22');
    await user.type(screen.getByLabelText('Maximum age'), '28');
    await user.click(await screen.findByRole('button', { name: 'Chess' }));
    await user.click(screen.getByTestId('apply-filters'));

    expect(useUiStore.getState().feedFilters).toEqual({
      minAge: 22,
      maxAge: 28,
      interests: ['Chess'],
    });
    expect(onClose).toHaveBeenCalled();
  });

  it('disables Apply when the minimum age is higher than the maximum', async () => {
    const user = userEvent.setup();
    renderSheet();

    await user.type(screen.getByLabelText('Minimum age'), '40');
    await user.type(screen.getByLabelText('Maximum age'), '20');

    expect(screen.getByTestId('apply-filters')).toBeDisabled();
    expect(screen.getByRole('alert')).toHaveTextContent(/minimum age/i);
  });

  it('Reset clears all filters', async () => {
    const user = userEvent.setup();
    useUiStore.setState({ feedFilters: { city: 'Oakland' } });
    const onClose = renderSheet();

    await user.click(screen.getByRole('button', { name: 'Reset' }));

    expect(useUiStore.getState().feedFilters).toEqual({});
    expect(onClose).toHaveBeenCalled();
  });
});
