'use client';

import { useParams } from 'next/navigation';
import { ChatThread } from '@/components/chat/ChatThread';

export default function ChatPage() {
  const params = useParams<{ id: string }>();
  const matchId = Array.isArray(params.id) ? params.id[0] : params.id;
  if (!matchId) return null;
  return <ChatThread matchId={matchId} />;
}
