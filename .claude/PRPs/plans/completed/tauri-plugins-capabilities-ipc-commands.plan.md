# Plan: Tauri Plugins, Capabilities & IPC Commands

## Summary

Expose the completed Rust conversion engine (`core::{scanner, paths, batch, libheif_decoder}`) across the Tauri v2 IPC boundary via thin, non-blocking async commands (`scan_inputs`, `start_conversion`, `cancel_conversion`) with streaming `Channel<ConversionEvent>` progress and race-safe `ConversionState`. Add official `tauri-plugin-dialog` (`v2.9.0`) and `tauri-plugin-opener` (`v2.7.3`) with least-privilege capabilities (`dialog:allow-open`, `opener:allow-reveal-item-in-dir`) ready for Phase 6 frontend wiring.

## User Story

As an iPhone or iPad user on Windows,
I want native Windows file/folder pickers, live streaming conversion progress without freezing the window, clean mid-batch cancel, and one-click Explorer reveal,
So that the desktop app feels fast, native, and completely reliable.

## Problem → Solution

`src-tauri/src/commands/` currently exposes only `health_check`, with no native dialog/opener plugins and no IPC entry points to `core/` → Register `tauri-plugin-dialog` & `tauri-plugin-opener` with least-privilege capabilities, manage `ConversionState` (concurrent-run guard + `AtomicBool` cancel), and expose thin async `scan_inputs`, `start_conversion`, and `cancel_conversion` commands in one verified commit under the 200-line diff budget.

## Metadata

- **Complexity**: Small-Medium (~175 changed lines across 6 code/config files, fits in **1 verified commit** under `MAX_CHANGED_LINES = 200`)
- **Source PRD**: `.claude/PRPs/prds/heic-to-jpg-converter.prd.md`
- **PRD Phase**: Phase 5 — Tauri Plugins, Capabilities & IPC Commands
- **Estimated Files**: 6 code/config files (`src-tauri/Cargo.toml`, `package.json`, `src-tauri/capabilities/default.json`, `src-tauri/src/lib.rs`, `src-tauri/src/commands/mod.rs`, `src-tauri/src/commands/convert.rs`) + lockfiles & license docs (budget-exempt)
- **Human Checkpoint Required**: **YES** (`AGENTS.md`):
  1. Adding `tauri-plugin-dialog = "2"` & `tauri-plugin-opener = "2"` (and bumping `rust-version` `1.82` → `1.94`) to `src-tauri/Cargo.toml`
  2. Adding `@tauri-apps/plugin-dialog` & `@tauri-apps/plugin-opener` to `package.json`
  3. Editing `src-tauri/capabilities/default.json`
  4. Committing verified changes

---

## UX Design

### Before

N/A — backend IPC & plugin capabilities phase (frontend UI still shows Hello World shell until Phases 6–8).

### After

Backend exposes typed IPC commands (`scan_inputs`, `start_conversion`, `cancel_conversion`) and least-privilege native dialog/reveal capabilities ready for `src/lib/tauri.ts` in Phase 6.

### Interaction Changes

| Touchpoint | Before | After | Notes |
|---|---|---|---|
| IPC Commands | `health_check` only | `+ scan_inputs`, `start_conversion`, `cancel_conversion` | Thin async adapters delegating to `core/` |
| Native Plugins | None | `dialog:allow-open`, `opener:allow-reveal-item-in-dir` | Zero web URL permissions (100% offline) |

---

## Mandatory Reading

Files that MUST be read before implementing:

| Priority | File | Lines | Why |
|---|---|---|---|
| P0 (critical) | `AGENTS.md` | 1-52 | Thin `commands/` rule, `camelCase` DTOs, `Result<T, String>`, human gates |
| P0 (critical) | `src-tauri/src/commands/health.rs` | 1-52 | Exact command adapter & inline serde test pattern |
| P0 (critical) | `src-tauri/src/lib.rs` | 1-10 | Plugin registration, `.manage(...)`, and `generate_handler![...]` |
| P0 (critical) | `src-tauri/capabilities/default.json` | 1-7 | Existing window capability schema |
| P1 (important) | `src-tauri/src/core/batch.rs` | 1-70 | `BatchItemInput`, `ConversionEvent`, `BatchSummary`, `run_batch` signature |
| P1 (important) | `.ai-context/features/ipc-bridge.md` | all | Command addition checklist and gotchas |

