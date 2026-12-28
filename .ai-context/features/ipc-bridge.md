# Feature: IPC bridge (React ↔ Rust)

<!-- Last updated: 2026-12-28 -->

## Where it lives

- Frontend client: `src/lib/tauri.ts` (tests: `src/lib/tauri.test.ts`)
- Frontend state: `src/hooks/converterState.ts`, `src/hooks/useConverter.ts` (tests: `src/hooks/useConverter.test.ts`)
- Rust commands: `src-tauri/src/commands/` (`health.rs`, `convert.rs`)
- Capabilities: `src-tauri/capabilities/default.json` (`core:default`, `dialog:allow-open`, `opener:allow-reveal-item-in-dir`)
- Registration: `src-tauri/src/lib.rs`
- Tests: `src/App.test.tsx`, inline `mod tests` in each command file

## Key flows

- Health check — button in `src/App.tsx` → `checkBackendHealth()` → `health_check` → status or alert banner.
- Conversion — `scan_inputs(paths)` (`spawn_blocking` → `core::scanner`), `start_conversion(request, onEvent)` (`ConversionState::try_start` + RAII `RunningGuard` moved into `spawn_blocking` → `LibHeifDecoder` + `core::batch::run_batch` streaming `ConversionEvent`), `cancel_conversion()`.

## Adding a command

1. Put the logic in `src-tauri/src/core/` with inline tests.
2. Add a thin `#[tauri::command]` in `src-tauri/src/commands/<name>.rs` and `pub mod <name>;` in `commands/mod.rs`.
3. Register it in `generate_handler![...]` in `src-tauri/src/lib.rs`.
4. Add the interface and wrapper in `src/lib/tauri.ts`. Wrap errors with `{ cause: err }`.
5. Test the UI with `mockIPC`, for both success and failure.

## Conventions / gotchas

- Never grant `opener:default` or `opener:allow-open-url`; only `opener:allow-reveal-item-in-dir` keeps the app 100% offline.
- Keep `let _guard = guard;` inside the `spawn_blocking` closure so `ConversionState`'s `RunningGuard` resets `running` only when the blocking task exits (including on error or panic).
- `rust-version = "1.94"` matches `tauri-plugin-dialog` `2.9.0`.

- A command missing from `generate_handler!` compiles but fails when called.
- `mockIPC` tests do not prove the Rust side matches. Keep a serde test that checks the camelCase keys.
- ESLint fails a rethrown error without `cause` (`preserve-caught-error`).
- `src/test/setup.ts` adds `window.crypto` for jsdom, so Vitest must keep the jsdom environment.

## Related decisions

- [[001-tauri-v2-desktop-stack]] — why there is an IPC boundary
