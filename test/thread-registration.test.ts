import { describe, expect, it } from 'vitest';
import { buildThreadRegistration, type ThreadInfo } from '../src/discord/threads.js';
import { type RegisteredChannel } from '../src/types.js';

const mainParent: RegisteredChannel = {
  jid: 'dc:111',
  name: 'general',
  folder: 'ch_111',
  requiresTrigger: false,
  isMain: true,
  modelOverride: 'claude-3-5-sonnet',
  thinkingOverride: 'low',
  cwdOverride: '/home/pi',
};

const thread: ThreadInfo = {
  channelId: '222',
  name: 'help-thread',
  parentId: '111',
};

describe('buildThreadRegistration', () => {
  it('parent isMain=true → returns registration with correct shape', () => {
    const result = buildThreadRegistration(thread, mainParent);
    expect(result).toEqual({
      jid: 'dc:222',
      name: 'general / help-thread',
      folder: 'ch_222',
      requiresTrigger: false,
      isMain: false,
      modelOverride: 'claude-3-5-sonnet',
      thinkingOverride: 'low',
      cwdOverride: '/home/pi',
    });
  });

  it('parent isMain=false → returns null', () => {
    const nonMain = { ...mainParent, isMain: false };
    expect(buildThreadRegistration(thread, nonMain)).toBeNull();
  });

  it('parent undefined (unregistered parent) → returns null', () => {
    expect(buildThreadRegistration(thread, undefined)).toBeNull();
  });

  it('parentId=null (orphan thread) → returns null', () => {
    const orphan: ThreadInfo = { channelId: '333', name: 'orphan', parentId: null };
    expect(buildThreadRegistration(orphan, mainParent)).toBeNull();
  });

  it('inherits requiresTrigger verbatim from parent', () => {
    const triggerParent = { ...mainParent, requiresTrigger: true };
    const result = buildThreadRegistration(thread, triggerParent);
    expect(result?.requiresTrigger).toBe(true);
  });
});
