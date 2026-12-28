# Implementation Report: Core JPEG Encoder, EXIF & ICC Pipeline

## Summary

Implemented Phase 2 of the offline HEIC-to-JPG converter in pure Rust (`src-tauri/src/core/`): `HeicDecoder` trait (`Send + Sync`) and `FakeDecoder` (`decoder.rs`), in-place TIFF IFD0 Orientation=1 normalizer (`exif.rs`), and `jpeg-encoder` + `img-parts` EXIF/ICC embedding + Windows-safe atomic writer (`encoder.rs`). Delivered in two verified, checker-approved commits under the 200-line `scripts/verify.mjs` diff budget.

## Assessment vs Reality

| Metric | Predicted (Plan) | Actual |
|---|---|---|
| Complexity | Medium (2 commits) | Medium (Commit 2A: 181/200 lines; Commit 2B: 196/200 lines) |
| Confidence | 9/10 | 9/10 |
| Files Changed | 5 code + lock/docs | 5 code (`Cargo.toml`, `core/mod.rs`, `core/decoder.rs`, `core/exif.rs`, `core/encoder.rs`) + `Cargo.lock` + docs |

## Tasks Completed

| # | Task | Status | Notes |
|---|---|---|---|
| 1 | Add `jpeg-encoder = "0.6"` & `img-parts = "0.4"` | [done] Complete | Human-approved; MSRV `1.61`/`1.63` compatible with `1.77.2`; `THIRD_PARTY_LICENSES.md` updated |
| 2 | Create `core::decoder` (`HeicDecoder` + `FakeDecoder`) | [done] Complete | `Send + Sync` bound for Phase 3 `rayon` |
| 3 | Implement `core::exif` orientation normalizer | [done] Complete | TDD RED → GREEN; Commit 2A (`fe620b1`) checker-approved |
| 4 | Implement `core::encoder` + atomic writer | [done] Complete | TDD RED → GREEN; fixed clippy precedence & trimmed 10 lines to hit 196/200; Commit 2B checker-approved |
| 5 | Promote context, report & archive plan | [done] Complete | `.ai-context/features/conversion-core.md` updated, PRD Phase 2 marked complete, plan archived |

## Validation Results

| Level | Status | Notes |
|---|---|---|
| Static Analysis | [done] Pass | `rustfmt --check`, `cargo clippy --all-targets -- -D warnings`, `tsc --noEmit`, `eslint --max-warnings 0`, `prettier --check`, Hallmark `sloplint` |
| Unit Tests | [done] Pass | 10/10 Rust tests passing across `commands::health` and `core::{scanner,paths,exif,encoder}` + Vitest passing |
| Build | [done] Pass | `vite build` clean |
| Integration | N/A | Pure core domain modules (real `libheif-rs` arrives in Phase 4) |
| Edge Cases | [done] Pass | BE HEIF offset + `Exif\0\0`, LE `Exif\0\0`, TIFF without orientation, corrupt/empty EXIF, quality delta (`q95 > q60`), ICC round-trip, invalid quality/dims/rgb len, closed-before-rename atomic write & `.tmp` cleanup |

## Files Changed

| File | Action | Notes |
|---|---|---|
| `src-tauri/Cargo.toml` | UPDATED | +2 (`img-parts = "0.4"`, `jpeg-encoder = "0.6"`) |
| `src-tauri/Cargo.lock` | UPDATED | Cargo lock update (budget-exempt) |
| `THIRD_PARTY_LICENSES.md` | UPDATED | +2 (`img-parts`, `jpeg-encoder`) |
| `src-tauri/src/core/mod.rs` | UPDATED | +3 (`pub mod decoder;`, `pub mod encoder;`, `pub mod exif;`) |
| `src-tauri/src/core/decoder.rs` | CREATED | 29 lines (`DecodedImage`, `HeicDecoder`, `FakeDecoder`) |
| `src-tauri/src/core/exif.rs` | CREATED | 147 lines (impl + tests) |
| `src-tauri/src/core/encoder.rs` | CREATED | 195 lines (impl + tests) |

## Deviations from Plan

1. **Short temp filename**: Used `.heic-to-jpg.<pid>.<seq>.tmp` instead of `.<dest_name>.<pid>.<seq>.tmp` so long Windows/Unicode filenames never hit 255-byte component limits.
2. **Test tightening for diff budget**: Used struct update syntax (`..img.clone()`) and `flat_map` RGB generator in `encoder.rs` tests to bring Commit 2B from `203/200` down to `196/200`.

## Issues Encountered

- `clippy::precedence` warning on `y * 7 ^ x * 13` in `encoder.rs` test → parenthesized `(y * 7) ^ (x * 13)`.
- Initial `encoder.rs` draft hit `203/200` changed lines after `cargo fmt` → trimmed test boilerplate to `196/200`.

## Next Steps

- [ ] Run `/ecc-prp-plan .claude/PRPs/prds/heic-to-jpg-converter.prd.md` for **Phase 3: Core Capped Batch Executor & Cancel**.
- [ ] Minor non-blocking polish from checker notes (optional): only remove `tmp_path` after `open()` succeeds in `write_file_atomic`, add explicit `ifd0 = 0xFFFF_FFFF` test in `exif.rs`.
