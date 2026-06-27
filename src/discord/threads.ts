import { type AnyThreadChannel } from 'discord.js';
import { resolveLatestChannelSessionFile } from '../session/path.js';

export function formatThreadSeed(author: string, starterText: string, content: string): string {
  if (!starterText.trim()) return content;
  return `[Thread started from ${author}]\n${starterText}\n\n${content}`;
}

export async function fetchStarterContext(
  ch: AnyThreadChannel,
): Promise<{ author: string; text: string } | null> {
  try {
    const m = await ch.fetchStarterMessage();
    if (!m) return null;
    return {
      author: m.member?.displayName ?? m.author.displayName ?? m.author.username,
      text: m.content,
    };
  } catch {
    return null; // mirror reply-fetch swallow (client.ts:170-178)
  }
}

export async function seedThreadContent(
  ch: AnyThreadChannel,
  folder: string,
  content: string,
): Promise<string> {
  if (resolveLatestChannelSessionFile(folder)) return content; // session exists ⇒ not first message
  const starter = await fetchStarterContext(ch);
  if (!starter) return content;
  return formatThreadSeed(starter.author, starter.text, content);
}
