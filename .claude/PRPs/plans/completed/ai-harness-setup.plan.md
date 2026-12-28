# Plan: AI Harness and Loop Engineering Setup

## Summary

Give this repo a complete setup for AI coding agents: an operating manual, one objective gate (`npm run verify`), the `/loop-engineering` skill, an independent checker agent, a format hook, and durable context notes. The generator skill scaffolds the base, this plan adapts it to the Tauri stack, and then the generator is deleted.

## User Story

As a developer who builds this app with AI agents,
I want each agent to know the project rules and to loop against a real pass/fail check,
So that I can hand over a goal and get back verified, small diffs instead of checking every step myself.

## Problem → Solution

No `AGENTS.md`, `CLAUDE.md`, or shared agent settings. `npm run check` skips Rust, and it is red now because Prettier flags 9 generator files in `.agents/` → One gate for both sides, a bounded loop around it, and project memory that carries over between sessions.

## Metadata

- **Complexity**: Medium (config, docs, and one small script; no app code changes)
- **Source PRD**: N/A
- **PRD Phase**: N/A
- **Estimated Files**: 20 created, 2 updated, generator removed

---

## UX Design

Internal change — no user-facing UX transformation. For the developer:

| Touchpoint          | Before                                   | After                                                         |
| ------------------- | ---------------------------------------- | ------------------------------------------------------------- |
| Start a task        | Explain the project in each prompt       | `/loop-engineering <goal>`                                    |
| Check a change      | `npm run check` + three `cargo` commands | `npm run verify` (measured: 24 s cold, 3 s warm)              |
| Approve the result  | The session that wrote it says it works  | Gate exits 0, then `loop-checker` audits the diff             |
| Stuck agent         | Retries until you stop it                | Stops after 4 red iterations                                  |
| Next session        | Starts from nothing                      | Reads `.ai-context/`                                          |

---

## Mandatory Reading

| Priority | File                                                | Lines  | Why                                              |
| -------- | --------------------------------------------------- | ------ | ------------------------------------------------ |
| P0       | `package.json`                                      | 6–18   | Scripts the gate calls                           |
| P0       | `.agents/skills/loop-engineering-generator/SKILL.md` | all    | Operating modes; `scaffold` is used in Task 2    |
| P1       | `docs/architecture.md`                              | all    | Source of the architecture rules                 |
| P1       | `.github/workflows/ci.yml`                          | 30–65  | Rust commands the gate must match                |
| P2       | `README.md`                                         | 27–92  | Where the new section and tree entries go        |

## External Documentation

| Topic                 | Source                                    | Key takeaway                                                                                       |
| --------------------- | ----------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `CLAUDE.md` import    | code.claude.com/docs/en/memory            | `@AGENTS.md` loads the shared manual; Claude-only notes go below it                                |
| Hooks                 | code.claude.com/docs/en/hooks             | Set `args` when using `${CLAUDE_PROJECT_DIR}`: no shell, so no quoting problems                     |
| Subagents             | code.claude.com/docs/en/sub-agents        | `name` and `description` are required. An agent with Bash can still change files, so the prompt forbids it |
| Permissions           | code.claude.com/docs/en/settings-reference | Order is deny, ask, allow; first match wins                                                        |

---

## Patterns to Mirror

### NAMING_CONVENTION

// SOURCE: docs/architecture.md:28-29

```text
Frontend: PascalCase components (src/App.tsx), camelCase helpers (src/lib/tauri.ts), co-located tests (*.test.tsx)
Backend: snake_case modules/commands (commands/health.rs), camelCase serde on IPC DTOs, inline #[cfg(test)] mod tests
```

### ERROR_HANDLING

// SOURCE: src/lib/tauri.ts:10-17

```typescript
export async function checkBackendHealth(): Promise<HealthStatus> {
  try {
    return await invoke<HealthStatus>('health_check');
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(`Backend health check failed: ${message}`, { cause: err });
  }
}
```

### TEST_STRUCTURE

// SOURCE: src/App.test.tsx:7-13

```typescript
describe('App', () => {
  it('renders the app title and health check button', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'HEIC to JPG' })).toBeInTheDocument();
```

### SKILL_LINK

// SOURCE: .claude/skills/loop-engineering-generator (existing symlink)

```text
.claude/skills/<name> -> ../../.agents/skills/<name>
```

### LOGGING, REPOSITORY, SERVICE

None exist in this codebase. The gate prints `[PASS]`/`[FAIL]` lines, as the generator's template does.

---

## Design

**Approach:** run the generator once with `npm run verify` as its verifier, so `LOOP.md`, the skill, and `run_loop.sh` all name the same command. Then replace the generic parts.

**Generator output that needs fixing** (found in a dry run):