## External Documentation

| Topic | Source | Key Takeaway |
|---|---|---|
| `tauri-plugin-dialog` v2.9.0 | Context7 `/tauri-apps/plugins-workspace` & `cargo info tauri-plugin-dialog@2` | License `Apache-2.0 OR MIT`, MSRV `1.94`. Register `.plugin(tauri_plugin_dialog::init())`. Capability `"dialog:allow-open"` grants file & folder pickers with least privilege. JS package `@tauri-apps/plugin-dialog@^2.9.0`. |
| `tauri-plugin-opener` v2.7.3 | Context7 `/tauri-apps/plugins-workspace` & `cargo info tauri-plugin-opener@2` | License `Apache-2.0 OR MIT`, MSRV `1.90`. Register `.plugin(tauri_plugin_opener::init())`. Capability `"opener:allow-reveal-item-in-dir"` grants Explorer reveal ONLY (deliberately omits `opener:allow-open-url`). JS package `@tauri-apps/plugin-opener@^2.7.3`. |
| Tauri v2 `Channel` & async `State` | Context7 `/tauri-apps/tauri-docs` (`calling-frontend.mdx`, `state-management.mdx`) | Async commands borrowing `State<'_, T>` must return `Result<_, _>`. `tauri::ipc::Channel<T>` is `Send + Sync + 'static`, so `on_event.send(ev)` can be called directly from `rayon` workers inside `tauri::async_runtime::spawn_blocking`. |

---

## Patterns to Mirror

Code patterns discovered in the codebase. Follow these exactly.

### COMMAND_ADAPTER_PATTERN
```rust
// SOURCE: src-tauri/src/commands/health.rs:3-24
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HealthStatus {
    pub app_name: String,
    pub version: String,
    pub target_os: String,
    pub status: String,
}

#[tauri::command]
pub fn health_check() -> HealthStatus {
    build_health_status()
}
```
- Commands stay thin adapters delegating business logic to `crate::core::*`.
- Every IPC struct uses `#[serde(rename_all = "camelCase")]` with inline serde unit tests.

### LIB_REGISTRATION_PATTERN
```rust
// SOURCE: src-tauri/src/lib.rs:4-10
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![commands::health::health_check])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
```

---

## Files to Change

| File | Action | Justification |
|---|---|---|
| `src-tauri/Cargo.toml` | UPDATE | Add `tauri-plugin-dialog = "2"`, `tauri-plugin-opener = "2"`, bump `rust-version = "1.94"` *(Human checkpoint)* |
| `package.json` | UPDATE | Install `@tauri-apps/plugin-dialog` & `@tauri-apps/plugin-opener` *(Human checkpoint)* |
| `src-tauri/capabilities/default.json` | UPDATE | Grant `"dialog:allow-open"` & `"opener:allow-reveal-item-in-dir"` *(Human checkpoint)* |
| `src-tauri/src/commands/mod.rs` | UPDATE | Export `pub mod convert;` |
| `src-tauri/src/commands/convert.rs` | CREATE | `OutputMode`, `ConvertRequest`, `ConversionState` (+ RAII `RunningGuard`), `to_output_destination`, async `scan_inputs` / `start_conversion` / `cancel_conversion`, inline tests |
| `src-tauri/src/lib.rs` | UPDATE | Register dialog & opener plugins, `.manage(ConversionState::default())`, add 3 commands to `generate_handler!` |
| `THIRD_PARTY_LICENSES.md` & `src-tauri/resources/LICENSES.md` | UPDATE | Record dialog & opener plugins (MIT/Apache-2.0) *(budget-exempt)* |

## NOT Building

- Frontend `src/lib/tauri.ts` wrappers or React state/hooks (Phase 6).
- Any UI components or `src/App.tsx` edits (Phases 7–9).
- `opener:allow-open-url` or `opener:default` permissions (intentionally excluded to enforce 100% offline posture).

---

## Step-by-Step Tasks

