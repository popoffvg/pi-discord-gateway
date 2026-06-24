import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { afterEach, describe, expect, it } from 'vitest';
import { formatThreadSeed } from '../src/discord/threads.js';
import { resolveLatestChannelSessionFile } from '../src/session/path.js';
import { config } from '../src/config.js';

// ── Pure formatter ──

describe('formatThreadSeed', () => {
  it('non-empty starter → prepends thread context header', () => {
    const result = formatThreadSeed('Alice', 'deploy staging build', 'what is the status?');
    expect(result).toBe(
      '[Thread started from Alice]\ndeploy staging build\n\nwhat is the status?',
    );
  });

  it('empty starter → returns content unchanged', () => {
    expect(formatThreadSeed('Alice', '', 'what is the status?')).toBe('what is the status?');
  });

  it('whitespace-only starter → returns content unchanged', () => {
    expect(formatThreadSeed('Alice', '   \t', 'what is the status?')).toBe('what is the status?');
  });
});

// ── Session-file gate (via resolveLatestChannelSessionFile + temp sessionsDir) ──

const tempDirs: string[] = [];

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

function makeTempSessionsDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'pidg-seed-'));
  tempDirs.push(dir);
  return dir;
}

describe('session-file gate', () => {
  it('returns defined when .jsonl exists under the folder → seeding should be skipped', () => {
    const sessionsDir = makeTempSessionsDir();
    const original = config.sessionsDir;
    (config as any).sessionsDir = sessionsDir;
    try {
      const folderPath = join(sessionsDir, 'ch_999');
      mkdirSync(folderPath);
      writeFileSync(join(folderPath, 'session.jsonl'), '{"timestamp":"2026-01-01T00:00:00Z"}');
      expect(resolveLatestChannelSessionFile('ch_999')).toBeDefined();
    } finally {
      (config as any).sessionsDir = original;
    }
  });

  it('returns undefined when no session dir exists → seeding path should be taken', () => {
    const sessionsDir = makeTempSessionsDir();
    const original = config.sessionsDir;
    (config as any).sessionsDir = sessionsDir;
    try {
      expect(resolveLatestChannelSessionFile('ch_new')).toBeUndefined();
    } finally {
      (config as any).sessionsDir = original;
    }
  });
});