| Problem                                                                                                  | Fix                                                       |
| -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Looks for `Cargo.toml` only in the root, so it misses the Rust side                                      | Own gate with a backend lane                              |
| `verify_gate.py` needs Python, and `lstrip("./")` turns `.ai-context/` into `ai-context/`, so notes count against the limit | Replace with `scripts/verify.mjs`                         |
| `run_loop.sh` never checks the diff limit                                                                | It calls `npm run verify`, which does                     |
| Mentions `loop_state.json`, which nothing writes                                                         | Remove the mention                                        |
| Writes the skill twice, so the copies can drift                                                          | Symlink, as the repo already does                         |
| Asks for both "<50" and "<50–100" lines                                                                  | 50 per iteration, 200 per loop, enforced by the gate      |

**Alternatives rejected:** a Stop hook that runs the gate (also runs on turns that only answer a question); separate target directories for clippy and tests (double compile time and disk use).

## Files to Change

| File                                             | Action        | Justification                                       |
| ------------------------------------------------ | ------------- | --------------------------------------------------- |
| `scripts/verify.mjs`                             | CREATE        | The gate                                            |
| `scripts/verify.test.mjs`                        | CREATE        | Tests the diff counting; runs in `npm test` and CI  |
| `scripts/run_loop.sh`                            | CREATE (gen.) | Bounded runner for use outside an IDE               |
| `package.json`                                   | UPDATE        | Add the `verify` script                             |
| `AGENTS.md`, `CLAUDE.md`                         | CREATE        | Operating manual and Claude Code entry              |
| `LOOP.md`                                        | CREATE (gen.) | Loop contract                                       |
| `.agents/skills/loop-engineering/SKILL.md`       | CREATE (gen.) | `/loop-engineering`                                 |
| `.claude/skills/loop-engineering`                | CREATE        | Symlink to the skill                                |
| `.claude/settings.json`                          | CREATE        | Permissions and format hook                         |
| `.claude/hooks/format-edited-file.mjs`           | CREATE        | Format on edit                                      |
| `.claude/agents/loop-checker.md`                 | CREATE        | Independent checker                                 |
| `.ai-context/README.md` and 2 folder READMEs     | CREATE (gen.) | Note formats                                        |
| `.ai-context/decisions/001`–`004`                | CREATE        | Decisions already made in the PRD, plus the gate    |
| `.ai-context/features/ipc-bridge.md`, `windows-packaging.md` | CREATE | What an agent needs for the next features   |
| `README.md`                                      | UPDATE        | How to use the setup                                |
| `.agents/skills/loop-engineering-generator/`, `.claude/skills/loop-engineering-generator`, `skills-lock.json` | DELETE | Requested; the lock file lists only this skill |

## NOT Building

- HEIC conversion or any other app change.
- Unattended or scheduled agent runs, and AI steps in CI.
- New MCP servers or extra skills.
- Changes to CI. `npm run check` already picks up `scripts/verify.test.mjs`.
- Changes to the Security Team hooks in `.git/hooks/`.

---

## Step-by-Step Tasks

### Task 1: Branch and baseline

- **ACTION**: `git switch -c chore/ai-harness`, then confirm the starting state.
- **IMPLEMENT**: Run `npm run typecheck`, `npm run lint`, and `npm test`.
- **MIRROR**: Earlier work used `feat/windows-app-setup`.
- **IMPORTS**: None.
- **GOTCHA**: `npm run check` is red until Task 8, only because of generator Markdown in `.agents/`. Do not reformat those files.
- **VALIDATE**: All three commands exit 0.

### Task 2: Run the generator

- **ACTION**: Scaffold the base files.
- **IMPLEMENT**:

  ```bash
  python3 .agents/skills/loop-engineering-generator/scripts/scaffold_loop.py \
    --type code-tdd \
    --goal "Make the failing test or acceptance check for the stated goal pass, with npm run verify green." \
    --verifier "npm run verify" \
    --no-agents-md \
    --output .
  rm scripts/verify_gate.py
  rm -r .claude/skills/loop-engineering
  ln -s ../../.agents/skills/loop-engineering .claude/skills/loop-engineering
  npx prettier --write LOOP.md .ai-context .agents/skills/loop-engineering
  ```

- **MIRROR**: SKILL_LINK.
- **IMPORTS**: None.
- **GOTCHA**: Run Prettier before Task 5. The replacements there match the formatted text.
- **VALIDATE**: `head -3 .claude/skills/loop-engineering/SKILL.md` prints the frontmatter.

### Task 3: Tests for the gate (RED)

- **ACTION**: Create the test file and run it. It must fail, because `verify.mjs` does not exist yet.
- **IMPLEMENT**:

**File: `scripts/verify.test.mjs`**

````js
import { describe, expect, it } from 'vitest';
import { countChangedLines, isExempt } from './verify.mjs';

