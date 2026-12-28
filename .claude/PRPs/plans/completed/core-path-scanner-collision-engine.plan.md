# Plan: Core Path, Scanner & Collision Engine

## Summary

Implement the pure-Rust input scanner (`src-tauri/src/core/scanner.rs`) and non-overwriting output path allocator (`src-tauri/src/core/paths.rs`) for Phase 1 of the offline HEIC-to-JPG converter. Together these modules recursively discover `.heic`/`.heif` files across dropped files and folders (ignoring `.MOV`/`.AAE`/`.JPG` sidecars), deduplicate overlapping paths, mirror subfolder layouts for custom destinations, and pre-allocate race-free unique `.jpg` filenames (`photo (1).jpg`) before parallel conversion runs.

## User Story

As an iPhone or iPad user on Windows,
I want the app to scan dropped photos and nested folders cleanly while never overwriting existing JPGs,
So that all my HEIC photos are safely queued and organized without manual sorting or data loss.

## Problem → Solution

`src-tauri/src/core/mod.rs` is currently an empty placeholder with no file discovery or destination planning → Add pure, Tauri-free `core::scanner` and `core::paths` modules with deterministic sorting, case-insensitive extension/collision handling, path-traversal guards, and full inline `cargo test` coverage.

## Metadata

- **Complexity**: Small-Medium (~170–185 changed lines across 4 files, within `scripts/verify.mjs` 200-line diff budget)
- **Source PRD**: `.claude/PRPs/prds/heic-to-jpg-converter.prd.md`
- **PRD Phase**: Phase 1 — Core Path, Scanner & Collision Engine
- **Estimated Files**: 4 (`src-tauri/Cargo.toml`, `src-tauri/src/core/mod.rs`, `src-tauri/src/core/scanner.rs`, `src-tauri/src/core/paths.rs`) + `src-tauri/Cargo.lock` (auto-updated, budget-exempt) & `THIRD_PARTY_LICENSES.md` (optional doc update, budget-exempt)
- **Human Checkpoint Required**: Yes — adding `walkdir` (`[dependencies]`) and `tempfile` (`[dev-dependencies]`) to `src-tauri/Cargo.toml` requires explicit human approval per `AGENTS.md`.

---

## UX Design

### Before

N/A — internal pure-Rust core domain module (no UI or Tauri command changes in Phase 1).

### After

N/A — internal pure-Rust core domain module. Consumed by Phase 3 (`core::batch`) and Phase 5 (`commands::convert`).

### Interaction Changes

| Touchpoint | Before | After | Notes |
|---|---|---|---|
| N/A | N/A | N/A | Pure backend domain logic; zero UI changes |

---

## Mandatory Reading

Files that MUST be read before implementing:

| Priority | File | Lines | Why |
|---|---|---|---|
| P0 (critical) | `AGENTS.md` | 1-52 | Architecture rules, human-approval gate for dependencies, `npm run verify` gate |
| P0 (critical) | `src-tauri/src/core/mod.rs` | 1-6 | Pure-Rust domain boundary (zero Tauri runtime dependency) |
| P0 (critical) | `src-tauri/src/commands/health.rs` | 1-52 | Exact Rust DTO (`#[serde(rename_all = "camelCase")]`), error, and inline `#[cfg(test)] mod tests` conventions |
| P1 (important) | `src-tauri/Cargo.toml` | 1-18 | Rust edition (`2021`), MSRV (`1.77.2`), existing dependencies |
| P1 (important) | `scripts/verify.mjs` | 1-46 | `MAX_CHANGED_LINES = 200` diff budget, `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings`, `cargo test` |
| P2 (reference) | `THIRD_PARTY_LICENSES.md` | 1-40 | License compliance rules for newly added crates |

## External Documentation

