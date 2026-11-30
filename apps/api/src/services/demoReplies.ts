/**
 * Demo content only: lets a single demo user try the chat screen on their own.
 * Switched on with DEMO_AUTO_REPLY=true in .env.
 */
export const DEMO_GREETING = 'Hey! Glad we matched 😊';

export const DEMO_REPLIES: readonly string[] = [
  'Nice to hear from you! How is your day going?',
  'Ha, I like that. Tell me more!',
  'Sounds fun. What do you usually do on weekends?',
  'Same here! We should talk about that over coffee.',
  'Great, I am enjoying this chat.',
];

export function pickDemoReply(repliesSentSoFar: number): string {
  const index = repliesSentSoFar % DEMO_REPLIES.length;
  return DEMO_REPLIES[index] ?? DEMO_GREETING;
}
