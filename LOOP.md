# LOOP CONTRACT: TDD Implementation & Bugfix Loop

> **Core Axiom:** Do not loop on confidence. Loop on evidence.
> **Comprehension Debt Warning:** Keep diffs surgical. If the loop cannot verify progress automatically, stop and ask the human.

---

## 1. Loop Profile

| Dimension               | Specification                                                                                  |
| :---------------------- | :--------------------------------------------------------------------------------------------- |
| **Archetype**           | `code-tdd`                                                                                     |
| **Goal**                | Make the failing test or acceptance check for the stated goal pass, with npm run verify green. |
| **Trigger**             | Failing test, bug report, or new feature specification.                                        |
| **Max Iterations**      | 4 (hard stop)                                                                                  |
| **Detected Standards**  | Tauri v2: React + TypeScript (npm) and Rust (cargo)                                            |
| **AI Context Memory**   | `.ai-context/` (ADRs & Feature Notes)                                                          |
| **Estimated Cost Gate** | Stop early if 3 iterations in a row fail the same check                                        |

---

## 2. The 6 Building Blocks

### 1. Automation (Heartbeat)

- Initiated by: `Failing test, bug report, or new feature specification.`
- Cadence: Discrete step execution.
- LLM / IDE: Agnostic (Compatible with Claude Code, Cursor, Antigravity, OpenCode, Windsurf, Cline, CLI).

### 2. Context (Hot & Warm State)

- Read contract: `LOOP.md`
- Durable AI Context: Inspect `.ai-context/decisions/` and `.ai-context/features/` for past gotchas and decisions.
- Repository standards: Follow `AGENTS.md`.
- Target files: Inspect specific workspace files before making changes.
- Ground rules: Think before coding, surgical edits, simplicity first.

### 3. Action Policy (Boundaries)

- Edit only source code and test files directly related to the issue. Max 50 changed lines per iteration and 200 per loop. No refactoring unrelated code.
- Forbidden: Unprompted refactoring, editing lock files without reason, ignoring test failures.

### 4. Verification Gate (Checker)

- **Primary Verifier:** `scripts/verify.mjs`: frontend and Rust checks pass, and the diff is within 200 lines.
- Verification command:
  ```bash
  npm run verify
  ```
- Pass condition: Clean exit code (0), zero regressions, zero unverified assumptions.

### 5. State Persistence & AI Context

- Progress lives in the working tree (`git diff HEAD`). State the iteration number and gate result in each reply.
- On completion: Learned context promoted to `.ai-context/`.

### 6. Stop Conditions

- **SUCCESS STOP:** Primary verifier passes with zero warnings.
- **FAILURE STOP:** `4` iterations reached without passing verifier.
- **ESCALATION STOP:** Unrecoverable environment/harness error or contradictory requirements detected.

---

## 3. Maker-Checker Execution Protocol

1. **PLAN:** Explicitly state the single next step and what hypothesis it tests.
2. **DO:** Maker applies surgical modification adhering to detected repository standards.
3. **VERIFY:** Checker executes the objective verification command:
   ```bash
   npm run verify
   ```
4. **DECIDE:**
   - If verifier succeeds: Have an independent checker (`loop-checker` in Claude Code) audit the diff, then proceed to step 5. A rejection counts as a failed iteration.
   - If verifier fails: Feed error back into context, increment iteration count, repeat until `4`.
5. **PROMOTE CONTEXT (.ai-context/):**
   - **Architectural Decision (ADR):** If an architectural or design choice was made, record it in `.ai-context/decisions/NNN-<kebab-slug>.md`.
   - **Feature Context Notes:** If feature code/structure was created or modified, update `.ai-context/features/<feature-slug>.md` with components, key flows, and gotchas.
   - Mark task COMPLETE and summarize verified diff + updated context files.

---

## 4. Production Checklist (Before Launching Loop)

- [ ] Has the repository stack been detected or grilled (language, test runner, package manager)?
- [ ] Were existing `.ai-context/` notes and ADRs reviewed before starting?
- [ ] Is "done" completely objective? (No subjective "looks good")
- [ ] Can the agent run the verifier autonomously without human typing?
- [ ] Is the failure stop condition strictly bounded (<= 4 iterations)?
- [ ] Is the action surface restricted to only the necessary files?