> **Diff-Budget Discipline**: Keep `commands/convert.rs` concise (~150–160 lines incl. tests) so all 6 code/config files land in **1 verified commit** under `MAX_CHANGED_LINES = 200`.

### Task 1: Human Approval & Add Tauri Plugins + Capabilities
- **ACTION**: Ask human approval for `Cargo.toml` (`tauri-plugin-dialog = "2"`, `tauri-plugin-opener = "2"`, `rust-version = "1.94"`), `package.json` (`@tauri-apps/plugin-dialog`, `@tauri-apps/plugin-opener`), `src-tauri/capabilities/default.json`, and committing once verified.
- **IMPLEMENT**:
  1. Update `src-tauri/Cargo.toml`:
     - `rust-version = "1.94"`
     - Add `tauri-plugin-dialog = "2"` and `tauri-plugin-opener = "2"` under `[dependencies]`.
  2. Install JS bindings via `npm install @tauri-apps/plugin-dialog @tauri-apps/plugin-opener`.
  3. Update `src-tauri/capabilities/default.json`:
     ```json
     "permissions": [
       "core:default",
       "dialog:allow-open",
       "opener:allow-reveal-item-in-dir"
     ]
     ```
  4. Update `THIRD_PARTY_LICENSES.md` and `src-tauri/resources/LICENSES.md`.
- **MIRROR**: `src-tauri/Cargo.toml` & `src-tauri/capabilities/default.json`.
- **GOTCHA**: Use `"dialog:allow-open"` and `"opener:allow-reveal-item-in-dir"` (NOT `"opener:default"`, which enables `allow-open-url`!). Also avoid `tauri-plugin-dialog = "3"` alpha.
- **VALIDATE**: `PATH="$HOME/.cargo/bin:$PATH" cargo check --manifest-path src-tauri/Cargo.toml --all-targets`

### Task 2: Implement Thin Async Commands & `ConversionState` (`src-tauri/src/commands/convert.rs`)
- **ACTION**: Export `pub mod convert;` in `src-tauri/src/commands/mod.rs` and create `src-tauri/src/commands/convert.rs` using TDD (write failing unit tests first, then minimal implementation).
- **IMPLEMENT**:
  1. IPC DTOs:
     ```rust
     #[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
     #[serde(rename_all = "camelCase")]
     pub enum OutputMode {
         SameFolder,
         CustomFolder,
     }

     #[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
     #[serde(rename_all = "camelCase")]
     pub struct ConvertRequest {
         pub items: Vec<BatchItemInput>,
         pub quality: u8,
         pub output_mode: OutputMode,
         pub custom_output_dir: Option<PathBuf>,
     }
     ```
  2. Pure destination mapper:
     `pub fn to_output_destination(mode: OutputMode, custom_dir: Option<&Path>) -> Result<OutputDestination, String>`:
     - `OutputMode::SameFolder` → `Ok(OutputDestination::SameFolder)`
     - `OutputMode::CustomFolder` → validate `custom_dir` is `Some(p)` with `!p.as_os_str().is_empty()` and non-whitespace string, else `Err("Choose a destination folder first.".to_string())`.
  3. Concurrency & cancel state:
     ```rust
     #[derive(Default)]
     pub struct ConversionState {
         running: Arc<AtomicBool>,
         cancel: Arc<AtomicBool>,
     }
     ```
     - Method `try_start(&self) -> Result<(RunningGuard, Arc<AtomicBool>), String>`:
       - Uses `self.running.compare_exchange(false, true, Ordering::AcqRel, Ordering::Acquire)`; if already running, returns `Err("A conversion is already in progress.".to_string())`.
       - Resets `self.cancel.store(false, Ordering::Release);`.
       - Returns `(RunningGuard(Arc::clone(&self.running)), Arc::clone(&self.cancel))`.
     - `RunningGuard`: `impl Drop` sets `self.0.store(false, Ordering::Release);` so panics or errors never leave `running` stuck `true`!
     - Method `request_cancel(&self)`: `self.cancel.store(true, Ordering::Release);`.
  4. Thin Tauri commands:
     - `#[tauri::command] pub async fn scan_inputs(paths: Vec<PathBuf>) -> Result<ScanResult, String>`: runs `core::scanner::scan_inputs(&paths)` inside `tauri::async_runtime::spawn_blocking`.
     - `#[tauri::command] pub async fn start_conversion(request: ConvertRequest, on_event: Channel<ConversionEvent>, state: State<'_, ConversionState>) -> Result<BatchSummary, String>`:
       - Validates destination via `to_output_destination(request.output_mode, request.custom_output_dir.as_deref())?` BEFORE acquiring `running` lock (or inside guard).
       - Acquires `(guard, cancel) = state.try_start()?`.
       - Moves `guard`, `cancel`, `request`, `destination`, `on_event` into `tauri::async_runtime::spawn_blocking(move || { let _guard = guard; let decoder = LibHeifDecoder::new()?; run_batch(&request.items, &destination, request.quality, &decoder, &cancel, |ev| { let _ = on_event.send(ev); }) })`.
     - `#[tauri::command] pub fn cancel_conversion(state: State<'_, ConversionState>) -> Result<(), String>`: calls `state.request_cancel(); Ok(())`.
  5. Inline `#[cfg(test)] mod tests`:
     - `deserializes_camel_case_convert_request`: parses JS JSON `{ items: [{ id, sourcePath, relativeDir }], quality: 92, outputMode: "customFolder", customOutputDir: "out" }`.
     - `maps_output_modes_and_rejects_empty_custom_dir`: `SameFolder` succeeds even with `None`, `CustomFolder` accepts path, rejects `None`, `""`, and `"   "`.
     - `conversion_state_guards_concurrency_resets_on_drop_and_cancels`: `try_start()` succeeds once, second concurrent `try_start()` fails with `Err`, `request_cancel()` sets cancel flag, dropping `RunningGuard` allows a fresh `try_start()` with reset cancel flag (`false`).