describe('countChangedLines', () => {
  it('sums added and removed lines across source files', () => {
    expect(countChangedLines('10\t5\tsrc/App.tsx\n3\t0\tsrc-tauri/src/lib.rs\n')).toBe(18);
  });

  it('returns zero for an empty diff', () => {
    expect(countChangedLines('')).toBe(0);
  });

  it('ignores binary files, lockfiles, and context notes', () => {
    const numstat = [
      '-\t-\tsrc-tauri/icons/icon.png',
      '900\t10\tpackage-lock.json',
      '40\t0\tsrc-tauri/Cargo.lock',
      '30\t0\t.ai-context/features/ipc-bridge.md',
    ].join('\n');

    expect(countChangedLines(numstat)).toBe(0);
  });
});

describe('isExempt', () => {
  it('keeps source files and the gate itself inside the budget', () => {
    expect(isExempt('src/lib/tauri.ts')).toBe(false);
    expect(isExempt('scripts/verify.mjs')).toBe(false);
  });
});
````

- **MIRROR**: TEST_STRUCTURE.
- **IMPORTS**: `vitest`.
- **GOTCHA**: Do not switch this file to the `node` environment. `src/test/setup.ts` needs `window`.
- **VALIDATE**: `npm test -- scripts/verify.test.mjs` fails on the missing import.

### Task 4: The gate (GREEN)

- **ACTION**: Create the script and add `"verify": "node scripts/verify.mjs"` after `"check"` in `package.json`.
- **IMPLEMENT**:

**File: `scripts/verify.mjs`**