| Topic | Source | Key Takeaway |
|---|---|---|
| `walkdir` v2 recursive traversal | Context7 `/burntsushi/walkdir` | `WalkDir::new(dir).follow_links(false).sort_by_file_name()` gives deterministic lexicographical order and prevents symlink cycles; `entry.file_type().is_file()` avoids extra syscalls; unreadable entries yield `Err` per-item and should be skipped rather than aborting the batch. |
| `tempfile` v3 test directories | `crates.io/crates/tempfile` | `tempfile::tempdir()` creates OS-isolated temporary directories cleaned up automatically on `Drop` (even on test panic), avoiding flakiness and boilerplate. |

---

## Patterns to Mirror

Code patterns discovered in the codebase. Follow these exactly.

### NAMING_CONVENTION
```rust
// SOURCE: src-tauri/src/commands/health.rs:3-10
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HealthStatus {
    pub app_name: String,
    pub version: String,
    pub target_os: String,
    pub status: String,
}
```
- Files & modules: `snake_case` (`scanner.rs`, `paths.rs`).
- Structs & enums: `PascalCase` (`ScannedPhoto`, `ScanResult`, `OutputDestination`, `PathAllocator`).
- Functions & fields: `snake_case`, with `#[serde(rename_all = "camelCase")]` on IPC-ready structs.

### ERROR_HANDLING
```rust
// SOURCE: AGENTS.md:21 & docs/architecture.md:26
// Rust commands and fallible domain helpers return Result<T, String>.
// Never call .unwrap() or .expect() on runtime or user input.
```
- Return `Result<T, String>` with clear, plain-language error messages for invalid user/runtime inputs (e.g., missing top-level input path, path without filename/parent, unsafe `relative_dir` traversal).
- `.expect(...)` is allowed **only** inside `#[cfg(test)] mod tests`.

### LOGGING_PATTERN
```rust
// SOURCE: src-tauri/src/lib.rs:1-10 & src-tauri/src/commands/health.rs:1-25
// No logging framework is configured in core/. Pure functions return structured data
// (e.g., skipped_count) or Result<T, String> instead of printing to stdout/stderr.
```

### MODULE_BOUNDARY_PATTERN
```rust
// SOURCE: src-tauri/src/core/mod.rs:1-6
//! Core domain module reserved for the offline HEIC-to-JPG conversion engine.
//!
//! Keep this module free of Tauri runtime dependencies so conversion logic
//! (such as the planned `HeicDecoder` trait, `libheif-rs` dynamic wrapper,
//! JPEG encoding, EXIF preservation, and capped `rayon` batch execution)
//! can be unit-tested quickly with `cargo test`.
```
- Zero `tauri::` imports inside `src-tauri/src/core/`.

### TEST_STRUCTURE
```rust
// SOURCE: src-tauri/src/commands/health.rs:26-52
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn health_status_serializes_with_camel_case_keys() {
        let result = build_health_status();
        let json = serde_json::to_value(&result).expect("HealthStatus should serialize to JSON");

        assert_eq!(json["appName"], "heic-to-jpg");
        assert!(json.get("app_name").is_none());
    }
}
```
- Inline `#[cfg(test)] mod tests` at the bottom of each module.
- Test camelCase serialization keys explicitly on `Serialize` structs.
- Tests must pass `cargo clippy --all-targets -- -D warnings` (no unused variables/imports or pedantic clippy warnings inside tests either).

---

## Files to Change

| File | Action | Justification |
|---|---|---|
| `src-tauri/Cargo.toml` | UPDATE | Add `walkdir = "2"` (`[dependencies]`) and `tempfile = "3"` (`[dev-dependencies]`) *(after human approval)* |
| `src-tauri/Cargo.lock` | UPDATE | Updated automatically by Cargo when adding crates *(exempt from verify diff budget)* |
| `src-tauri/src/core/mod.rs` | UPDATE | Export `pub mod paths;` and `pub mod scanner;` |
| `src-tauri/src/core/scanner.rs` | CREATE | Recursive `.heic`/`.heif` file & folder discovery, extension filter, dedupe, `relative_dir` tracking, inline unit tests |
| `src-tauri/src/core/paths.rs` | CREATE | `OutputDestination`, traversal-safe `resolve_output_dir`, case-insensitive race-free `PathAllocator` (`photo (1).jpg`), inline unit tests |
| `THIRD_PARTY_LICENSES.md` | UPDATE | Record `walkdir` (MIT/Unlicense) & `tempfile` (MIT/Apache-2.0) *(optional, `.md` is exempt from diff budget)* |

