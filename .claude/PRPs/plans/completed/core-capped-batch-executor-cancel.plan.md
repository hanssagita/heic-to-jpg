# Plan: Core Capped Batch Executor & Cancel

## Summary

Implement the pure-Rust parallel batch execution engine (`src-tauri/src/core/batch.rs`) for Phase 3 of the offline HEIC-to-JPG converter. Using a `rayon` thread pool capped at `max(1, logical_cores - 1)`, pre-allocated race-free output paths (`PathAllocator`), `AtomicBool` cooperative cancellation, and typed `camelCase` `ConversionEvent` callbacks, it wires Phase 1 (`paths`) and Phase 2 (`decoder`, `encoder`) into a low-spec-friendly batch runner ready for Phase 5 Tauri IPC streaming.

## User Story

As a Windows laptop user converting a folder of iPhone photos,
I want batch conversion to run fast across multiple cores without freezing my PC, isolate any damaged photo so the rest succeed, and let me cancel cleanly mid-batch,
So that large photo batches feel responsive, predictable, and safe.

## Problem → Solution

`src-tauri/src/core/` can currently scan inputs (`scanner.rs`), allocate non-overwriting output paths (`paths.rs`), and convert a single file (`encoder::convert_file`), but has no parallel batch orchestrator, event protocol, or cancellation → Add `core::batch` with `capped_worker_threads`, `BatchItemInput`, `ConversionEvent`, `BatchSummary`, and `run_batch` in one verified commit under the 200-line diff budget.

## Metadata

- **Complexity**: Small-Medium (~180–190 changed lines across 3 code files, fits in 1 verified commit under `MAX_CHANGED_LINES = 200`)
- **Source PRD**: `.claude/PRPs/prds/heic-to-jpg-converter.prd.md`
- **PRD Phase**: Phase 3 — Core Capped Batch Executor & Cancel
- **Estimated Files**: 3 code files (`src-tauri/Cargo.toml`, `src-tauri/src/core/mod.rs`, `src-tauri/src/core/batch.rs`) + `src-tauri/Cargo.lock` & `THIRD_PARTY_LICENSES.md` (budget-exempt)
- **Human Checkpoint Required**: Yes — adding `rayon = "~1.10"` (`MIT OR Apache-2.0`, MSRV `1.63`) to `src-tauri/Cargo.toml` requires explicit human approval per `AGENTS.md`, plus approval before committing.

---

## UX Design

### Before

N/A — internal pure-Rust core domain module (no UI or Tauri command changes in Phase 3).

### After

N/A — internal pure-Rust core domain module. Consumed directly by Phase 5 (`src-tauri/src/commands/convert.rs`) via `tauri::ipc::Channel<ConversionEvent>`.

### Interaction Changes

| Touchpoint | Before | After | Notes |
|---|---|---|---|
| N/A | N/A | N/A | Pure backend domain logic; zero UI changes |

---

## Mandatory Reading

Files that MUST be read before implementing:

| Priority | File | Lines | Why |
|---|---|---|---|
| P0 (critical) | `AGENTS.md` | 1-52 | Pure `core/` boundary, zero `.unwrap()`, human approval gate for dependencies |
| P0 (critical) | `src-tauri/src/core/paths.rs` | 48-104 | `OutputDestination` and `PathAllocator::allocate_for_source` contract |
| P0 (critical) | `src-tauri/src/core/decoder.rs` | 1-29 | `HeicDecoder: Send + Sync` trait and `FakeDecoder` test helper |
| P0 (critical) | `src-tauri/src/core/encoder.rs` | 93-101 | `convert_file(decoder, source, dest, quality) -> Result<u64, String>` |
| P1 (important) | `src-tauri/Cargo.toml` | 1-25 | `rust-version = "1.77.2"`, existing crates |
| P1 (important) | `.ai-context/features/conversion-core.md` | all | Phase 1 & 2 gotchas, MSRV rules, diff budget rules |

## External Documentation