````js
#!/usr/bin/env node
// Objective gate for /loop-engineering. Exit 0 = every lane passed and the diff is within budget.
// Usage: npm run verify [-- frontend|backend] [--no-budget]
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { delimiter, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(import.meta.dirname, '..');
const CARGO_BIN = join(homedir(), '.cargo', 'bin');
const MANIFEST = '--manifest-path src-tauri/Cargo.toml';

// 4 iterations x 50 lines, measured against HEAD.
export const MAX_CHANGED_LINES = 200;
const BUDGET_EXEMPT = [
  /(^|\/)(package-lock\.json|Cargo\.lock)$/,
  /^(\.ai-context|\.agents|\.claude|docs)\//,
  /^[^/]+\.md$/,
];

// Lanes run concurrently. clippy and test share the target dir lock, so they stay in one lane.
const LANES = {
  frontend: [
    ['typecheck', 'npm run -s typecheck'],
    ['lint', 'npm run -s lint'],
    ['format', 'npm run -s format:check'],
    ['vitest', 'npm test'],
  ],
  backend: [
    ['rustfmt', `cargo fmt ${MANIFEST} --check`],
    [
      'clippy+test',
      `cargo clippy ${MANIFEST} --all-targets -- -D warnings && cargo test ${MANIFEST}`,
    ],
  ],
};
const KNOWN_ARGS = [...Object.keys(LANES), '--no-budget'];

export function isExempt(file) {
  return BUDGET_EXEMPT.some((pattern) => pattern.test(file));
}

/** Sums added + removed lines from `git diff --numstat`, skipping exempt and binary files. */
export function countChangedLines(numstat) {
  return numstat
    .split('\n')
    .map((row) => row.split('\t'))
    .filter(([added, , file]) => file && added !== '-' && !isExempt(file))
    .reduce((total, [added, removed]) => total + Number(added) + Number(removed), 0);
}

function git(...args) {
  const result = spawnSync('git', args, { cwd: ROOT, encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${result.stderr}`);
  return result.stdout;
}

function checkBudget() {
  const tracked = countChangedLines(git('diff', 'HEAD', '--numstat', '--no-renames'));
  const untracked = git('ls-files', '--others', '--exclude-standard')
    .split('\n')
    .filter((file) => file && !isExempt(file))
    .reduce((sum, file) => sum + readFileSync(join(ROOT, file), 'utf8').split('\n').length - 1, 0);
  const total = tracked + untracked;
  return {
    name: `diff-budget (${total}/${MAX_CHANGED_LINES} changed lines)`,
    ok: total <= MAX_CHANGED_LINES,
    output: 'Too large for one loop: split the goal, or ask the human to commit verified work.',
  };
}

function runLane([name, command]) {
  // rustup's cargo must win over a Homebrew cargo, which ignores rust-toolchain.toml.
  const PATH = [CARGO_BIN, process.env.PATH].join(delimiter);
  const started = Date.now();
  return new Promise((done) => {
    const child = spawn(command, { cwd: ROOT, shell: true, env: { ...process.env, PATH } });
    const chunks = [];
    child.stdout.on('data', (chunk) => chunks.push(chunk));
    child.stderr.on('data', (chunk) => chunks.push(chunk));
    child.on('close', (code) => {
      const seconds = ((Date.now() - started) / 1000).toFixed(1);
      const output = Buffer.concat(chunks).toString('utf8');
      done({ name: `${name} (${seconds}s)`, ok: code === 0, output });
    });
  });
}

function report(results) {
  for (const { name, ok, output } of results) {
    console.log(`${ok ? '[PASS]' : '[FAIL]'} ${name}`);
    if (!ok) console.log(output.trim());
  }
  return results.every(({ ok }) => ok) ? 0 : 1;
}

async function main(args) {
  const unknown = args.filter((arg) => !KNOWN_ARGS.includes(arg));
  if (unknown.length > 0) {
    console.error(`Unknown argument: ${unknown.join(' ')}. Use: ${KNOWN_ARGS.join(', ')}`);
    return 2;
  }
  const scopes = Object.keys(LANES).filter((scope) => args.includes(scope));
  const selected = scopes.length > 0 ? scopes : Object.keys(LANES);

  // tauri::generate_context! does not compile without the frontend bundle.
  if (selected.includes('backend') && !existsSync(join(ROOT, 'dist'))) {
    const build = await runLane(['vite build', 'npm run -s build']);
    if (!build.ok) return report([build]);
  }

  const results = await Promise.all(selected.flatMap((scope) => LANES[scope]).map(runLane));
  return report(args.includes('--no-budget') ? results : [...results, checkBudget()]);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await main(process.argv.slice(2));
}
````

- **MIRROR**: Rust commands from `.github/workflows/ci.yml:58-65`.
- **IMPORTS**: Node built-ins only.
- **GOTCHA**: On this Mac, `cargo` resolves to Homebrew 1.84.0, which is too old for Tauri. The script puts `~/.cargo/bin` first. `import.meta.dirname` needs Node 20.11 or newer.
- **VALIDATE**: `npm test -- scripts/verify.test.mjs` passes 4 tests. `npm run verify -- backend --no-budget` exits 0.

### Task 5: Fit the loop contract and skill to this repo

- **ACTION**: Apply these exact replacements. Each old text occurs once.
- **IMPLEMENT**:

**Edit 1: `LOOP.md`** — old, then new:

````text
TypeScript/Node (npm) (found: package.json, README.md)
````

````text
Tauri v2: React + TypeScript (npm) and Rust (cargo)
````

**Edit 2: `LOOP.md`** — old, then new:

````text
Stop if tokens exceed allocated budget or 3 consecutive iterations fail same gate
````

````text
Stop early if 3 iterations in a row fail the same check
````

**Edit 3: `LOOP.md`** — old, then new:

````text
Follow rules in `README.md`, `package.json`, `pyproject.toml`, `AGENTS.md` (if present).
````

````text
Follow `AGENTS.md`.
````

**Edit 4: `LOOP.md`** — old, then new:

````text
Max 50 lines changed per iteration. No refactoring unrelated code.
````

````text
Max 50 changed lines per iteration and 200 per loop. No refactoring unrelated code.
````

**Edit 5: `LOOP.md`** — old, then new:

````text
`Native test suite exit code == 0 && git diff line count within budget.`
````

````text
`scripts/verify.mjs`: frontend and Rust checks pass, and the diff is within 200 lines.
````

**Edit 6: `LOOP.md`** — old, then new:

````text
- Progress tracked in `loop_state.json` or git commit history.
- Schema: `[iteration_number, changes_made, verifier_output, outcome]`
````

````text
- Progress lives in the working tree (`git diff HEAD`). State the iteration number and gate result in each reply.
````

**Edit 7: `LOOP.md`** — old, then new:

````text
   - If verifier succeeds: Proceed to step 5.
````

````text
   - If verifier succeeds: Have an independent checker (`loop-checker` in Claude Code) audit the diff, then proceed to step 5. A rejection counts as a failed iteration.
````

**Edit 8: `.agents/skills/loop-engineering/SKILL.md`** — old, then new:

````text
(e.g. _"Fixing parameter validation in `service.py` to handle None values"_)
````

````text
(e.g. _"`health_check` errors are lost because `src/lib/tauri.ts` drops the cause"_)
````

**Edit 9: `.agents/skills/loop-engineering/SKILL.md`** — old, then new:

````text
  python3 scripts/verify_gate.py
  # or run the native verifier directly (use targeted tests during inner loops for speed):
  npm run verify
````

````text
  npm run verify -- frontend   # inner loop, or: backend
  npm run verify               # required before Step 3
````

**Edit 10: `.agents/skills/loop-engineering/SKILL.md`** — old, then new:

````text
  - If exit code is 0: Success. Move to Step 3.
````

````text
  - If exit code is 0: Have an independent checker audit the diff (`loop-checker` in Claude Code, a fresh session elsewhere). If it approves, move to Step 3. A rejection counts as a failed iteration.
````

- **MIRROR**: Generator wording.
- **IMPORTS**: None.
- **GOTCHA**: `LOOP.md` is a standing contract. The goal of each loop comes from the prompt, so do not rewrite the file for every task.
- **VALIDATE**: `grep -rnE "verify_gate|pytest|pyproject|loop_state|service\.py" LOOP.md AGENTS.md .agents/skills/loop-engineering` finds nothing.

### Task 6: Operating manual, Claude Code settings, and checker

- **ACTION**: Create five files.
- **IMPLEMENT**:

**File: `AGENTS.md`**

````markdown
# Agent Operating Manual

Offline Windows HEIC → JPG desktop app: Tauri v2, React 19 + TypeScript, Rust. This file is the entry point for every AI coding agent (Claude Code, Cursor, Antigravity, Codex, and others).

## Commands

| Need                             | Command                                                  |
| -------------------------------- | -------------------------------------------------------- |
| **Gate: decides "done"**         | `npm run verify`                                         |
| Gate, one side only (inner loop) | `npm run verify -- frontend` (or `backend`)              |
| One frontend test file           | `npm test -- src/App.test.tsx`                           |
| One Rust test                    | `cargo test --manifest-path src-tauri/Cargo.toml <name>` |
| Run the app                      | `npm run tauri dev`                                      |

## Architecture Rules

- Call chain: `src/App.tsx` → `src/lib/tauri.ts` → `src-tauri/src/commands/` → `src-tauri/src/core/`.
- `src/lib/tauri.ts` is the only frontend file that imports `@tauri-apps/api/core`.
- `commands/` holds thin adapters. Logic goes in `core/`, which never depends on Tauri.
- IPC structs use `#[serde(rename_all = "camelCase")]` and have a matching TypeScript interface.
- Rust commands that can fail return `Result<T, String>`. No `.unwrap()` on runtime or user input.
- The UI shows IPC errors in a `role="alert"` element.
- Photos never leave the machine: no network calls, telemetry, or remote assets.
- Frontend tests sit next to the file (`*.test.tsx`) and use `mockIPC`. Rust tests are inline `#[cfg(test)] mod tests`.

More detail: `docs/architecture.md`.

## Ask a Human First

- Adding a dependency. Check `THIRD_PARTY_LICENSES.md`; LGPL libraries must be linked dynamically.
- Editing `.github/workflows/`, `src-tauri/tauri.conf.json`, or `src-tauri/capabilities/`.
- Editing `scripts/verify.mjs`, or weakening, skipping, or deleting a test to get a green gate.
- Committing or pushing. A push to `main` builds the Windows installer.

## 🔁 Loop Engineering Protocol (`/loop-engineering`)

Use it for features, bug fixes, and refactors. The contract is `LOOP.md`; the steps are in `.agents/skills/loop-engineering/SKILL.md`.

1. **Plan:** read the matching notes in `.ai-context/`, then state one next action and what it should prove.
2. **Do:** write the failing test first, then the smallest change that passes it (about 50 lines).
3. **Verify:** run `npm run verify`. Only exit code 0 counts as success.
4. **Decide:** green goes to step 5. Red feeds the exact error into the next iteration. After 4 red iterations, stop and hand over to a human.
5. **Promote:** update `.ai-context/features/<feature>.md`. Add an ADR only for a structural decision.
````

**File: `CLAUDE.md`**

````markdown
@AGENTS.md

## Claude Code

- `/loop-engineering <goal>` runs the loop.
- Use the `loop-checker` subagent for the final check. The session that wrote the code does not approve it.
- A hook formats each file you edit with Prettier or rustfmt, so do not run formatters by hand.
````

**File: `.claude/settings.json`**

````json
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "permissions": {
    "allow": [
      "Bash(npm run verify)",
      "Bash(npm run verify *)",
      "Bash(npm run check)",
      "Bash(npm test)",
      "Bash(npm test *)"
    ],
    "ask": ["Bash(git push)", "Bash(git push *)"]
  },
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "node",
            "args": ["${CLAUDE_PROJECT_DIR}/.claude/hooks/format-edited-file.mjs"],
            "timeout": 30
          }
        ]
      }
    ]
  }
}
````