## NOT Building

- HEIC decoding, `libheif-rs`, or `HeicDecoder` trait (Phase 2 & Phase 4).
- JPEG encoding, EXIF/ICC handling, or atomic file writing (Phase 2).
- `rayon` parallel execution or `AtomicBool` cancellation (Phase 3).
- Tauri commands (`commands/convert.rs`), plugins (`dialog`/`opener`), or any frontend changes (Phases 5–8).
- Creating destination directories on disk inside `paths.rs` — `paths.rs` is pure path calculation/allocation; directory creation (`fs::create_dir_all`) happens during actual write in Phase 2/3.

---

## Step-by-Step Tasks

> **Diff-Budget Discipline**: `scripts/verify.mjs` enforces `MAX_CHANGED_LINES <= 200` against `HEAD` (excluding `Cargo.lock` and `*.md`). Keep `scanner.rs` (~85 lines incl. tests) and `paths.rs` (~90 lines incl. tests) concise and surgical so the entire Phase 1 stays under 190 changed lines.

### Task 1: Request Human Approval & Add Crates (`src-tauri/Cargo.toml`)
- **ACTION**: Ask human approval to add `walkdir = "2"` (MIT/Unlicense) and dev-dependency `tempfile = "3"` (MIT/Apache-2.0), then update `src-tauri/Cargo.toml` and `THIRD_PARTY_LICENSES.md`.
- **IMPLEMENT**:
  Add under `[dependencies]`:
  ```toml
  walkdir = "2"
  ```
  Add new section at bottom of `src-tauri/Cargo.toml`:
  ```toml
  [dev-dependencies]
  tempfile = "3"
  ```
- **MIRROR**: `src-tauri/Cargo.toml:15-18` (major-version shorthand `"2"`, `"3"` matching `tauri = "2"`, `serde = "1"`).
- **IMPORTS**: N/A (Cargo manifest).
- **GOTCHA**: Never add dependencies without asking a human first (`AGENTS.md`). Also confirm `cargo check` resolves cleanly with `rust-version = "1.77.2"`.
- **VALIDATE**: `PATH="$HOME/.cargo/bin:$PATH" cargo check --manifest-path src-tauri/Cargo.toml --all-targets`

### Task 2: Export Core Submodules (`src-tauri/src/core/mod.rs`)
- **ACTION**: Declare `paths` and `scanner` modules inside `src-tauri/src/core/mod.rs`.
- **IMPLEMENT**:
  Keep the existing module doc comment and append:
  ```rust
  pub mod paths;
  pub mod scanner;
  ```
- **MIRROR**: `src-tauri/src/commands/mod.rs:1` (`pub mod health;`).
- **IMPORTS**: None.
- **GOTCHA**: Declare modules alongside creating the files so `cargo check` compiles immediately.
- **VALIDATE**: `PATH="$HOME/.cargo/bin:$PATH" cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings`

