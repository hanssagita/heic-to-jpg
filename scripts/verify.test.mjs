import { describe, expect, it } from 'vitest';
import { countChangedLines, countNewFileLines, isExempt } from './verify.mjs';

// `git diff --numstat -z` ends each record with NUL.
const numstat = (...rows) => rows.map((row) => `${row}\0`).join('');

describe('countChangedLines', () => {
  it('sums added and removed lines across source files', () => {
    expect(countChangedLines(numstat('10\t5\tsrc/App.tsx', '3\t0\tsrc-tauri/src/lib.rs'))).toBe(18);
  });

  it('returns zero for an empty diff', () => {
    expect(countChangedLines('')).toBe(0);
  });

  it('ignores binary files, lockfiles, and Markdown notes', () => {
    const rows = numstat(
      '-\t-\tsrc-tauri/icons/icon.png',
      '900\t10\tpackage-lock.json',
      '40\t0\tsrc-tauri/Cargo.lock',
      '30\t0\t.ai-context/features/ipc-bridge.md',
      '5\t0\tdocs/café.md',
    );

    expect(countChangedLines(rows)).toBe(0);
  });
});

describe('countNewFileLines', () => {
  it('counts the lines of a new text file', () => {
    expect(countNewFileLines(Buffer.from('a\nb\n'))).toBe(2);
  });

  it('counts a last line that has no newline', () => {
    expect(countNewFileLines(Buffer.from('a\nb'))).toBe(2);
    expect(countNewFileLines(Buffer.from(''))).toBe(0);
  });

  it('ignores a new binary file such as a photo fixture', () => {
    expect(countNewFileLines(Buffer.from([0x00, 0x00, 0x0a, 0x0a]))).toBe(0);
  });
});

describe('isExempt', () => {
  it('keeps source files and the gate itself inside the budget', () => {
    expect(isExempt('src/lib/tauri.ts')).toBe(false);
    expect(isExempt('scripts/verify.mjs')).toBe(false);
  });

  it('counts code and settings even inside docs or agent folders', () => {
    expect(isExempt('docs/impl.ts')).toBe(false);
    expect(isExempt('.claude/settings.json')).toBe(false);
    expect(isExempt('docs/architecture.md')).toBe(true);
  });
});