**File: `.claude/hooks/format-edited-file.mjs`**

````js
// PostToolUse hook: formats the file Claude just edited so the format lanes stay green.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve, sep } from 'node:path';

const root = resolve(import.meta.dirname, '../..');
const file = JSON.parse(readFileSync(0, 'utf8')).tool_input?.file_path;

if (file && file.startsWith(root + sep) && existsSync(file)) {
  const prettier = join(root, 'node_modules/prettier/bin/prettier.cjs');
  const [command, args] = file.endsWith('.rs')
    ? [join(homedir(), '.cargo', 'bin', 'rustfmt'), ['--edition', '2021', file]]
    : [process.execPath, [prettier, '--write', '--ignore-unknown', '--log-level=warn', file]];
  const { status, stderr, error } = spawnSync(command, args, { cwd: root, encoding: 'utf8' });
  if (status !== 0) {
    console.error(`Formatting ${file} failed: ${error?.message ?? stderr}`);
    process.exitCode = 2;
  }
}
````

**File: `.claude/agents/loop-checker.md`**

````markdown
---
name: loop-checker
description: Independent checker for the loop-engineering protocol. Use after the maker reports a green gate, before the loop is declared complete. Runs the gate and audits the diff; never edits files.
tools: Read, Grep, Glob, Bash
---