- **MIRROR**: `src-tauri/src/commands/health.rs:3-52`.
- **IMPORTS**: `std::path::{Path, PathBuf}`, `std::sync::{atomic::{AtomicBool, Ordering}, Arc}`, `serde::{Deserialize, Serialize}`, `tauri::{ipc::Channel, State}`, `crate::core::{batch::{run_batch, BatchItemInput, BatchSummary, ConversionEvent}, libheif_decoder::LibHeifDecoder, paths::OutputDestination, scanner::{scan_inputs as scan_core_inputs, ScanResult}}`.
- **GOTCHA**:
  - `let _guard = guard;` inside the `spawn_blocking` closure is REQUIRED so `guard` stays alive until the blocking closure exits (not dropped early before `spawn_blocking` finishes!).
  - Do NOT hold any `Mutex` across `.await` points — `AtomicBool` + `RunningGuard` is lock-free and deadlock-proof.
  - Keep `scan_inputs` command name identical to PRD (`scan_inputs`, `start_conversion`, `cancel_conversion`) and Tauri JS invoke param names camelCase automatically (`paths`, `request`, `onEvent`).
- **VALIDATE**: `PATH="$HOME/.cargo/bin:$PATH" cargo test --manifest-path src-tauri/Cargo.toml commands::convert`

### Task 3: Register Plugins, State & Commands (`src-tauri/src/lib.rs`)
- **ACTION**: Wire `tauri-plugin-dialog`, `tauri-plugin-opener`, `ConversionState`, and the 3 new commands into `src-tauri/src/lib.rs`.
- **IMPLEMENT**:
  ```rust
  pub mod commands;
  pub mod core;

  #[cfg_attr(mobile, tauri::mobile_entry_point)]
  pub fn run() {
      tauri::Builder::default()
          .plugin(tauri_plugin_dialog::init())
          .plugin(tauri_plugin_opener::init())
          .manage(commands::convert::ConversionState::default())
          .invoke_handler(tauri::generate_handler![
              commands::health::health_check,
              commands::convert::scan_inputs,
              commands::convert::start_conversion,
              commands::convert::cancel_conversion,
          ])
          .run(tauri::generate_context!())
          .expect("error while running tauri application");
  }
  ```
