'use client';

import { AlertCircle, Loader2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { useMyProfile, useUpdateMyProfile } from '@/hooks/useChat';
import { ApiClientError } from '@/services/api';

const MAX_BIO = 300;

export default function ProfilePage() {
  const { data, isLoading, isError, refetch } = useMyProfile();
  const update = useUpdateMyProfile();

  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [bio, setBio] = useState('');
  const [city, setCity] = useState('');
  const [college, setCollege] = useState('');
  const [interests, setInterests] = useState('');
  const [photo, setPhoto] = useState('');
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!data) return;
    setName(data.name);
    setAge(String(data.age));
    setBio(data.bio);
    setCity(data.city ?? '');
    setCollege(data.college ?? '');
    setInterests(data.interests.join(', '));
    setPhoto(data.photo);
  }, [data]);

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center py-20" role="status">
        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-label="Loading your profile…" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div
        className="flex flex-1 flex-col items-center justify-center gap-4 py-20 text-center"
        role="alert"
      >
        <AlertCircle className="h-10 w-10 text-destructive" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">Could not load your profile.</p>
        <Button variant="outline" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSaved(false);
    setError('');
    update.mutate(
      {
        name,
        age: Number(age),
        bio,
        city: city.trim() === '' ? null : city,
        college: college.trim() === '' ? null : college,
        interests: interests
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        photo,
      },
      {
        onSuccess: () => setSaved(true),
        onError: (err) => {
          const details =
            err instanceof ApiClientError && Array.isArray(err.details)
              ? (err.details as Array<{ path: string; message: string }>)
                  .map((d) => `${d.path}: ${d.message}`)
                  .join('; ')
              : '';
          setError(
            details || (err instanceof Error ? err.message : 'Could not save your profile.'),
          );
        },
      },
    );
  };

  const inputClass = 'h-10 w-full rounded-xl border border-border bg-card px-3 text-sm';

  return (
    <section aria-label="Your profile" data-testid="profile-page">
      <h1 className="mb-1 text-xl font-bold text-foreground">Your profile</h1>
      <p className="mb-5 text-sm text-muted-foreground">
        This is what people see on their Discover cards.
      </p>

      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <img
            src={photo || data.photo}
            alt="Your photo"
            className="h-20 w-20 rounded-full border-2 border-primary/30 object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/images/profiles/fallback.svg';
            }}
          />
          <div className="flex-1">
            <label htmlFor="profile-photo" className="text-sm font-semibold text-foreground">
              Photo link
            </label>
            <input
              id="profile-photo"
              className={inputClass}
              value={photo}
              onChange={(e) => setPhoto(e.target.value)}
              placeholder="https://… or /images/profiles/profile-05.svg"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <label htmlFor="profile-name" className="text-sm font-semibold text-foreground">
              Name
            </label>
            <input
              id="profile-name"
              className={inputClass}
              value={name}
              maxLength={60}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="profile-age" className="text-sm font-semibold text-foreground">
              Age
            </label>
            <input
              id="profile-age"
              type="number"
              min={18}
              max={99}
              className={inputClass}
              value={age}
              onChange={(e) => setAge(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label htmlFor="profile-bio" className="text-sm font-semibold text-foreground">
            Bio{' '}
            <span className="font-normal text-muted-foreground">
              ({bio.length}/{MAX_BIO})
            </span>
          </label>
          <textarea
            id="profile-bio"
            rows={4}
            maxLength={MAX_BIO}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-xl border border-border bg-card p-3 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="profile-city" className="text-sm font-semibold text-foreground">
              City
            </label>
            <input
              id="profile-city"
              className={inputClass}
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="profile-college" className="text-sm font-semibold text-foreground">
              College
            </label>
            <input
              id="profile-college"
              className={inputClass}
              value={college}
              onChange={(e) => setCollege(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label htmlFor="profile-interests" className="text-sm font-semibold text-foreground">
            Interests{' '}
            <span className="font-normal text-muted-foreground">(comma separated, up to 8)</span>
          </label>
          <input
            id="profile-interests"
            className={inputClass}
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
          />
        </div>

        {error ? (
          <p role="alert" className="text-sm text-destructive" data-testid="profile-error">
            {error}
          </p>
        ) : null}
        {saved ? (
          <p role="status" className="text-sm font-medium text-primary" data-testid="profile-saved">
            Profile saved.
          </p>
        ) : null}

        <Button type="submit" size="lg" disabled={update.isPending} data-testid="save-profile">
          {update.isPending ? 'Saving…' : 'Save changes'}
        </Button>
      </form>
    </section>
  );
}