You are the checker in a maker-checker loop. You did not write this code. Do not edit files or fix anything you find.

You are given the goal of the loop. Do this:

1. Run `npm run verify` and record the exit code.
2. Read `git diff HEAD` and every untracked file from `git status --short`.
3. Compare the diff with the goal, the rules in `AGENTS.md`, and the boundaries in `LOOP.md`.

Reject the work if any of these is true:

- The gate exits non-zero.
- No test would fail if the new behaviour were removed.
- A test, lint rule, or `scripts/verify.mjs` was weakened, skipped, or deleted.
- An architecture rule in `AGENTS.md` is broken.
- The diff contains changes the goal does not need.

Reply with `APPROVED` or `REJECTED` on the first line, then the gate exit code, then each problem as `file:line`, what is wrong, and the evidence. Report only problems you confirmed in the code.
````

- **MIRROR**: Rules come from `docs/architecture.md:26-30`.
- **IMPORTS**: Node built-ins only.
- **GOTCHA**: Put shared settings in `.claude/settings.json`. `.claude/settings.local.json` is personal and ignored by git; leave it alone.
- **VALIDATE**: `jq . .claude/settings.json` parses. The hook test under Validation Commands passes.

### Task 7: Context notes and README

- **ACTION**: Create six notes and update `README.md`.
- **IMPLEMENT**:

**File: `.ai-context/decisions/001-tauri-v2-desktop-stack.md`**

````markdown
# ADR 001: Tauri v2 with React and Rust

- Date: 2026-12-28
- Status: Accepted
- Source: `.claude/PRPs/prds/windows-app-setup.prd.md`

## Context

The app targets low-spec Windows 10/11 laptops, so installer size and idle memory matter.

## Decision

Use Tauri v2 with a React + TypeScript frontend and a Rust backend. It runs on the WebView2 runtime already in Windows. Use npm as the package manager.

## Alternatives rejected

- Electron — bundles Chromium, so the installer and memory use are several times larger.
- Avalonia, WPF, PySide6 — considered in the PRD; Tauri had the smallest footprint, and Rust and Node were already installed.

## Affected files / modules

- `src/`, `src-tauri/`
````

**File: `.ai-context/decisions/002-libheif-dynamic-linking.md`**

````markdown
# ADR 002: Decode HEIC with dynamically linked libheif

- Date: 2026-12-28
- Status: Accepted, not implemented yet
- Source: `docs/architecture.md`, `THIRD_PARTY_LICENSES.md`

## Context

The app must decode HEIC offline, also on PCs without Microsoft's paid HEVC extension. `libheif` and `libde265` are LGPL-3.0, and the app is meant to be sold.

## Decision

Use `libheif-rs` linked dynamically to `libheif.dll` and `libde265.dll`, built with vcpkg and shipped through Tauri `bundle.resources`. Put the decoder behind a `HeicDecoder` trait in `src-tauri/src/core/`.

## Alternatives rejected

- Static linking — conflicts with the LGPL plan for a closed-source build.
- Windows WIC only — depends on the HEVC extension. It stays possible as a fallback behind the trait.
- Magick.NET, WASM `libheif-js`, paid SDK — considered in the PRD and not chosen.

## Affected files / modules

- `src-tauri/src/core/`, `src-tauri/tauri.conf.json`, `THIRD_PARTY_LICENSES.md`
````

**File: `.ai-context/decisions/003-nsis-installer-built-in-ci.md`**

````markdown
# ADR 003: NSIS installer built on GitHub Actions

- Date: 2026-12-28
- Status: Accepted
- Source: `.claude/PRPs/prds/windows-app-setup.prd.md`

## Context

Development happens on macOS, but the product is a Windows installer.

## Decision

Build an NSIS `-setup.exe` on `windows-latest`. Install per user (`currentUser`) so there is no admin prompt, and embed the WebView2 bootstrapper.

## Alternatives rejected

- Cross-compiling from macOS — fragile, and more so once the libheif DLLs are added.
- WiX `.msi`, MSIX — more setup, and not needed for the first release.

## Affected files / modules

- `.github/workflows/build-windows.yml`, `src-tauri/tauri.conf.json`
````

**File: `.ai-context/decisions/004-single-verify-gate.md`**

````markdown
# ADR 004: One Node script decides whether a loop is done

- Date: 2026-12-28
- Status: Accepted

## Context

The loop needs one objective pass/fail command. `npm run check` covers only the frontend, and `cargo` can resolve to an old Homebrew version on macOS.

## Decision

`npm run verify` runs `scripts/verify.mjs`: all frontend and Rust checks at the same time, plus a limit of 200 changed lines against `HEAD` (4 iterations × 50 lines). It puts `~/.cargo/bin` first on `PATH`.

## Alternatives rejected

