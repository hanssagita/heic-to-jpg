import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { countChangedLines, countNewFileLines, DESIGN_LINT, isExempt, LANES } from './verify.mjs';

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

describe('design check wiring', () => {
  it('runs as a gate lane', () => {
    expect(LANES.frontend).toContainEqual(['design', `node ${DESIGN_LINT.join(' ')}`]);
  });

  // A throwaway project with a stub linter, so the real hook runs without touching this repo.
  it('makes the edit hook report a failing UI file, and only for UI files', () => {
    const root = mkdtempSync(join(tmpdir(), 'design-hook-'));
    const put = (path, text) => {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), text);
    };
    put('.claude/hooks/hook.mjs', readFileSync('.claude/hooks/format-edited-file.mjs', 'utf8'));
    put('scripts/verify.mjs', "export const DESIGN_LINT = ['lint.mjs'];\n");
    put('lint.mjs', "console.log('planted finding');\nprocess.exit(1);\n");
    put('node_modules/prettier/bin/prettier.cjs', '');
    put('src/App.tsx', '');
    put('notes.md', '');
    const edit = (file) =>
      spawnSync(process.execPath, [join(root, '.claude/hooks/hook.mjs')], {
        input: JSON.stringify({ tool_input: { file_path: join(root, file) } }),
        encoding: 'utf8',
      });

    try {
      const ui = edit('src/App.tsx');
      expect(ui.status).toBe(2);
      expect(ui.stderr).toContain('planted finding');
      expect(edit('notes.md').status).toBe(0);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
