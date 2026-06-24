import { type RegisteredChannel } from '../types.js';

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