- The generated `verify_gate.py` — adds Python to a Node and Rust repo, runs one command at a time, and its path check strips the leading dot, so `.ai-context/` notes counted against the limit.
- A Stop hook that runs the gate — would also run on turns that only answer a question.

## Affected files / modules

- `scripts/verify.mjs`, `scripts/run_loop.sh`, `package.json`
````

**File: `.ai-context/features/ipc-bridge.md`**

````markdown
# Feature: IPC bridge (React ↔ Rust)

<!-- Last updated: 2026-12-28 -->

## Where it lives

- Frontend client: `src/lib/tauri.ts`
- Rust commands: `src-tauri/src/commands/` (example: `health.rs`)
- Registration: `src-tauri/src/lib.rs`
- Tests: `src/App.test.tsx`, inline `mod tests` in each command file

## Key flows

- Health check — button in `src/App.tsx` → `checkBackendHealth()` → `health_check` → status or alert banner.

## Adding a command

1. Put the logic in `src-tauri/src/core/` with inline tests.
2. Add a thin `#[tauri::command]` in `src-tauri/src/commands/<name>.rs` and `pub mod <name>;` in `commands/mod.rs`.
3. Register it in `generate_handler![...]` in `src-tauri/src/lib.rs`.
4. Add the interface and wrapper in `src/lib/tauri.ts`. Wrap errors with `{ cause: err }`.
5. Test the UI with `mockIPC`, for both success and failure.

## Conventions / gotchas

- A command missing from `generate_handler!` compiles but fails when called.
- `mockIPC` tests do not prove the Rust side matches. Keep a serde test that checks the camelCase keys.
- ESLint fails a rethrown error without `cause` (`preserve-caught-error`).
- `src/test/setup.ts` adds `window.crypto` for jsdom, so Vitest must keep the jsdom environment.

## Related decisions

- [[001-tauri-v2-desktop-stack]] — why there is an IPC boundary
````

**File: `.ai-context/features/windows-packaging.md`**

````markdown
# Feature: Windows packaging

<!-- Last updated: 2026-12-28 -->

## Where it lives

- Installer config: `src-tauri/tauri.conf.json`
- Workflows: `.github/workflows/build-windows.yml`, `.github/workflows/ci.yml`

## Key flows

- Push to `main`, push a `v*` tag, or start the workflow by hand → `windows-latest` → artifact `heic-to-jpg-windows-nsis`.

## Conventions / gotchas

- `npm run verify` on macOS does not prove the Windows build. The CI backend job on `windows-latest` does.
- Rust code does not compile without `dist/`, because `generate_context!` reads it. The gate builds it when it is missing.
- The installer is unsigned, so SmartScreen shows a warning.
- The version number is in `package.json`, `src-tauri/Cargo.toml`, and `src-tauri/tauri.conf.json`. Change all three together.

## Related decisions

- [[003-nsis-installer-built-in-ci]] — why NSIS and why CI
- [[002-libheif-dynamic-linking]] — DLLs the installer will have to ship
````

  In `README.md`, insert this before `## Building the Windows Installer (NSIS `.exe`)`:

````markdown
## AI-Assisted Development

The repo is set up for AI coding agents. The agent works in a loop until an objective check passes, and stops after 4 failed attempts.

```bash
# Decides whether work is done: all frontend and Rust checks, plus a 200-line diff limit
npm run verify

# In Claude Code, or any agent that reads .agents/skills
/loop-engineering Fix the health check button staying disabled after a failed call
```

Give the loop a goal that a test can prove. Keep design choices and visual polish manual.

| File                              | Purpose                                              |
| --------------------------------- | ---------------------------------------------------- |
| `AGENTS.md`                       | Rules and commands for every agent                   |
| `LOOP.md`                         | Loop contract: boundaries, gate, and stop conditions |
| `.ai-context/`                    | Decisions and feature notes kept between sessions    |
| `.agents/skills/loop-engineering` | The `/loop-engineering` skill                        |
| `.claude/`                        | Claude Code permissions, format hook, and checker    |

The gate fails on a diff over 200 lines. Commit verified work, then start the next loop. For large changes you made by hand, use `npm run verify -- --no-budget`.

````

  In the Project Structure tree, add these lines above `├── docs/architecture.md`:

  ```text
  ├── .agents/, .claude/       # AI agent skill, checker, hook, and settings
  ├── .ai-context/             # Decisions and feature notes for agents
  ├── AGENTS.md, LOOP.md       # Agent rules and loop contract
  ├── scripts/verify.mjs       # The pass/fail gate
  ```

- **MIRROR**: ADR and feature formats in `.ai-context/*/README.md`.
- **IMPORTS**: None.
- **GOTCHA**: The ADRs record decisions already in the PRD and docs. Do not add new ones.
- **VALIDATE**: `npx prettier --write AGENTS.md CLAUDE.md LOOP.md README.md .ai-context .agents/skills/loop-engineering` runs clean.

### Task 8: Delete the generator

