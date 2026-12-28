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
