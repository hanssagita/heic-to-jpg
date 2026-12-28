# Implementation Report: Core Capped Batch Executor & Cancel

## Summary

Implemented Phase 3 of the offline HEIC-to-JPG converter in pure Rust (`src-tauri/src/core/batch.rs`): `BatchItemInput`, `ConversionEvent` (`camelCase` tagged enum), `BatchSummary`, `capped_worker_threads`, and `run_batch` using a short-lived `rayon` thread pool capped at `max(1, cores - 1).min(items.len())`, sequential `PathAllocator` pre-allocation, `AtomicBool` cooperative cancellation, and per-item failure isolation. Delivered in two checker-approved commits (3A: impl + `rayon` 187/200 lines; 3B: unit tests 147/200 lines).

## Assessment vs Reality

| Metric | Predicted (Plan) | Actual |
|---|---|---|
| Complexity | Small-Medium (1 commit) | Small-Medium (split into 2 commits after `cargo fmt` expanded `batch.rs` to 313 lines) |
| Confidence | 9/10 | 9/10 (loop checker caught transitive `rayon-core 1.13.0` MSRV 1.80 bump!) |
| Files Changed | 3 code + lock/docs | 3 code (`Cargo.toml`, `core/mod.rs`, `core/batch.rs`) + `Cargo.lock` + `THIRD_PARTY_LICENSES.md` |

## Tasks Completed

| # | Task | Status | Notes |
|---|---|---|---|
| 1 | Add `rayon = "~1.10"` & pin `rayon-core = "=1.12.1"` | [done] Complete | Human-approved; transitive MSRV locked to `1.63` (`<= 1.77.2`); removed duplicate Planned row in `THIRD_PARTY_LICENSES.md` |
| 2 | Export `core::batch` & write failing TDD tests | [done] Complete | RED confirmed before implementation |
| 3 | Implement `capped_worker_threads` & `run_batch` | [done] Complete | Pre-cancel short-circuit + pool built before `Started` event |
| 4 | Independent audit, split commit, promote context | [done] Complete | Checker rejected transitive MSRV → fixed → `VERDICT: APPROVE` |

## Validation Results

| Level | Status | Notes |
|---|---|---|
| Static Analysis | [done] Pass | `rustfmt --check`, `cargo clippy --all-targets -- -D warnings`, `tsc --noEmit`, `eslint --max-warnings 0`, `prettier --check`, Hallmark `sloplint` |
| Unit Tests | [done] Pass | 13/13 Rust tests passing across `commands::health` and `core::{scanner,paths,exif,encoder,batch}` + Vitest passing |
| Build | [done] Pass | `vite build` clean |
| Integration | N/A | Pure core domain module (IPC wiring in Phase 5) |
| Edge Cases | [done] Pass | `0/1/2/4/8` core caps, empty batch, quality `0`, parallel collisions, partial failures (corrupt + traversal), pre-cancel (0 decode calls), mid-batch cancel, `camelCase` JSON keys (`type`, `outputPath`, `outputSizeBytes`) |

## Deviations from Plan

1. **Pinned `rayon-core = "=1.12.1"`**: Loop checker caught that `rayon 1.10.0` pulled `rayon-core 1.13.0` (MSRV `1.80`, exceeding `Cargo.toml`'s `1.77.2`).
2. **Split into 2 commits (3A impl + 3B tests)**: `cargo fmt` expanded `batch.rs` to 313 lines, over the 200-line `scripts/verify.mjs` gate. Split cleanly into 3A (`6145672`, 187/200) and 3B (147/200).
3. **Checker improvements**: Short-circuit pre-cancel before `PathAllocator`/pool creation, and build `ThreadPool` before emitting `ConversionEvent::Started`.

## Next Steps

- [ ] Run `/ecc-prp-plan .claude/PRPs/prds/heic-to-jpg-converter.prd.md` for **Phase 4: Real `libheif-rs` Dynamic Decoder & CI Wiring** *(Human checkpoint: native `libheif-rs`, `tauri.conf.json`, `.github/workflows/`)*.
- [ ] Optional: consider merging or PR'ing `feat/core-path-scanner-collision-engine` after Phase 3 (all pure-core Phases 1–3 are now complete!).