| Topic | Source | Key Takeaway |
|---|---|---|
| `rayon` v1.10.0 | Context7 `/rayon-rs/rayon` & `cargo info rayon@1.10` | License `MIT OR Apache-2.0`, MSRV `1.63` (compatible with `Cargo.toml` `1.77.2`; note `1.12.0` bumps MSRV to `1.80`, so pin `~1.10`). Build custom capped pool via `ThreadPoolBuilder::new().num_threads(n).build()` and run `par_iter()` inside `pool.install(\|\| ...)`. |
| `std::thread::available_parallelism` | Rust stdlib (since 1.59) | Returns `io::Result<NonZeroUsize>` for logical CPU count without needing an extra `num_cpus` crate. |
| `serde` internally tagged enum `rename_all` | Serde docs | `#[serde(tag = "type", rename_all = "camelCase")]` renames variant tag values (`"itemCompleted"`), NOT struct-variant field names (`output_path`); add `#[serde(rename_all = "camelCase")]` on multi-word struct variants like `ItemCompleted` and verify with a JSON test. |

---

## Patterns to Mirror

Code patterns discovered in the codebase. Follow these exactly.

### IPC_DTO_PATTERN
```rust
// SOURCE: src-tauri/src/core/scanner.rs:8-22
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ScannedPhoto {
    pub source_path: PathBuf,
    pub file_name: String,
    pub size_bytes: u64,
    pub relative_dir: PathBuf,
}
```
- IPC-ready structs & enums derive `Debug, Clone, PartialEq, Eq, Serialize, Deserialize` with `camelCase` serialization verified in unit tests.

### ERROR_HANDLING
```rust
// SOURCE: src-tauri/src/core/encoder.rs:15-18
pub fn encode_jpeg(image: &DecodedImage, quality: u8) -> Result<Vec<u8>, String> {
    if !(1..=100).contains(&quality) {
        return Err(format!("Quality must be between 1 and 100 (got {quality})"));
    }
```
- Validate upfront, return `Result<T, String>`, zero `.unwrap()` / `.expect()` outside `#[cfg(test)]`.
- Isolate per-item errors inside the batch (`ConversionEvent::ItemFailed`) rather than aborting sibling items.

### TEST_STRUCTURE
```rust
// SOURCE: src-tauri/src/core/encoder.rs:105-195
#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::tempdir;
    // Inline unit tests using tempfile::tempdir() and custom HeicDecoder mocks.
}
```

---

## Files to Change

| File | Action | Justification |
|---|---|---|
| `src-tauri/Cargo.toml` | UPDATE | Add `rayon = "~1.10"` (`[dependencies]`) *(after human approval)* |
| `src-tauri/Cargo.lock` | UPDATE | Updated automatically by Cargo *(budget-exempt)* |
| `THIRD_PARTY_LICENSES.md` | UPDATE | Record `rayon` (`MIT OR Apache-2.0`) *(budget-exempt)* |
| `src-tauri/src/core/mod.rs` | UPDATE | Export `pub mod batch;` |
| `src-tauri/src/core/batch.rs` | CREATE | Capped `rayon` batch executor, `ConversionEvent` / `BatchSummary` / `BatchItemInput`, cooperative `AtomicBool` cancel, inline unit tests |

## NOT Building

- Real `libheif-rs` decoder or `.heic` fixtures (Phase 4).
- Tauri commands (`commands/convert.rs`), `tauri::ipc::Channel`, `spawn_blocking`, or managed cancel state (Phase 5).
- Frontend IPC client or UI components (Phases 6–8).
- Retry orchestration logic — the frontend/caller passes only failed items in a new `run_batch` call.

---

## Step-by-Step Tasks

> **Diff-Budget Discipline**: Keep `src-tauri/src/core/batch.rs` concise (~175–185 lines incl. inline tests) so the entire Phase 3 lands in **1 verified commit** safely under `MAX_CHANGED_LINES = 200`.

### Task 1: Request Human Approval & Add `rayon` (`src-tauri/Cargo.toml`)
- **ACTION**: Ask human approval to add `rayon = "~1.10"` (`MIT OR Apache-2.0`, MSRV `1.63`), then update `src-tauri/Cargo.toml` and `THIRD_PARTY_LICENSES.md`.
- **IMPLEMENT**:
  Add under `[dependencies]`:
  ```toml
  rayon = "~1.10"
  ```