### Task 3: Implement Recursive HEIC Scanner (`src-tauri/src/core/scanner.rs`)
- **ACTION**: Create `src-tauri/src/core/scanner.rs` using TDD (write failing inline unit tests first, then minimal implementation).
- **IMPLEMENT**:
  1. Types (with `#[serde(rename_all = "camelCase")]`):
     - `ScannedPhoto { pub source_path: PathBuf, pub file_name: String, pub size_bytes: u64, pub relative_dir: PathBuf }`
     - `ScanResult { pub items: Vec<ScannedPhoto>, pub skipped_count: usize }`
  2. Helper: `pub fn is_supported_heic(path: &Path) -> bool`
     - Returns `true` iff `path.extension().and_then(|e| e.to_str())` matches `"heic"` or `"heif"` via `eq_ignore_ascii_case`.
  3. Core function: `pub fn scan_inputs(inputs: &[PathBuf]) -> Result<ScanResult, String>`
     - Maintain `seen: HashSet<PathBuf>` keyed by `fs::canonicalize(path).unwrap_or_else(|_| path.to_path_buf())` (on Windows/macOS, canonicalization resolves symlinks and relative segments; also normalize key consistently if needed).
     - For each `input` in `inputs`:
       - Call `fs::metadata(input)` → if `Err(e)`, return `Err(format!("Could not read {}: {e}", input.display()))`.
       - If `meta.is_file()`:
         - Check `is_supported_heic(input)`. If false → `skipped_count += 1`, continue.
         - Dedupe with `seen`; if newly inserted, extract `file_name` (`input.file_name()`), push `ScannedPhoto` with `size_bytes: meta.len()` and `relative_dir: PathBuf::new()`.
       - If `meta.is_dir()`:
         - Iterate `WalkDir::new(input).follow_links(false).sort_by_file_name()`.
         - On `Err(_)` → `skipped_count += 1`, continue (gracefully skip unreadable subdirectories/files).
         - If `!entry.file_type().is_file()` → continue.
         - If `!is_supported_heic(entry.path())` → `skipped_count += 1`, continue.
         - Dedupe with `seen`; if newly inserted, compute `relative_dir = entry.path().parent().and_then(|p| p.strip_prefix(input).ok()).map(Path::to_path_buf).unwrap_or_default()`, read `size_bytes` via `entry.metadata().map(|m| m.len()).unwrap_or(0)`, push `ScannedPhoto`.
  4. Inline `#[cfg(test)] mod tests` covering:
     - Case-insensitive extensions (`.HEIC`, `.heic`, `.Heif`, `.HEIF`) accepted; `.MOV`, `.AAE`, `.JPG`, extensionless files counted in `skipped_count`.
     - Recursive subfolder walk sets `relative_dir` accurately (empty for root-level files, `Day1/Beach` for nested files) and sorts deterministically.
     - Overlapping inputs (passing a folder plus a file already inside that folder) deduplicates without double-counting.
     - Missing top-level input returns `Err`.
     - Empty directory returns `items: []`, `skipped_count: 0`.
     - `ScanResult` & `ScannedPhoto` serialize with `camelCase` JSON keys (`sourcePath`, `fileName`, `sizeBytes`, `relativeDir`, `skippedCount`).
- **MIRROR**: `src-tauri/src/commands/health.rs:3-52` (derive macros, camelCase serde test, pure functions).
- **IMPORTS**: `std::collections::HashSet`, `std::fs`, `std::path::{Path, PathBuf}`, `serde::{Deserialize, Serialize}`, `walkdir::WalkDir`.
- **GOTCHA**:
  - Do NOT follow symlinks (`follow_links(false)`) to prevent infinite directory loops.
  - Use `entry.file_type().is_file()` rather than `entry.path().is_file()` (avoids extra syscall and treats symlinks safely).
  - Never use `.unwrap()` outside `#[cfg(test)]`.
  - Keep `relative_dir` relative to the dropped folder itself (e.g., `Day1` inside `Trip/Day1/a.HEIC`), avoiding double-nesting when users pick a custom output folder like `Trip JPG`.
- **VALIDATE**: `PATH="$HOME/.cargo/bin:$PATH" cargo test --manifest-path src-tauri/Cargo.toml core::scanner`

