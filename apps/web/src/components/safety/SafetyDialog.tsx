'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { useBlockProfile, useReportProfile, useUnmatch } from '@/hooks/useChat';
import type { PublicProfile, ReportReason } from '@/types';

const REASONS: Array<{ value: ReportReason; label: string }> = [
  { value: 'SPAM', label: 'Spam or scam' },
  { value: 'FAKE_PROFILE', label: 'Fake profile' },
  { value: 'INAPPROPRIATE', label: 'Inappropriate content' },
  { value: 'HARASSMENT', label: 'Harassment' },
  { value: 'OTHER', label: 'Something else' },
];

type Step = 'menu' | 'report' | 'done';

interface SafetyDialogProps {
  open: boolean;
  onClose: () => void;
  profile: PublicProfile;
  /** Set when opened from a chat, which adds the Unmatch option. */
  matchId?: string;
  /** Called after the person is removed (unmatch, block or report). */
  onRemoved?: () => void;
}

export function SafetyDialog({ open, onClose, profile, matchId, onRemoved }: SafetyDialogProps) {
  const [step, setStep] = useState<Step>('menu');
  const [reason, setReason] = useState<ReportReason>('SPAM');
  const [details, setDetails] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const unmatch = useUnmatch();
  const block = useBlockProfile();
  const report = useReportProfile();
  const busy = unmatch.isPending || block.isPending || report.isPending;

  const close = () => {
    const wasDone = step === 'done';
    setStep('menu');
    setError('');
    setDetails('');
    onClose();
    if (wasDone) onRemoved?.();
  };

  const finish = (text: string) => {
    setMessage(text);
    setStep('done');
  };

  const fail = () => setError('Something went wrong. Please try again.');

  return (
    <Dialog open={open} onClose={close} ariaLabel={`Options for ${profile.name}`}>
      <div className="flex flex-col gap-4" data-testid="safety-dialog">
        {step === 'menu' ? (
          <>
            <div>
              <h2 className="text-xl font-bold text-foreground">{profile.name}</h2>
              <p className="text-sm text-muted-foreground">
                They are never told what you choose here.
              </p>
            </div>
            {matchId ? (
              <Button
                variant="outline"
                disabled={busy}
                data-testid="unmatch-btn"
                onClick={() =>
                  unmatch.mutate(matchId, {
                    onSuccess: () => finish(`You unmatched with ${profile.name}.`),
                    onError: fail,
                  })
                }
              >
                Unmatch (removes the chat)
              </Button>
            ) : null}
            <Button
              variant="outline"
              disabled={busy}
              data-testid="block-btn"
              onClick={() =>
                block.mutate(profile.id, {
                  onSuccess: () => finish(`${profile.name} is blocked and will not appear again.`),
                  onError: fail,
                })
              }
            >
              Block
            </Button>
            <Button variant="destructive" disabled={busy} onClick={() => setStep('report')}>
              Report…
            </Button>
            <Button variant="ghost" onClick={close}>
              Cancel
            </Button>
          </>
        ) : null}

        {step === 'report' ? (
          <>
            <div>
              <h2 className="text-xl font-bold text-foreground">Report {profile.name}</h2>
              <p className="text-sm text-muted-foreground">
                Reporting also blocks them. Why are you reporting?
              </p>
            </div>
            <fieldset className="space-y-2">
              <legend className="sr-only">Reason</legend>
              {REASONS.map((item) => (
                <label key={item.value} className="flex items-center gap-2 text-sm text-foreground">
                  <input
                    type="radio"
                    name="report-reason"
                    value={item.value}
                    checked={reason === item.value}
                    onChange={() => setReason(item.value)}
                  />
                  {item.label}
                </label>
              ))}
            </fieldset>
            <textarea
              aria-label="Extra details (optional)"
              placeholder="Extra details (optional)"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              maxLength={500}
              rows={3}
              className="w-full rounded-xl border border-border bg-card p-3 text-sm"
            />
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setStep('menu')}>
                Back
              </Button>
              <Button
                variant="destructive"
                className="flex-1"
                disabled={busy}
                data-testid="submit-report"
                onClick={() =>
                  report.mutate(
                    { profileId: profile.id, reason, details: details.trim() || undefined },
                    {
                      onSuccess: () => finish(`Thanks. ${profile.name} was reported and blocked.`),
                      onError: fail,
                    },
                  )
                }
              >
                Submit report
              </Button>
            </div>
          </>
        ) : null}

        {step === 'done' ? (
          <>
            <p role="status" className="text-sm text-foreground">
              {message}
            </p>
            <Button onClick={close}>Done</Button>
          </>
        ) : null}

        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
      </div>
    </Dialog>
  );
}
