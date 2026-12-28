# Implementation Report: AI Harness and Loop Engineering Setup

## Summary

The repo now has an operating manual for AI agents, one gate (`npm run verify`), the `/loop-engineering` skill, an independent checker, a format hook, and context notes. The generator skill is removed. Nothing under `src/` or `src-tauri/` changed. Nothing is committed or pushed.

## Assessment vs Reality

| Metric        | Predicted (Plan)        | Actual                                                |
| ------------- | ----------------------- | ----------------------------------------------------- |
| Complexity    | Medium                  | Medium                                                |
| Confidence    | 9/10                    | All tasks done, but review found 5 HIGH gaps in the plan's code |
| Files Changed | 20 created, 2 updated   | 20 created, 2 updated, plus this report               |

## Tasks Completed

| # | Task                              | Status   | Notes                                      |
| - | --------------------------------- | -------- | ------------------------------------------ |
| 1 | Branch and baseline               | Complete | `chore/ai-harness`                         |
| 2 | Run the generator                 | Complete |                                            |
| 3 | Tests for the gate (RED)          | Complete |                                            |
| 4 | The gate (GREEN)                  | Complete | Deviated, see below                        |
| 5 | Fit loop contract and skill       | Complete |                                            |
| 6 | Manual, settings, hook, checker   | Complete | Deviated, see below                        |
| 7 | Context notes and README          | Complete |                                            |
| 8 | Delete the generator              | Complete |                                            |
| 9 | Final gate                        | Complete |                                            |

## Validation Results

| Level           | Status | Notes                                                                  |
| --------------- | ------ | ---------------------------------------------------------------------- |
| Static analysis | Pass   | typecheck, lint, format, rustfmt, clippy                               |
| Unit tests      | Pass   | 11 Vitest (8 for the gate), 2 Rust                                     |
| Build           | Pass   | `npm run build`                                                        |
| Live harness    | Pass   | Hook fired on a real edit; `/loop-engineering` loaded; one red to green loop in a scratch copy; `loop-checker` approved it in a fresh session |
| Failure paths   | Pass   | Six review findings reproduced before the fix and replayed after it    |

`npm run verify` without `--no-budget` fails on this branch: 317 changed lines against a limit of 200. This is expected until the setup is committed.

## Deviations from Plan

A code review after Task 9 found these, and they were fixed:

- The gate did not run `vite build`, so a broken app build passed.
- A test with `.only` hid failing tests.
- Changing a `package.json` script switched a check off. The gate now calls the tools directly.
- Non-ASCII file names and directory symlinks crashed the gate.
- `run_loop.sh` reported success when the worker command failed.
- The Rust format hook failed on a `mod` not yet written.
- Only Markdown and lockfiles are now exempt from the line budget.
- Untracked binary files no longer count toward the budget.
- Lint warnings now fail the gate, and partial runs are marked `[PARTIAL]`.
- `AGENTS.md` now includes the checker step and a working `cargo test` command.

## Known Limits

- The line budget guards against runaway diffs, not against a determined agent. A commit, a `.gitignore` entry, or a `.gitattributes` rule can still hide lines. `AGENTS.md` and `loop-checker` forbid these.
- `loop-checker` has Bash access, so "never edits files" is an instruction, not an enforcement.
- Nothing was run on Windows.
- `.claude/settings.json` allows `npm run verify *` without a prompt, including `--no-budget`.
- `git mv` of a large file counts twice against the budget.

## Removed

`.agents/skills/loop-engineering-generator/`, its link in `.claude/skills/`, and `skills-lock.json`. Source: `hanssagita/agent-skills`, commit `0b4c26596c353991cf240009406b5724715f436e`.

## Next Steps

- [ ] Commit `chore/ai-harness`
- [ ] Restart Claude Code and run `/hooks` and `/agents`
- [ ] Open a pull request so CI runs the Windows job