### Task 4: Implement Destination Resolver & Race-Free Collision Allocator (`src-tauri/src/core/paths.rs`)
- **ACTION**: Create `src-tauri/src/core/paths.rs` using TDD (write failing inline unit tests first, then minimal implementation).
- **IMPLEMENT**:
  1. Type:
     ```rust
     #[derive(Debug, Clone, PartialEq, Eq)]
     pub enum OutputDestination {
         SameFolder,
         CustomFolder(PathBuf),
     }
     ```
  2. Validation helper (private): `validate_relative_dir(relative_dir: &Path) -> Result<(), String>`
     - Iterate `relative_dir.components()`: reject `Component::ParentDir`, `Component::RootDir`, and `Component::Prefix(_)` with clear `Err` (prevents path traversal outside `CustomFolder`).
  3. Function: `pub fn resolve_output_dir(source_path: &Path, relative_dir: &Path, destination: &OutputDestination) -> Result<PathBuf, String>`
     - `OutputDestination::SameFolder` → `source_path.parent().filter(|p| !p.as_os_str().is_empty()).map(Path::to_path_buf).ok_or_else(...)`.
     - `OutputDestination::CustomFolder(root)` → validate `relative_dir`; if empty return `Ok(root.clone())`, else `Ok(root.join(relative_dir))`.
  4. Struct: `#[derive(Debug, Default)] pub struct PathAllocator { reserved: HashSet<String> }`
     - `pub fn new() -> Self`
     - `pub fn reserve(&mut self, output_dir: &Path, stem: &str) -> PathBuf`
       - Checks `format!("{stem}.jpg")`, then `format!("{stem} (1).jpg")`, `format!("{stem} (2).jpg")`, ...
       - Key for `self.reserved` is `candidate.to_string_lossy().to_lowercase()` (case-insensitive collision safety for Windows NTFS & macOS APFS!).
       - Accepts first candidate where `!self.reserved.contains(&key) && !candidate.exists()`, inserts `key`, returns `candidate`.
     - `pub fn allocate_for_source(&mut self, source_path: &Path, relative_dir: &Path, destination: &OutputDestination) -> Result<PathBuf, String>`
       - Extracts `stem = source_path.file_stem().and_then(|s| s.to_str()).filter(|s| !s.is_empty()).ok_or_else(...)` (or `to_string_lossy()` so non-UTF8 OS names never fail needlessly).
       - Calls `resolve_output_dir(...)` then `self.reserve(&dir, &stem)`.
  5. Inline `#[cfg(test)] mod tests` covering:
     - `SameFolder` resolves next to original file and swaps extension to `.jpg`.
     - `CustomFolder` with empty `relative_dir` writes directly in custom root; with nested `relative_dir` mirrors subfolders (`custom/Day1/IMG_001.jpg`).
     - Rejects traversal `relative_dir` (`../escape`, `/abs/path`).
     - Existing `IMG_001.jpg` on disk → allocates `IMG_001 (1).jpg`; existing `IMG_001.jpg` + `IMG_001 (1).jpg` → allocates `IMG_001 (2).jpg`.
     - In-batch collision (two queued items targeting same folder with same stem, including case-only variants `IMG_001.HEIC` and `img_001.HEIC`) → allocates `IMG_001.jpg` and `img_001 (1).jpg` without colliding.
     - Unicode & space filenames (`Liburan Bali 2026/foto pantai.HEIC`) handled cleanly.
- **MIRROR**: `src-tauri/src/commands/health.rs:26-52` (inline `mod tests`, pure functions, `Result<T, String>`).
- **IMPORTS**: `std::collections::HashSet`, `std::path::{Component, Path, PathBuf}`.
- **GOTCHA**:
  - Windows NTFS is case-insensitive (`IMG_001.jpg` == `img_001.jpg`); normalizing the `reserved` key with `.to_lowercase()` catches case-only collisions even when tests run on case-sensitive Linux CI!
  - `Path::new("file.heic").parent()` returns `Some(Path::new(""))` (empty path, not `None`) — check `!p.as_os_str().is_empty()` or handle appropriately so `SameFolder` on a bare filename doesn't silently write to current working directory unexpectedly (return `Err` if no parent directory exists).
  - Never use `.unwrap()` in non-test code.
- **VALIDATE**: `PATH="$HOME/.cargo/bin:$PATH" cargo test --manifest-path src-tauri/Cargo.toml core::paths`