- **MIRROR**: `src-tauri/Cargo.toml:15-21`.
- **IMPORTS**: N/A.
- **GOTCHA**: Pin `~1.10` (resolves `1.10.0`, MSRV `1.63`) rather than `"1"` (`1.12.0`, MSRV `1.80`) so `Cargo.toml`'s `rust-version = "1.77.2"` stays valid.
- **VALIDATE**: `PATH="$HOME/.cargo/bin:$PATH" cargo check --manifest-path src-tauri/Cargo.toml --all-targets`

### Task 2: Export `core::batch` & Write Failing TDD Tests (`src-tauri/src/core/batch.rs`)
- **ACTION**: Add `pub mod batch;` to `src-tauri/src/core/mod.rs`, create `src-tauri/src/core/batch.rs` with type definitions + stub `run_batch` + inline unit tests, and confirm tests fail (RED).
- **IMPLEMENT**:
  1. Types:
     - `BatchItemInput { pub id: String, pub source_path: PathBuf, pub relative_dir: PathBuf }` (`#[serde(rename_all = "camelCase")]`)
     - `ConversionEvent` (`#[serde(tag = "type", rename_all = "camelCase")]`):
       - `Started { total: usize }`
       - `ItemStarted { id: String }`
       - `#[serde(rename_all = "camelCase")] ItemCompleted { id: String, output_path: PathBuf, output_size_bytes: u64 }`
       - `ItemFailed { id: String, error: String }`
       - `ItemCancelled { id: String }`
       - `Finished { succeeded: usize, failed: usize, cancelled: usize }`
     - `BatchSummary { pub succeeded: usize, pub failed: usize, pub cancelled: usize }` (`#[serde(rename_all = "camelCase")]`)
  2. Helper: `pub fn capped_worker_threads(logical_cores: usize) -> usize`
  3. Core fn:
     ```rust
     pub fn run_batch<F>(
         items: &[BatchItemInput],
         destination: &OutputDestination,
         quality: u8,
         decoder: &dyn HeicDecoder,
         cancel: &AtomicBool,
         on_event: F,
     ) -> Result<BatchSummary, String>
     where
         F: Fn(ConversionEvent) + Send + Sync,
     ```
- **MIRROR**: `src-tauri/src/core/scanner.rs` (camelCase DTOs) & `encoder.rs` (TDD tests).
- **IMPORTS**: `std::path::PathBuf`, `std::sync::atomic::{AtomicBool, AtomicUsize, Ordering}`, `rayon::prelude::*`, `rayon::ThreadPoolBuilder`, `serde::{Deserialize, Serialize}`, `crate::core::decoder::HeicDecoder`, `crate::core::encoder::convert_file`, `crate::core::paths::{OutputDestination, PathAllocator}`.
- **GOTCHA**: Do NOT forget `#[serde(rename_all = "camelCase")]` directly on the `ItemCompleted` variant — enum-level `rename_all` only renames tag values, not variant fields!
- **VALIDATE**: `PATH="$HOME/.cargo/bin:$PATH" cargo test --manifest-path src-tauri/Cargo.toml core::batch` (expect RED failures).

