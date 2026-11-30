'use client';

import { ArrowLeft, Loader2, MoreVertical, Send } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { SafetyDialog } from '@/components/safety/SafetyDialog';
import { Button } from '@/components/ui/button';
import { useConversation, useMarkRead, useSendMessage } from '@/hooks/useChat';
import { cn } from '@/lib/utils';

const MAX_MESSAGE_LENGTH = 1000;

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(date);
}

export function ChatThread({ matchId }: { matchId: string }) {
  const router = useRouter();
  const { data, isLoading, isError } = useConversation(matchId);
  const send = useSendMessage(matchId);
  const markRead = useMarkRead(matchId);
  const [text, setText] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const messages = data?.messages ?? [];
  const unread = data?.match.unreadCount ?? 0;

  // Opening the chat (or a new message arriving while it is open) marks messages as read
  useEffect(() => {
    if (unread > 0 && !markRead.isPending) {
      markRead.mutate();
    }
  }, [unread]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'end' });
  }, [messages.length]);

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center py-20" role="status">
        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-label="Loading chat…" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div
        className="flex flex-1 flex-col items-center justify-center gap-4 py-20 text-center"
        role="alert"
      >
        <h2 className="text-lg font-semibold text-foreground">This chat is no longer available</h2>
        <p className="text-sm text-muted-foreground">The match may have been removed.</p>
        <Button onClick={() => router.push('/matches')} variant="outline">
          Back to matches
        </Button>
      </div>
    );
  }

  const { profile } = data.match;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const body = text.trim();
    if (!body || send.isPending) return;
    send.mutate(body, { onSuccess: () => setText('') });
  };

  return (
    <section
      className="flex flex-1 flex-col"
      aria-label={`Chat with ${profile.name}`}
      data-testid="chat-thread"
    >
      <header className="mb-3 flex items-center gap-3 border-b border-border pb-3">
        <Link
          href="/matches"
          aria-label="Back to matches"
          className="rounded-full p-2 text-muted-foreground hover:bg-muted"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </Link>
        <img
          src={profile.photo}
          alt={`${profile.name}'s photo`}
          className="h-10 w-10 rounded-full border border-border object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/images/profiles/fallback.svg';
          }}
        />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-base font-semibold text-foreground">{profile.name}</h1>
          <p className="truncate text-xs text-muted-foreground">
            {[profile.age, profile.city].filter(Boolean).join(' · ')}
          </p>
        </div>
        <button
          type="button"
          aria-label="More options"
          onClick={() => setMenuOpen(true)}
          className="rounded-full p-2 text-muted-foreground hover:bg-muted"
          data-testid="chat-menu"
        >
          <MoreVertical className="h-5 w-5" aria-hidden="true" />
        </button>
      </header>

      <div
        className="flex min-h-[40vh] flex-1 flex-col gap-2 overflow-y-auto pb-3"
        aria-live="polite"
        data-testid="message-list"
      >
        {messages.length === 0 ? (
          <p className="m-auto max-w-xs text-center text-sm text-muted-foreground">
            You matched with {profile.name}. Say hello and start the conversation!
          </p>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              data-testid={message.fromMe ? 'message-mine' : 'message-theirs'}
              className={cn(
                'max-w-[80%] rounded-2xl px-3.5 py-2 text-sm shadow-sm',
                message.fromMe
                  ? 'self-end rounded-br-md bg-primary text-primary-foreground'
                  : 'self-start rounded-bl-md border border-border bg-card text-foreground',
              )}
            >
              <p className="whitespace-pre-wrap break-words">{message.body}</p>
              <p
                className={cn(
                  'mt-0.5 text-[10px]',
                  message.fromMe ? 'text-primary-foreground/70' : 'text-muted-foreground',
                )}
              >
                {formatTime(message.createdAt)}
              </p>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={onSubmit}
        className="sticky bottom-20 flex items-center gap-2 bg-background pt-2"
      >
        <input
          type="text"
          aria-label="Message"
          placeholder="Write a message…"
          value={text}
          maxLength={MAX_MESSAGE_LENGTH}
          onChange={(e) => setText(e.target.value)}
          className="h-11 flex-1 rounded-full border border-border bg-card px-4 text-sm"
          data-testid="message-input"
        />
        <Button
          type="submit"
          size="icon"
          aria-label="Send message"
          disabled={!text.trim() || send.isPending}
          data-testid="send-message"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
        </Button>
      </form>
      {send.isError ? (
        <p role="alert" className="pt-1 text-xs text-destructive">
          Message not sent. Please try again.
        </p>
      ) : null}

      <SafetyDialog
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        profile={profile}
        matchId={matchId}
        onRemoved={() => router.push('/matches')}
      />
    </section>
  );
}
