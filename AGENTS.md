# Agent Operating Manual

Offline Windows HEIC → JPG desktop app: Tauri v2, React 19 + TypeScript, Rust. This file is the entry point for every AI coding agent (Claude Code, Cursor, Antigravity, Codex, and others).

## Commands

| Need                             | Command                                                                                |
| -------------------------------- | -------------------------------------------------------------------------------------- |
| **Gate: decides "done"**         | `npm run verify`                                                                       |
| Gate, one side only (inner loop) | `npm run verify -- frontend` (or `backend`)                                            |
| One frontend test file           | `npm test -- src/App.test.tsx`                                                         |
| One Rust test                    | `PATH="$HOME/.cargo/bin:$PATH" cargo test --manifest-path src-tauri/Cargo.toml <name>` |
| Run the app                      | `npm run tauri dev`                                                                    |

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

## Design

- `design.md` is the locked design system. Read it before any UI change.
- Colours, fonts, radii, and shadows come from `src/tokens.css`. No literal colours and no default Tailwind palette (`bg-slate-900`).
- Changing an existing screen: follow `design.md`. A new screen or component: use the Hallmark skill (app-screen scope) if it is installed; it reads `design.md`.
- Fonts are bundled. Never add a web font link or any remote asset.
- `npm run verify` runs the design check. Fix findings; do not add a `Hallmark · waive` comment without a human's approval.

## Ask a Human First

- Adding a dependency. Check `THIRD_PARTY_LICENSES.md`; LGPL libraries must be linked dynamically.
- Editing `.github/workflows/`, `src-tauri/tauri.conf.json`, or `src-tauri/capabilities/`.
- Editing what the gate relies on: `scripts/verify.mjs`, `package.json` scripts, lint, format, type, or test config, `.gitignore`, `.gitattributes`, `scripts/vendor/`, or `.claude/`.
- Weakening, skipping, or deleting a test to get a green gate.
- Committing or pushing. A push to `main` builds the Windows installer.

## 🔁 Loop Engineering Protocol (`/loop-engineering`)

Use it for features, bug fixes, and refactors. The contract is `LOOP.md`; the steps are in `.agents/skills/loop-engineering/SKILL.md`.

1. **Plan:** read the matching notes in `.ai-context/`, then state one next action and what it should prove.
2. **Do:** write the failing test first, then the smallest change that passes it (about 50 lines).
3. **Verify:** run `npm run verify`. Only exit code 0 counts as success.
4. **Decide:** green goes to an independent checker (a fresh session, or `loop-checker`), and only its approval goes to step 5. Red or rejected feeds the exact error into the next iteration. After 4 red iterations, stop and hand over to a human.
5. **Promote:** update `.ai-context/features/<feature>.md`. Add an ADR only for a structural decision.