### Task 3: Implement Capped Parallel Batch Execution & Cancel (`src-tauri/src/core/batch.rs`)
- **ACTION**: Implement `capped_worker_threads` and `run_batch` to turn all tests GREEN.
- **IMPLEMENT**:
  1. `capped_worker_threads(logical_cores: usize) -> usize`: `logical_cores.saturating_sub(1).max(1)`.
  2. Inside `run_batch`:
     - Validate `if !(1..=100).contains(&quality)` → return `Err(...)`.
     - Emit `ConversionEvent::Started { total: items.len() }`.
     - If `items.is_empty()` → emit `Finished { 0, 0, 0 }` and return `Ok(BatchSummary { 0, 0, 0 })`.
     - Pre-allocate output paths sequentially via `PathAllocator::new()` into `planned: Vec<(&BatchItemInput, Result<PathBuf, String>)>` so parallel workers never race on filename collisions and bad paths isolate cleanly to `ItemFailed`.
     - Compute `cores = std::thread::available_parallelism().map(usize::from).unwrap_or(1)`, `threads = capped_worker_threads(cores).min(items.len()).max(1)`.
     - Build `ThreadPoolBuilder::new().num_threads(threads).build().map_err(...)`.
     - Create `AtomicUsize` counters (`succeeded`, `failed`, `cancelled`).
     - Run `pool.install(|| planned.par_iter().for_each(|(item, dest_res)| { ... }))`:
       - If `cancel.load(Ordering::Relaxed)` → increment `cancelled`, emit `ItemCancelled`, return.
       - Emit `ItemStarted`.
       - Match `dest_res`:
         - `Err(e)` → increment `failed`, emit `ItemFailed { id, error: e.clone() }`.
         - `Ok(dest)` → match `convert_file(decoder, &item.source_path, dest, quality)`:
           - `Ok(bytes)` → increment `succeeded`, emit `ItemCompleted { id, output_path: dest.clone(), output_size_bytes: bytes }`.
           - `Err(error)` → increment `failed`, emit `ItemFailed { id, error }`.
     - Load final counts, emit `ConversionEvent::Finished { succeeded, failed, cancelled }`, return `Ok(BatchSummary { succeeded, failed, cancelled })`.
- **MIRROR**: `src-tauri/src/core/encoder.rs` & `paths.rs`.
- **IMPORTS**: Same as Task 2.
- **GOTCHA**:
  - Cap threads to `capped_worker_threads(cores).min(items.len()).max(1)` so a 1-photo conversion doesn't spin up unnecessary OS threads.
  - Because `par_iter()` executes items in parallel, test assertions must not assume strict sequential ordering of `ItemCompleted` events — assert `Started` is first, `Finished` is last, and verify per-id event sets/counts!
  - Use `Mutex<Vec<ConversionEvent>>` inside tests to collect events safely across `rayon` threads.
- **VALIDATE**: `PATH="$HOME/.cargo/bin:$PATH" cargo fmt --manifest-path src-tauri/Cargo.toml && npm run verify`

### Task 4: Independent Audit, Commit, Promote Context & Archive Plan
- **ACTION**:
  - Verify full `npm run verify` exits `0` within `200` lines.
  - Have independent loop checker (`research` subagent) audit `Cargo.toml`, `core/mod.rs`, `core/batch.rs`, `THIRD_PARTY_LICENSES.md`.
  - Commit verified changes (with human approval).
  - Update `.ai-context/features/conversion-core.md`, write `.claude/PRPs/reports/core-capped-batch-executor-cancel-report.md`, mark Phase 3 `complete` in `.claude/PRPs/prds/heic-to-jpg-converter.prd.md`, and move this plan to `.claude/PRPs/plans/completed/`.
- **VALIDATE**: `npm run verify`

---

## Testing Strategy

### Unit Tests

| Test | Input | Expected Output | Edge Case? |
|---|---|---|---|
| `batch::caps_worker_threads_for_low_spec_pcs` | `0, 1, 2, 4, 8` logical cores | `1, 1, 1, 3, 7` | Yes (low-spec 1–2 core PCs) |
| `batch::runs_parallel_batch_isolates_failures_and_handles_collisions` | 3 items: 2 valid with colliding stems (`a/IMG.HEIC`, `b/IMG.HEIC`) + 1 failing decode + 1 unsafe `relative_dir` | `succeeded == 2`, `failed == 2`, `cancelled == 0`; 2 distinct non-overwritten JPGs on disk; `Started` first, `Finished` last; camelCase JSON check on `ItemCompleted` | Core batch + collision + failure isolation |
| `batch::honors_pre_cancel_and_mid_batch_cancel` | Pre-set `AtomicBool(true)` on 2 items + mid-batch cancel flipped on first completion (using 1-item-at-a-time or callback flip) | Pre-cancelled: `cancelled == 2`, 0 decoder calls, 0 files written; mid-batch cancel leaves completed JPG intact and cancels remaining | Yes (cancellation safety) |
| `batch::handles_empty_batch_and_invalid_quality` | `items = []` and `quality = 0` | Empty returns `0/0/0` + `Started`/`Finished`; `quality = 0` returns `Err` | Yes (boundary validation) |

