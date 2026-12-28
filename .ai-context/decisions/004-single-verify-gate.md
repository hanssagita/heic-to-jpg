# ADR 004: One Node script decides whether a loop is done

- Date: 2026-12-28
- Status: Accepted

## Context

The loop needs one objective pass/fail command. `npm run check` covers only the frontend, and `cargo` can resolve to an old Homebrew version on macOS.

## Decision

`npm run verify` runs `scripts/verify.mjs`: the Vite build first, then all frontend and Rust checks at the same time (tools are called directly, not through `package.json` scripts), plus a limit of 200 changed lines against `HEAD` (4 iterations × 50 lines). It puts `~/.cargo/bin` first on `PATH`.

## Alternatives rejected

- The generated `verify_gate.py` — adds Python to a Node and Rust repo, runs one command at a time, and its path check strips the leading dot, so `.ai-context/` notes counted against the limit.
- A Stop hook that runs the gate — would also run on turns that only answer a question.

## Affected files / modules

- `scripts/verify.mjs`, `scripts/run_loop.sh`, `package.json`