### Task 5: Run Full Gate & Promote Context
- **ACTION**: Run `npm run verify`, inspect changed line count against the 200-line budget, and create/update `.ai-context/features/conversion-core.md` after checker sign-off.
- **IMPLEMENT**:
  - Run `npm run verify` (validates `vite build`, frontend lanes, `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings`, `cargo test`, and `diff-budget <= 200`).
  - Document `core::scanner` & `core::paths` conventions/gotchas in `.ai-context/features/conversion-core.md` (`.md` exempt from diff budget).
- **MIRROR**: `.ai-context/features/ipc-bridge.md` format.
- **IMPORTS**: N/A.
- **GOTCHA**: Remember `npm run verify -- backend` is only for the inner loop; ONLY full `npm run verify` (exit 0) decides "done".
- **VALIDATE**: `npm run verify`

---

## Testing Strategy

### Unit Tests

| Test | Input | Expected Output | Edge Case? |
|---|---|---|---|
| `scanner::accepts_heic_and_heif_case_insensitively` | `.HEIC`, `.heic`, `.Heif`, `.HEIF`, `.MOV`, `.AAE`, `.JPG`, no ext | 4 items sorted, `skipped_count == 4` | Yes (mixed iPhone Live Photo folder) |
| `scanner::walks_subfolders_and_tracks_relative_dir` | Nested `root/a.HEIC`, `root/Day1/b.heic`, `root/Day1/Beach/c.HEIF` | `relative_dir` = `""`, `"Day1"`, `"Day1/Beach"` | Yes (nested folders) |
| `scanner::deduplicates_overlapping_file_and_folder` | `[dir, dir/a.HEIC]` | 1 unique item, not duplicated | Yes (overlapping drop) |
| `scanner::returns_empty_for_empty_folder` | Empty temp dir | `items: []`, `skipped_count: 0` | Yes (empty input) |
| `scanner::errors_on_missing_input_path` | Non-existent path | `Err(...)` with path message | Yes (invalid path) |
| `scanner::serializes_camel_case_json` | `ScanResult` | JSON keys `items`, `skippedCount`, `sourcePath`, `fileName`, `sizeBytes`, `relativeDir` | Contract test |
| `paths::resolves_same_folder_destination` | `/photos/IMG_1.HEIC`, `SameFolder` | `/photos/IMG_1.jpg` | Base case |
| `paths::mirrors_subfolders_in_custom_folder` | `relative_dir = "Day1/Beach"`, `CustomFolder(out)` | `out/Day1/Beach/IMG_1.jpg` | Base case |
| `paths::rejects_path_traversal_in_relative_dir` | `relative_dir = "../escape"` and `"/etc"` | `Err(...)` | Yes (security) |
| `paths::auto_renames_existing_disk_collisions` | `IMG_1.jpg` & `IMG_1 (1).jpg` exist on disk | Allocates `IMG_1 (2).jpg` | Yes (never overwrite) |
| `paths::avoids_in_batch_and_case_only_collisions` | `IMG_1.HEIC` + `img_1.HEIC` into same custom dir | `IMG_1.jpg` then `img_1 (1).jpg` | Yes (Windows NTFS + parallel safety) |
| `paths::handles_unicode_and_spaces` | `Liburan Bali 2026/foto pantai.HEIC` | `.../foto pantai.jpg` | Yes (Unicode/spaces) |

### Edge Cases Checklist

- [x] Empty input (`inputs: &[]` and empty folder)
- [x] Mixed iPhone folder (`.MOV`, `.AAE`, `.JPG`, hidden/extensionless files)
- [x] Overlapping file + parent folder drop (deduplication)
- [x] Path traversal attempts (`..`, absolute `relative_dir`)
- [x] Pre-existing files on disk + multi-collision (`(1)`, `(2)`)
- [x] In-batch case-only collisions (`IMG_1` vs `img_1`) for Windows NTFS safety
- [x] Non-ASCII / Unicode paths and spaces
- [x] Missing top-level input path & unreadable entries during walk

