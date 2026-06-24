import { type AnyThreadChannel } from 'discord.js';
import { type RegisteredChannel } from '../types.js';
import { resolveLatestChannelSessionFile } from '../session/path.js';

export interface ThreadInfo {
  channelId: string;
  name: string;
  parentId: string | null;
}

/**
 * Pure decision: build a RegisteredChannel for a thread iff its parent is the main channel.
 * Returns null when the thread should not be auto-registered.
 */
export function buildThreadRegistration(
  t: ThreadInfo,
  parent: RegisteredChannel | undefined,
): RegisteredChannel | null {
  if (!t.parentId) return null; // orphan / no parent
  if (!parent || !parent.isMain) return null; // only threads under the main channel
  return {
    jid: `dc:${t.channelId}`,
    name: `${parent.name} / ${t.name}`,
    folder: `ch_${t.channelId}`,
    requiresTrigger: parent.requiresTrigger,
    isMain: false,
    modelOverride: parent.modelOverride,
    thinkingOverride: parent.thinkingOverride,
    cwdOverride: parent.cwdOverride,
  };
}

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