### Edge Cases Checklist

- [x] `0`, `1`, `2` logical CPU cores (never builds a 0-thread `rayon` pool)
- [x] Empty batch (`items.is_empty()`)
- [x] Invalid quality (`0` or `101`) rejected before starting pool
- [x] Colliding stems in the same parallel batch (`IMG.jpg` + `IMG (1).jpg`, zero race)
- [x] Partial failure isolation (1 corrupt decode + 1 traversal path do not abort valid items)
- [x] Pre-cancel (`cancel = true` before start) skips decode completely
- [x] Mid-batch cancel preserves completed files and cancels remaining unstarted items
- [x] Internally tagged `ConversionEvent::ItemCompleted` serializes `type: "itemCompleted"`, `outputPath`, `outputSizeBytes` (no snake_case keys)

---

## Validation Commands

### Static Analysis
```bash
PATH="$HOME/.cargo/bin:$PATH" cargo fmt --manifest-path src-tauri/Cargo.toml --check && \
PATH="$HOME/.cargo/bin:$PATH" cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings
```
EXPECT: Zero formatting diffs, zero clippy warnings.

### Unit Tests (Targeted)
```bash
npm run verify -- backend
```
EXPECT: `rustfmt` and `clippy+test` pass with all `core::batch` tests green.

### Full Verification Gate (Decides "Done")
```bash
npm run verify
```
EXPECT: Exit code `0` — all frontend + backend lanes and `diff-budget (<= 200 changed lines)` `[PASS]`.

---

## Acceptance Criteria

- [ ] Human approval obtained before adding `rayon = "~1.10"` and before committing.
- [ ] `capped_worker_threads` implements `max(1, cores - 1)` safely for all inputs.
- [ ] `run_batch` pre-allocates unique paths via `PathAllocator`, runs on a capped `rayon` pool, isolates per-item failures, honors `AtomicBool` cancellation, and emits `Started`, per-item, and `Finished` events.
- [ ] `ConversionEvent` serializes with `camelCase` variant tags AND `camelCase` fields (verified by unit test).
- [ ] Zero `tauri::` imports and zero `.unwrap()`/`.expect()` outside `#[cfg(test)]`.
- [ ] Full `npm run verify` exits `0` within the 200-line diff budget and passes independent loop-checker review.
- [ ] `.ai-context/features/conversion-core.md`, report, PRD status, and archived plan updated.

## Completion Checklist

- [ ] Code follows discovered patterns (`core/` boundary, `Result<T, String>`, `camelCase` DTOs, inline `mod tests`)
- [ ] MSRV `1.77.2` respected (`rayon = "~1.10"`, no post-1.77 std APIs)
- [ ] `THIRD_PARTY_LICENSES.md` updated with `rayon`
- [ ] No unnecessary scope additions (no `libheif-rs`, no Tauri commands/plugins yet)
- [ ] Self-contained — no questions needed during implementation

## Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| `serde` enum `rename_all` misses struct-variant field names (`output_path`) | Medium | High | Put `#[serde(rename_all = "camelCase")]` explicitly on `ItemCompleted` and assert JSON keys in unit test |
| Flaky mid-batch cancel test under multi-threaded `rayon` scheduling | Medium | Medium | Test deterministic pre-cancel (`AtomicBool::new(true)` → 0 decode calls) plus deterministic mid-batch cancel where decoder sets `cancel = true` after decoding first item and asserts `succeeded >= 1 && succeeded + cancelled == total` (or sequential-via-1-core / barrier) |
| Diff budget > 200 lines | Low | Medium | Single cohesive `batch.rs` (~175 lines incl. tests) + 2 lines in `Cargo.toml`/`mod.rs` stays comfortably under 200 |

## Notes

- **Why `rayon = "~1.10"`**: `1.10.0` keeps MSRV at `1.63` (matching `Cargo.toml`'s `rust-version = "1.77.2"`), while `1.12.0` raises MSRV to `1.80`.
- **Thread-pool lifetime**: Building a short-lived `ThreadPool` per batch cleanly drops worker threads once conversion finishes, keeping idle RAM low on low-spec Windows laptops when the user leaves the app open!