---

## Validation Commands

### Static Analysis
```bash
PATH="$HOME/.cargo/bin:$PATH" cargo fmt --manifest-path src-tauri/Cargo.toml --check && \
PATH="$HOME/.cargo/bin:$PATH" cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings
```
EXPECT: Zero formatting diffs, zero clippy warnings.

### Unit Tests (Targeted Inner Loop)
```bash
npm run verify -- backend
```
EXPECT: `rustfmt` and `clippy+test` pass with all `core::scanner` and `core::paths` tests green.

### Full Verification Gate (Decides "Done")
```bash
npm run verify
```
EXPECT: Exit code `0` — `vite build`, `typecheck`, `lint`, `format`, `design`, `vitest`, `rustfmt`, `clippy+test`, and `diff-budget (<= 200 changed lines)` all `[PASS]`.

### Manual Validation
- [ ] Confirm `git diff --stat` touches only `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock`, `src-tauri/src/core/*`, and docs (`.md`).
- [ ] Confirm zero `tauri::` imports exist anywhere under `src-tauri/src/core/`.

---

## Acceptance Criteria

- [ ] Human approval obtained before adding `walkdir` & `tempfile` to `src-tauri/Cargo.toml`.
- [ ] All tasks completed cleanly via TDD (tests written first).
- [ ] `core::scanner` recursively finds `.heic`/`.heif` (case-insensitive), skips non-HEIC files, deduplicates paths, and tracks `relative_dir`.
- [ ] `core::paths` resolves `SameFolder` and mirrored `CustomFolder`, rejects path traversal, and allocates race-free, case-insensitive non-overwriting `.jpg` paths.
- [ ] Zero `.unwrap()` calls in non-test Rust code.
- [ ] Full `npm run verify` exits `0` within the 200-line diff budget.
- [ ] `.ai-context/features/conversion-core.md` updated and Phase 1 marked complete in PRD after verification.

## Completion Checklist

- [ ] Code follows discovered patterns (`camelCase` serde, `Result<T, String>`, inline `mod tests`, pure `core/`)
- [ ] Error handling matches codebase style
- [ ] Tests cover all unit & edge cases listed above
- [ ] No hardcoded paths or OS-specific path separators (`/` vs `\`) — uses `Path` / `PathBuf::join`
- [ ] `THIRD_PARTY_LICENSES.md` updated with `walkdir` & `tempfile`
- [ ] No unnecessary scope additions (decoder/encoder/batch/IPC untouched)
- [ ] Self-contained — no questions needed during implementation

## Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Total changed lines exceed `MAX_CHANGED_LINES = 200` in `scripts/verify.mjs` | Medium | Medium | Keep implementation concise (~90 lines) and tests focused (~85 lines); if needed, split `scanner.rs` and `paths.rs` into two sequential verified commits |
| `fs::canonicalize` on Windows prepends `\\?\` verbatim prefix while `strip_prefix` runs on original `Path` | Medium | High | Use canonicalized path **only** as the `seen` dedupe key; keep original `entry.path()` for `strip_prefix(input)` and `ScannedPhoto.source_path` |
| Case-only filename collisions on Windows NTFS (`IMG_1.HEIC` & `img_1.HEIC`) | Low | Medium | Normalize `PathAllocator.reserved` keys with `.to_lowercase()` so collisions are caught on every OS |

## Notes

- **Canonicalize gotcha**: On Windows, `std::fs::canonicalize` returns UNC verbatim paths (`\\?\C:\...`). Storing the original `entry.path().to_path_buf()` in `ScannedPhoto.source_path` keeps paths readable for UI display and consistent with `strip_prefix(input)`, while using canonicalized paths solely for `HashSet` deduplication avoids duplicates cleanly.
- **Parallel follow-up**: Once Phase 1 is committed (or in parallel on a separate branch/loop), Phase 2 (`Core JPEG Encoder, EXIF & ICC Pipeline`) has zero file overlap with `scanner.rs` and `paths.rs`.