- **MIRROR**: `src-tauri/src/lib.rs:1-10` & `.ai-context/features/ipc-bridge.md`.
- **GOTCHA**: Missing any command from `generate_handler![]` compiles fine but fails at runtime when invoked from JS!
- **VALIDATE**: `PATH="$HOME/.cargo/bin:$PATH" cargo fmt --manifest-path src-tauri/Cargo.toml && npm run verify`

### Task 4: Independent Audit, Commit, Promote Context & Archive Plan
- **ACTION**:
  - Verify full `npm run verify` exits `0` (`<= 200` lines).
  - Have independent loop checker audit all changed files.
  - Commit verified work.
  - Update `.ai-context/features/ipc-bridge.md`, write `.claude/PRPs/reports/tauri-plugins-capabilities-ipc-commands-report.md`, mark Phase 5 `complete` in PRD, archive plan to `.claude/PRPs/plans/completed/`.
- **VALIDATE**: `npm run verify`

---

## Testing Strategy

### Unit Tests

| Test | Input | Expected Output | Edge Case? |
|---|---|---|---|
| `commands::convert::deserializes_camel_case_convert_request` | CamelCase JSON with `items`, `quality`, `outputMode`, `customOutputDir` | Exact `ConvertRequest` struct | IPC contract test |
| `commands::convert::maps_output_modes_and_rejects_empty_custom_dir` | `SameFolder` + `None`, `CustomFolder` + `Some("out")`, `None`, `""`, `"   "` | Valid `OutputDestination` or clear `Err` | Yes (missing/blank folder) |
| `commands::convert::conversion_state_guards_concurrency_resets_on_drop_and_cancels` | Concurrent `try_start`, `request_cancel`, drop guard, re-start | Rejects double-run, sets cancel, resets `running` & `cancel` on restart | Yes (concurrency & panic safety) |

### Edge Cases Checklist

- [x] Overlapping `start_conversion` call while batch is running → rejected cleanly
- [x] `RunningGuard` resets `running` on normal return, error return, OR panic inside `spawn_blocking`
- [x] `cancel` flag resets to `false` on each new `start_conversion`
- [x] `CustomFolder` with `None`, empty `""`, or whitespace-only `"   "` rejected cleanly
- [x] `spawn_blocking` join error mapped to `Result<_, String>` (zero `.unwrap()`)
- [x] Least-privilege capabilities: `opener:allow-open-url` NOT granted

---

## Validation Commands

### Full Verification Gate (Decides "Done")
```bash
npm run verify
```
EXPECT: Exit code `0` — `vite build`, `typecheck`, `lint`, `format`, `design`, `vitest`, `rustfmt`, `clippy+test`, and `diff-budget (<= 200 changed lines)` all `[PASS]`.

---

## Acceptance Criteria

- [ ] Human approval obtained before adding plugins, bumping `rust-version = "1.94"`, editing `capabilities/default.json`, and committing.
- [ ] `tauri-plugin-dialog` & `tauri-plugin-opener` registered in `lib.rs` with least-privilege permissions (`dialog:allow-open`, `opener:allow-reveal-item-in-dir`).
- [ ] `scan_inputs`, `start_conversion`, and `cancel_conversion` registered in `generate_handler![]`, executing heavy work in `spawn_blocking`.
- [ ] `ConversionState` prevents overlapping runs, resets on `Drop`, and resets `cancel` cleanly per batch.
- [ ] Full `npm run verify` exits `0` (`<= 200` lines) and passes independent loop-checker review.
- [ ] `.ai-context/features/ipc-bridge.md`, report, PRD status, and archived plan updated.

## Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| `tauri-plugin-dialog` `2.9.0` MSRV `1.94` vs older Rust | Low | Medium | Bump `rust-version = "1.94"` in `Cargo.toml`; local (`1.101.0`) and CI (`stable`) exceed `1.94` |
| `RunningGuard` dropped prematurely before `spawn_blocking` finishes | Medium | High | Explicitly move `guard` into the `spawn_blocking` closure (`let _guard = guard;`) |
| `opener:default` accidentally allows opening external web URLs | Low | Medium | Grant ONLY `opener:allow-reveal-item-in-dir` in `capabilities/default.json` |
