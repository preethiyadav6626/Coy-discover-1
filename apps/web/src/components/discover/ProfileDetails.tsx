'use client';

import { MapPin, GraduationCap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { PublicProfile } from '@/types';

interface ProfileDetailsProps {
  profile: PublicProfile;
}

export function ProfileDetails({ profile }: ProfileDetailsProps) {
  return (
    <div className="flex flex-col gap-4 p-5">
      <div className="flex items-baseline gap-2.5">
        <h2 className="text-2xl font-bold text-foreground">{profile.name}</h2>
        <span className="text-xl font-semibold text-muted-foreground">{profile.age}</span>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
        {profile.city ? (
          <span className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
            {profile.city}
          </span>
        ) : null}
        {profile.college ? (
          <span className="flex items-center gap-1.5">
            <GraduationCap className="h-4 w-4 text-primary" aria-hidden="true" />
            {profile.college}
          </span>
        ) : null}
      </div>

      <p className="text-sm leading-relaxed text-foreground/85">{profile.bio}</p>

      {profile.interests.length > 0 ? (
        <div className="flex flex-wrap gap-2" aria-label="Interests">
          {profile.interests.map((interest) => (
            <Badge key={interest} variant="default">
              {interest}
            </Badge>
          ))}
        </div>
      ) : null}
    </div>
  );
}
