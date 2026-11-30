'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { useFilterOptions } from '@/hooks/useFeed';
import { cn } from '@/lib/utils';
import { useUiStore } from '@/store/uiStore';
import type { FeedFilters } from '@/types';

interface FilterSheetProps {
  open: boolean;
  onClose: () => void;
}

export function countActiveFilters(filters: FeedFilters): number {
  let count = 0;
  if (filters.minAge !== undefined || filters.maxAge !== undefined) count += 1;
  if (filters.city) count += 1;
  if (filters.interests && filters.interests.length > 0) count += 1;
  return count;
}

function toOptionalNumber(value: string): number | undefined {
  if (value.trim() === '') return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function FilterSheet({ open, onClose }: FilterSheetProps) {
  const applied = useUiStore((s) => s.feedFilters);
  const setFeedFilters = useUiStore((s) => s.setFeedFilters);
  const resetFeedFilters = useUiStore((s) => s.resetFeedFilters);
  const { data: options } = useFilterOptions();

  const [minAge, setMinAge] = useState('');
  const [maxAge, setMaxAge] = useState('');
  const [city, setCity] = useState('');
  const [interests, setInterests] = useState<string[]>([]);

  // Start from what is currently applied each time the sheet opens
  useEffect(() => {
    if (!open) return;
    setMinAge(applied.minAge !== undefined ? String(applied.minAge) : '');
    setMaxAge(applied.maxAge !== undefined ? String(applied.maxAge) : '');
    setCity(applied.city ?? '');
    setInterests(applied.interests ?? []);
  }, [open, applied]);

  const min = toOptionalNumber(minAge);
  const max = toOptionalNumber(maxAge);
  const rangeInvalid = min !== undefined && max !== undefined && min > max;

  const toggleInterest = (interest: string) => {
    setInterests((current) =>
      current.includes(interest) ? current.filter((i) => i !== interest) : [...current, interest],
    );
  };

  const apply = () => {
    if (rangeInvalid) return;
    setFeedFilters({
      ...(min !== undefined ? { minAge: min } : {}),
      ...(max !== undefined ? { maxAge: max } : {}),
      ...(city ? { city } : {}),
      ...(interests.length > 0 ? { interests } : {}),
    });
    onClose();
  };

  const reset = () => {
    resetFeedFilters();
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      ariaLabel="Filter profiles"
      className="max-h-[85vh] overflow-y-auto"
    >
      <div className="flex flex-col gap-5" data-testid="filter-sheet">
        <div>
          <h2 className="text-xl font-bold text-foreground">Filters</h2>
          <p className="text-sm text-muted-foreground">Choose who you want to see in Discover.</p>
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-foreground">Age</legend>
          <div className="flex items-center gap-3">
            <input
              type="number"
              inputMode="numeric"
              aria-label="Minimum age"
              placeholder={options?.minAge ? String(options.minAge) : 'Min'}
              value={minAge}
              onChange={(e) => setMinAge(e.target.value)}
              min={18}
              max={99}
              className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm"
            />
            <span className="text-muted-foreground">to</span>
            <input
              type="number"
              inputMode="numeric"
              aria-label="Maximum age"
              placeholder={options?.maxAge ? String(options.maxAge) : 'Max'}
              value={maxAge}
              onChange={(e) => setMaxAge(e.target.value)}
              min={18}
              max={99}
              className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm"
            />
          </div>
          {rangeInvalid ? (
            <p role="alert" className="text-xs text-destructive">
              The minimum age cannot be higher than the maximum age.
            </p>
          ) : null}
        </fieldset>

        <div className="space-y-2">
          <label htmlFor="filter-city" className="text-sm font-semibold text-foreground">
            City
          </label>
          <select
            id="filter-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm"
          >
            <option value="">Any city</option>
            {(options?.cities ?? []).map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-foreground">Interests (any of)</legend>
          <div className="flex flex-wrap gap-2">
            {(options?.interests ?? []).map((interest) => {
              const selected = interests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleInterest(interest)}
                  className={cn(
                    'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                    selected
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-foreground hover:bg-muted',
                  )}
                >
                  {interest}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="sticky bottom-0 -mx-6 -mb-6 flex gap-2 rounded-b-3xl bg-card px-6 pb-6 pt-3">
          <Button variant="outline" className="flex-1" onClick={reset}>
            Reset
          </Button>
          <Button
            className="flex-1"
            onClick={apply}
            disabled={rangeInvalid}
            data-testid="apply-filters"
          >
            Apply
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