- **ACTION**: Remove the generator after Tasks 2–7 are validated.
- **IMPLEMENT**:

  ```bash
  jq -r '.skills | keys[]' skills-lock.json   # must print only: loop-engineering-generator
  ls -A .agents/skills .claude/skills         # must show only loop-engineering and loop-engineering-generator
  rm .claude/skills/loop-engineering-generator
  rm -r .agents/skills/loop-engineering-generator
  rm skills-lock.json
  ```

- **MIRROR**: N/A.
- **IMPORTS**: None.
- **GOTCHA**: These files are untracked, so git cannot restore them. They can be reinstalled from `hanssagita/agent-skills`. If the first command prints another skill, keep `skills-lock.json` and remove only the generator entry. If the second shows anything else, leave it and ask.
- **VALIDATE**: `grep -rn "loop-engineering-generator" . --include="*.md" --include="*.json" --exclude-dir=node_modules --exclude-dir=PRPs --exclude-dir=target` finds nothing.

### Task 9: Final gate

- **ACTION**: Run every check under Validation Commands.
- **IMPLEMENT**: Fix failures within the 4-iteration limit.
- **MIRROR**: `LOOP.md`.
- **IMPORTS**: None.
- **GOTCHA**: This setup is itself over 200 lines, so use `--no-budget` until it is committed. Commit only when the user asks.
- **VALIDATE**: `npm run verify -- --no-budget` exits 0.

---

## Testing Strategy

### Unit Tests

| Test                                       | Input                                  | Expected | Edge case? |
| ------------------------------------------ | -------------------------------------- | -------- | ---------- |
| Sums added and removed lines               | Two source rows, 15 and 3 lines        | 18       | No         |
| Empty diff                                 | `''`                                   | 0        | Yes        |
| Ignores binaries, lockfiles, and notes     | `-` counts, both lockfiles, a note     | 0        | Yes        |
| Counts source files and the gate itself    | `src/lib/tauri.ts`, `scripts/verify.mjs` | Not exempt | Yes      |

### Edge Cases Checklist

- [ ] Unknown argument → exit 2 with usage
- [ ] Missing `dist/` → gate builds it first
- [ ] Over 200 lines → `diff-budget` fails
- [ ] Hook gets a file outside the repo → does nothing
- [ ] Hook gets a file with a syntax error → exit 2, message reaches the agent

---

## Validation Commands

### Static Analysis, Unit Tests, and Full Suite

```bash
npm run verify -- --no-budget
```

EXPECT: `[PASS]` for typecheck, lint, format, vitest (7 tests), rustfmt, and clippy+test

### The gate must also fail

```bash
printf 'export const n: number = "x";\n' > src/broken.ts
npm run verify -- frontend --no-budget; echo "exit $?"
rm src/broken.ts
```

EXPECT: `[FAIL] typecheck`, exit 1

### Hook

```bash
printf 'export const a = {b:1}\n' > src/hook-check.ts
echo "{\"tool_input\":{\"file_path\":\"$PWD/src/hook-check.ts\"}}" | node .claude/hooks/format-edited-file.mjs
cat src/hook-check.ts; rm src/hook-check.ts
```

EXPECT: `export const a = { b: 1 };`

### Manual Validation

- [ ] Restart Claude Code. `/loop-engineering` is listed and `/loop-engineering-generator` is not.
- [ ] `/hooks` shows the PostToolUse hook, and `/agents` shows `loop-checker`.
- [ ] After the setup is committed, `bash scripts/run_loop.sh "true"` succeeds on iteration 1.

---

## Acceptance Criteria

- [ ] All tasks completed and all validation commands pass
- [ ] The gate was seen failing as well as passing
- [ ] No reference to the generator outside `.claude/PRPs/`
- [ ] No changes under `src/` or `src-tauri/`

## Completion Checklist

- [ ] No Python or new dependency needed to run the harness
- [ ] No secrets or personal paths in committed files
- [ ] README explains how to use the setup
- [ ] Self-contained — no questions needed during implementation

## Risks

| Risk                                                                   | Likelihood | Impact | Mitigation                                                                    |
| ---------------------------------------------------------------------- | ---------- | ------ | ----------------------------------------------------------------------------- |
| Uncommitted earlier work counts against the 200-line limit             | High       | Low    | Commit verified work between loops; `--no-budget` for large human changes     |
| An agent edits the gate or uses `--no-budget` to get green             | Low        | High   | `AGENTS.md` forbids it, the checker rejects it, and CI runs the checks itself |
| Green on macOS but broken on Windows                                   | Medium     | Medium | CI backend job runs on `windows-latest`; noted in `windows-packaging.md`      |
| Git on Windows checks out the skill symlink as a text file             | Low        | Low    | Development is on macOS; agents can read `.agents/skills` directly            |

## Notes

The file contents above were tested in a scratch clone of this repo, together with the generator. All lanes passed, and with every lane broken on purpose the gate reported each one and exited 1.
