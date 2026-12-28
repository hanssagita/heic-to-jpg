# Implementation Report: Core Path, Scanner & Collision Engine

## Summary

Implemented Phase 1 of the offline HEIC-to-JPG converter in pure Rust (`src-tauri/src/core/`): recursive `.heic`/`.heif` input discovery with deduplication and deterministic sorting (`scanner.rs`), plus traversal-safe destination resolution and case-insensitive, race-free output collision allocation (`paths.rs`). Split into two sequential commits to honor the 200-line `scripts/verify.mjs` loop diff budget, with independent loop-checker review approving both modules.

## Assessment vs Reality

| Metric | Predicted (Plan) | Actual |
|---|---|---|
| Complexity | Small-Medium | Small-Medium (split into 2 verified commits under 200-line gate) |
| Confidence | 9/10 | 9/10 (loop-checker caught real Linux/ext4 case-sensitivity + `.` normalization edge cases) |
| Files Changed | 4 code + lock/docs | 5 code (`Cargo.toml`, `core/mod.rs`, `core/scanner.rs`, `core/paths.rs`, plus `Cargo.lock`) + docs |

## Tasks Completed

| # | Task | Status | Notes |
|---|---|---|---|
| 1 | Add `walkdir = "2"` & `tempfile = "3"` | [done] Complete | Human-approved; `THIRD_PARTY_LICENSES.md` updated |
| 2 | Export `core::scanner` & `core::paths` | [done] Complete | Exported sequentially across split commits |
| 3 | Implement `src-tauri/src/core/scanner.rs` | [done] Complete | TDD RED → GREEN; added `source_path` tie-breaker per checker |
| 4 | Implement `src-tauri/src/core/paths.rs` | [done] Complete | TDD RED → GREEN; upgraded to `seed_dir` + `normalize_relative_dir` per checker |
| 5 | Full gate & promote context | [done] Complete | Both commits passed full `npm run verify`; `.ai-context/features/conversion-core.md` added |

## Validation Results

| Level | Status | Notes |
|---|---|---|
| Static Analysis | [done] Pass | `rustfmt --check`, `cargo clippy --all-targets -- -D warnings`, `tsc --noEmit`, `eslint --max-warnings 0`, `prettier --check`, Hallmark `sloplint` |
| Unit Tests | [done] Pass | Commit 1 (`scanner.rs`) & Commit 2 (`paths.rs`) pass all Rust tests + existing Vitest suite |
| Build | [done] Pass | `vite build` passes on both commits |
| Integration | N/A | Pure core domain modules (no Tauri runtime wiring yet) |
| Edge Cases | [done] Pass | Empty folder, missing input, `.MOV`/`.AAE`/`.JPG`, nested folders, overlap dedupe, traversal (`..`, `/etc`, `./`), disk/in-batch/case-only collisions (cross-OS), Unicode/spaces |

## Files Changed

| File | Action | Notes |
|---|---|---|
| `src-tauri/Cargo.toml` | UPDATED | +4 (`walkdir = "2"`, `[dev-dependencies] tempfile = "3"`) |
| `src-tauri/Cargo.lock` | UPDATED | Cargo dependency lock update (budget-exempt) |
| `THIRD_PARTY_LICENSES.md` | UPDATED | +2 (`walkdir`, `tempfile`) |
| `src-tauri/src/core/mod.rs` | UPDATED | +3 (`pub mod paths;`, `pub mod scanner;`) |
| `src-tauri/src/core/scanner.rs` | CREATED | 170 lines (impl + tests) |
| `src-tauri/src/core/paths.rs` | CREATED | 174 lines (impl + tests) |
| `.ai-context/features/conversion-core.md` | CREATED | Durable context & gotchas |

## Deviations from Plan

1. **Split into two commits**: Combined `scanner.rs` + `paths.rs` exceeded `MAX_CHANGED_LINES = 200` (329 lines). With human approval, split into Commit 1 (`c182284`, 176/200 lines) and Commit 2 (`paths.rs`, 175/200 lines).
2. **Deterministic sort instead of `WalkDir::sort_by_file_name()`**: `WalkDir`'s ASCII depth-first comparator placed `Day1/Beach/c.Heif` ahead of root `a.HEIC`. Sorting `items` by `(relative_dir, file_name, source_path)` yields predictable folder-first order across OSes.
3. **Cross-OS case-insensitive disk collision seeding**: Checker caught that `candidate.exists()` fails on case-sensitive Linux ext4 when testing `IMG_1.jpg` vs `img_1.HEIC`. `PathAllocator::seed_dir` loads existing filenames lowercased once per folder.
4. **`normalize_relative_dir` strips `Component::CurDir` (`.`)**: Checker caught that `./Day1` and `Day1` produced different reservation keys. Rebuilding `PathBuf` from `Component::Normal` closes the bypass.

## Issues Encountered

- Initial TDD test run caught `WalkDir::sort_by_file_name()` ASCII depth-first ordering mismatch → fixed with `items.sort_by(...)`.
- Independent loop checker initially returned `VERDICT: REJECT` with 2 real bugs (`paths.rs` Linux case-sensitivity & `.` normalization) + 1 tie-breaker → all 3 fixed and re-approved (`VERDICT: APPROVE`).

## Tests Written

| Test File | Tests | Coverage |
|---|---|---|
| `src-tauri/src/core/scanner.rs` | 1 comprehensive test (`filters_heic_heif_recursively_dedupes_and_handles_edge_cases`) | Empty dir, missing input, `.HEIC`/`.heic`/`.Heif`/`.HEIF` vs `.MOV`/`.AAE`/`.JPG`/noext, nested `relative_dir`, overlap dedupe, size bytes, camelCase JSON serialization |
| `src-tauri/src/core/paths.rs` | 2 tests (`resolves_destinations_and_rejects_traversal`, `avoids_disk_in_batch_case_and_unicode_collisions`) | `SameFolder`, bare filename error, flat & mirrored `CustomFolder`, `./` normalization, `../` & `/etc` rejection, disk collisions, in-batch case-only collisions, Unicode/spaces |

## Next Steps

- [ ] Run `/ecc-prp-plan .claude/PRPs/prds/heic-to-jpg-converter.prd.md` for **Phase 2: Core JPEG Encoder, EXIF & ICC Pipeline**.
- [ ] Optional follow-up: add symlink-skip unit test in `scanner.rs`.
