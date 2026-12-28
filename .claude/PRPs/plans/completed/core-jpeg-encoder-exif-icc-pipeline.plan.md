# Plan: Core JPEG Encoder, EXIF & ICC Pipeline

## Summary

Implement the pure-Rust HEIC decoder abstraction (`core::decoder`), EXIF orientation normalizer (`core::exif`), and JPEG encoder + ICC/EXIF metadata + atomic writer pipeline (`core::encoder`) for Phase 2 of the offline HEIC-to-JPG converter. All real-world iPhone conversion pitfalls — sideways portrait double-rotation, washed-out Display P3 colors, and half-written files on failure — are solved and unit-tested deterministically using a `FakeDecoder` without requiring native `libheif` DLLs yet.

## User Story

As an iPhone or iPad user on Windows,
I want converted JPGs to preserve upright portrait orientation, accurate Display P3 colors, and Date Taken EXIF metadata at my chosen quality without ever leaving corrupt partial files,
So that my photos look identical to my iPhone and sort properly in Windows Photos.

## Problem → Solution

`src-tauri/src/core/` currently discovers files (`scanner.rs`) and plans non-overwriting output paths (`paths.rs`), but has no decoding abstraction or JPEG writing pipeline → Add `HeicDecoder` trait (`decoder.rs`), in-place TIFF IFD0 orientation=1 normalizer (`exif.rs`), and `jpeg-encoder` + `img-parts` + atomic sibling-temp writer (`encoder.rs`), cleanly split into two commits under the 200-line `verify.mjs` diff budget.

## Metadata

- **Complexity**: Medium (~325 total lines split cleanly into 2 verified commits: Slice 2A ~165 lines, Slice 2B ~166 lines — each under `MAX_CHANGED_LINES = 200`)
- **Source PRD**: `.claude/PRPs/prds/heic-to-jpg-converter.prd.md`
- **PRD Phase**: Phase 2 — Core JPEG Encoder, EXIF & ICC Pipeline
- **Estimated Files**: 5 code files (`src-tauri/Cargo.toml`, `src-tauri/src/core/mod.rs`, `src-tauri/src/core/decoder.rs`, `src-tauri/src/core/exif.rs`, `src-tauri/src/core/encoder.rs`) + `src-tauri/Cargo.lock` & `THIRD_PARTY_LICENSES.md` (budget-exempt)
- **Human Checkpoint Required**: Yes — adding `jpeg-encoder = "0.6"` and `img-parts = "0.4"` to `src-tauri/Cargo.toml` requires explicit human approval per `AGENTS.md`, plus approval before committing.

---

## UX Design

### Before

N/A — internal pure-Rust core domain modules (no UI or Tauri command changes in Phase 2).

### After

N/A — internal pure-Rust core domain modules. Consumed by Phase 3 (`core::batch`) and Phase 4 (`core::libheif_decoder`).

### Interaction Changes

| Touchpoint | Before | After | Notes |
|---|---|---|---|
| N/A | N/A | N/A | Pure backend domain logic; zero UI changes |

---

## Mandatory Reading

Files that MUST be read before implementing:

| Priority | File | Lines | Why |
|---|---|---|---|
| P0 (critical) | `AGENTS.md` | 1-52 | Pure `core/` rules, no `.unwrap()` outside tests, human approval gate for dependencies |
| P0 (critical) | `src-tauri/src/core/mod.rs` | 1-9 | Core module exports and Tauri-free boundary |
| P0 (critical) | `src-tauri/src/core/scanner.rs` | 1-40 | Existing Rust error & test conventions in `core/` |
| P1 (important) | `src-tauri/Cargo.toml` | 1-22 | `rust-version = "1.77.2"`, existing crates (`walkdir`, `tempfile`) |
| P1 (important) | `scripts/verify.mjs` | 1-46 | `MAX_CHANGED_LINES = 200`, `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings`, `cargo test` |
| P2 (reference) | `.ai-context/features/conversion-core.md` | all | Phase 1 gotchas and conventions |

## External Documentation

| Topic | Source | Key Takeaway |
|---|---|---|
| `jpeg-encoder` v0.6.1 | Context7 `/vstroebel/jpeg-encoder` & `cargo info jpeg-encoder@0.6` | Pure Rust, MSRV `1.61` (compatible with `Cargo.toml` `1.77.2`), license `(MIT OR Apache-2.0) AND IJG`. `Encoder::new(&mut buf, quality).encode(&rgb, width, height, ColorType::Rgb)` writes baseline JPEG; uses 4:2:0 subsampling below quality 90 and 4:4:4 at 90+. |
| `img-parts` v0.4.2 | Verified directly from `img-parts-0.4.2/src/jpeg/{image,segment}.rs` | MSRV `1.63`, license `MIT OR Apache-2.0`. `Jpeg::from_bytes(buf.into())` → `jpeg.set_exif(Some(tiff_bytes.into()))` **automatically prepends `b"Exif\0\0"`** (expects pure TIFF bytes starting with `II\x2A\x00` or `MM\x00\x2A`, max `65,527` bytes) and `jpeg.set_icc_profile(Some(icc_bytes.into()))` automatically splits large ICC profiles across multi-chunk APP2 `ICC_PROFILE\0` segments. |
| HEIF EXIF item layout | ISO/IEC 23008-12 (`libheif` `ImageHandle::metadata`) | HEIF EXIF blocks begin with a 4-byte big-endian `exif_tiff_header_offset` (often `0x00000006` followed by `Exif\0\0` then TIFF `MM\0*`/`II*\0`, or `0x00000000` followed directly by TIFF). Must strip prefix before TIFF parsing and before passing to `img-parts::set_exif`. |

---

## Patterns to Mirror

Code patterns discovered in the codebase. Follow these exactly.

### MODULE_BOUNDARY_PATTERN
```rust
// SOURCE: src-tauri/src/core/mod.rs:1-9
//! Core domain module reserved for the offline HEIC-to-JPG conversion engine.
//!
//! Keep this module free of Tauri runtime dependencies so conversion logic ...

pub mod paths;
pub mod scanner;
```
- Zero `tauri::` imports anywhere in `src-tauri/src/core/`.

### ERROR_HANDLING
```rust
// SOURCE: src-tauri/src/core/paths.rs:11-26
fn normalize_relative_dir(relative_dir: &Path) -> Result<PathBuf, String> {
    // ...
    return Err(format!(
        "Unsafe relative folder: {}",
        relative_dir.display()
    ));
}
```
- Return `Result<T, String>` with plain-language error context.
- Zero `.unwrap()` or `.expect()` outside `#[cfg(test)]`.
- Use checked arithmetic (`checked_add`, `checked_mul`, slice `.get(...)`) when parsing untrusted binary metadata (EXIF bytes).

### TEST_STRUCTURE
```rust
// SOURCE: src-tauri/src/core/paths.rs:106-120
#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::tempdir;

    #[test]
    fn resolves_destinations_and_rejects_traversal() {
        // ...
    }
}
```
- Inline `#[cfg(test)] mod tests` using `tempfile::tempdir()` for isolated filesystem checks.
- Clean under `cargo clippy --all-targets -- -D warnings`.

---

## Files to Change

| File | Action | Justification |
|---|---|---|
| `src-tauri/Cargo.toml` | UPDATE | Add `jpeg-encoder = "0.6"` and `img-parts = "0.4"` *(after human approval)* |
| `src-tauri/Cargo.lock` | UPDATE | Updated automatically by Cargo *(budget-exempt)* |
| `THIRD_PARTY_LICENSES.md` | UPDATE | Document `jpeg-encoder` (`(MIT OR Apache-2.0) AND IJG`) & `img-parts` (`MIT OR Apache-2.0`) *(budget-exempt)* |
| `src-tauri/src/core/mod.rs` | UPDATE | Export `pub mod decoder;`, `pub mod exif;`, `pub mod encoder;` |
| `src-tauri/src/core/decoder.rs` | CREATE | `DecodedImage` struct, `HeicDecoder` trait (`Send + Sync`), and `#[cfg(test)]` `FakeDecoder` |
| `src-tauri/src/core/exif.rs` | CREATE | Pure-Rust `normalize_exif_orientation` (strips HEIF/EXIF prefix, resets TIFF IFD0 tag `0x0112` to `1` for both `II` LE and `MM` BE) + inline unit tests |
| `src-tauri/src/core/encoder.rs` | CREATE | `encode_jpeg`, `write_file_atomic`, `convert_file` + inline unit tests |

## NOT Building

- Real `libheif-rs` decoder or `.heic` test fixtures (Phase 4).
- `rayon` parallel batch runner or `AtomicBool` cancellation (Phase 3).
- Tauri commands (`commands/convert.rs`), plugins, or frontend changes (Phases 5–8).
- Full EXIF tag editing or GPS stripping UI (explicitly out of scope for v1).
- Color-space pixel conversion (Display P3 → sRGB matrix math) — preserving the embedded ICC profile in APP2 is lossless and standard across Windows Photos / browsers.

---

## Step-by-Step Tasks

> **2-Commit Split Discipline (`scripts/verify.mjs` `MAX_CHANGED_LINES = 200`)**:
> Execute in two verified, checker-approved commits:
> - **Commit 2A (~165 lines)**: Tasks 1–3 (`Cargo.toml` + `core/mod.rs` + `core/decoder.rs` + `core/exif.rs`) → `npm run verify` → independent checker → commit.
> - **Commit 2B (~166 lines)**: Task 4 (`core/mod.rs` + `core/encoder.rs`) → `npm run verify` → independent checker → commit.

### Task 1 (Commit 2A): Request Human Approval & Add Crates (`src-tauri/Cargo.toml`)
- **ACTION**: Ask human approval to add `jpeg-encoder = "0.6"` (`(MIT OR Apache-2.0) AND IJG`, MSRV 1.61) and `img-parts = "0.4"` (`MIT OR Apache-2.0`, MSRV 1.63), then update `src-tauri/Cargo.toml` and `THIRD_PARTY_LICENSES.md`.
- **IMPLEMENT**:
  Add under `[dependencies]`:
  ```toml
  img-parts = "0.4"
  jpeg-encoder = "0.6"
  ```
- **MIRROR**: `src-tauri/Cargo.toml:15-19`.
- **IMPORTS**: N/A.
- **GOTCHA**: Pin `jpeg-encoder = "0.6"` (MSRV 1.61) rather than `"0.7"` (MSRV 1.87) so `Cargo.toml`'s `rust-version = "1.77.2"` stays accurate.
- **VALIDATE**: `PATH="$HOME/.cargo/bin:$PATH" cargo check --manifest-path src-tauri/Cargo.toml --all-targets`

### Task 2 (Commit 2A): Create `HeicDecoder` Trait & `FakeDecoder` (`src-tauri/src/core/decoder.rs`)
- **ACTION**: Create `src-tauri/src/core/decoder.rs` and export `pub mod decoder;` in `src-tauri/src/core/mod.rs`.
- **IMPLEMENT**:
  1. Struct:
     ```rust
     #[derive(Debug, Clone, PartialEq, Eq)]
     pub struct DecodedImage {
         pub width: u32,
         pub height: u32,
         /// Interleaved 8-bit RGB bytes (`width * height * 3`).
         pub rgb: Vec<u8>,
         /// Raw EXIF bytes from container (TIFF, `Exif\0\0`+TIFF, or HEIF 4-byte-offset+TIFF).
         pub exif: Option<Vec<u8>>,
         /// Raw ICC color profile bytes (e.g., iPhone Display P3).
         pub icc_profile: Option<Vec<u8>>,
     }
     ```
  2. Trait (requires `Send + Sync` so Phase 3 `rayon` workers can share `&dyn HeicDecoder` across threads!):
     ```rust
     pub trait HeicDecoder: Send + Sync {
         fn decode(&self, path: &Path) -> Result<DecodedImage, String>;
     }
     ```
  3. Test helper (`#[cfg(test)]`):
     ```rust
     #[cfg(test)]
     pub struct FakeDecoder {
         pub result: Result<DecodedImage, String>,
     }

     #[cfg(test)]
     impl HeicDecoder for FakeDecoder {
         fn decode(&self, _path: &Path) -> Result<DecodedImage, String> {
             self.result.clone()
         }
     }
     ```
- **MIRROR**: `src-tauri/src/core/mod.rs` & ADR-002 (`HeicDecoder` trait boundary).
- **IMPORTS**: `std::path::Path`.
- **GOTCHA**: Adding `: Send + Sync` on `HeicDecoder` now avoids a breaking signature refactor in Phase 3 when `rayon` calls `decoder.decode(...)` from worker threads.
- **VALIDATE**: `PATH="$HOME/.cargo/bin:$PATH" cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings`

### Task 3 (Commit 2A): Implement EXIF Orientation Normalizer (`src-tauri/src/core/exif.rs`)
- **ACTION**: Create `src-tauri/src/core/exif.rs` using TDD (write failing tests first, then minimal implementation) and export `pub mod exif;` in `src-tauri/src/core/mod.rs`.
- **IMPLEMENT**:
  1. `pub fn normalize_exif_orientation(raw: &[u8]) -> Option<Vec<u8>>`:
     - Locate TIFF slice via helper `extract_tiff_slice(raw: &[u8]) -> Option<&[u8]>`:
       - If `raw` starts with `b"II\x2A\x00"` or `b"MM\x00\x2A"` → `Some(raw)`
       - Else if `raw.strip_prefix(b"Exif\0\0")` starts with TIFF magic → `Some(stripped)`
       - Else if `raw.len() >= 4`: read big-endian `u32` offset `off`, compute `start = 4usize.checked_add(off as usize)?`, slice `rest = raw.get(start..)?`; accept `rest` or `rest.strip_prefix(b"Exif\0\0")` if it starts with TIFF magic.
       - Otherwise return `None`.
     - Clone `tiff` into `mut out = tiff.to_vec()`.
     - Detect endianness (`let le = out.starts_with(b"II");`).
     - Read IFD0 offset `ifd0 = read_u32(&out, 4, le)? as usize`.
     - If `count = read_u16(&out, ifd0, le)`:
       - For `i in 0..usize::from(count)`:
         - `entry = ifd0.checked_add(2)?.checked_add(i.checked_mul(12)?)?`
         - Break if `entry.checked_add(12)? > out.len()`.
         - Read `tag = read_u16(&out, entry, le)?`, `ty = read_u16(&out, entry + 2, le)?`, `val_count = read_u32(&out, entry + 4, le)?`.
         - If `tag == 0x0112 && ty == 3 && val_count == 1`:
           - Write `1u16` (`1u16.to_le_bytes()` or `1u16.to_be_bytes()`) into `out[entry + 8 .. entry + 10]` and `[0, 0]` into `out[entry + 10 .. entry + 12]`.
     - Return `Some(out)`.
  2. Inline `#[cfg(test)] mod tests`:
     - Big-endian (`MM`) TIFF with HEIF 4-byte offset (`0x00000006`) + `Exif\0\0` + Orientation=6 → stripped to pure `MM\0*` TIFF with Orientation=1, other tags preserved byte-for-byte.
     - Little-endian (`II`) TIFF with `Exif\0\0` prefix + Orientation=8 → stripped to pure `II*\0` TIFF with Orientation=1.
     - Valid TIFF without Orientation tag → preserved unchanged.
     - Corrupt, empty, or truncated EXIF bytes → returns `None` without panicking.
- **MIRROR**: `src-tauri/src/core/paths.rs:106-170` (concise pure helper + inline `mod tests`).
- **IMPORTS**: Standard library only (zero extra crates).
- **GOTCHA**:
  - `img-parts::jpeg::Jpeg::set_exif` prepends `b"Exif\0\0"` itself — `normalize_exif_orientation` MUST return pure TIFF bytes (`II*\0` or `MM\0*`), NOT `Exif\0\0`-prefixed bytes!
  - Always use `.get(..)` and `checked_add` / `checked_mul` so hostile/corrupted EXIF offsets (e.g., `ifd0 = 0xFFFF_FFFF`) never panic or overflow.
  - Run full `npm run verify` + independent loop checker after Task 3, then commit Commit 2A!
- **VALIDATE**: `npm run verify`

### Task 4 (Commit 2B): Implement JPEG Encoder, Metadata Injection & Atomic Writer (`src-tauri/src/core/encoder.rs`)
- **ACTION**: Create `src-tauri/src/core/encoder.rs` using TDD (write failing tests first, then minimal implementation) and export `pub mod encoder;` in `src-tauri/src/core/mod.rs`.
- **IMPLEMENT**:
  1. `pub fn encode_jpeg(image: &DecodedImage, quality: u8) -> Result<Vec<u8>, String>`:
     - Validate `1..=100` quality (`if !(1..=100).contains(&quality)` → `Err`).
     - Validate non-zero dimensions and convert to `u16` (`u16::try_from`), validate `image.rgb.len() == usize::from(w) * usize::from(h) * 3`.
     - Encode baseline RGB JPEG into `Vec<u8>` via `jpeg_encoder::Encoder::new(&mut raw_jpeg, quality).encode(&image.rgb, w, h, ColorType::Rgb)`.
     - If `image.exif.is_some() || image.icc_profile.is_some()`:
       - Parse `let mut jpeg = Jpeg::from_bytes(raw_jpeg.into()).map_err(...)?;`
       - If `let Some(exif) = image.exif.as_deref().and_then(normalize_exif_orientation)`: `jpeg.set_exif(Some(exif.into()));`
       - If `let Some(icc) = image.icc_profile.as_deref().filter(|b| !b.is_empty())`: `jpeg.set_icc_profile(Some(icc.to_vec().into()));`
       - Write back into `Vec<u8>` via `jpeg.encoder().write_to(&mut out)`.
     - Return `Ok(bytes)`.
  2. `pub fn write_file_atomic(dest: &Path, bytes: &[u8]) -> Result<u64, String>`:
     - If `let Some(parent) = dest.parent().filter(|p| !p.as_os_str().is_empty())`: `fs::create_dir_all(parent)`.
     - Build unique sibling temp path using `std::process::id()` + `static TMP_COUNTER: AtomicU64 = AtomicU64::new(0)` in the same parent dir (`format!(".{name}.{pid}.{seq}.tmp")`).
     - Open with `OpenOptions::new().write(true).create_new(true).open(&tmp_path)`.
     - Write + flush inside a scoped block so the `File` handle is **dropped/closed** before `fs::rename(&tmp_path, dest)`.
     - On any error in write/flush/rename, call `let _ = fs::remove_file(&tmp_path);` and return `Err(...)`.
     - Return `Ok(bytes.len() as u64)`.
  3. `pub fn convert_file(decoder: &dyn HeicDecoder, source: &Path, dest: &Path, quality: u8) -> Result<u64, String>`:
     - Calls `decoder.decode(source)?` → `encode_jpeg(&decoded, quality)?` → `write_file_atomic(dest, &bytes)`.
  4. Inline `#[cfg(test)] mod tests`:
     - `encodes_jpeg_with_quality_delta_normalized_exif_and_icc`: verifies JPEG magic (`0xFF, 0xD8`), `quality 95` output larger than `quality 60` on patterned RGB image, `Jpeg::from_bytes` round-trip returns normalized EXIF (Orientation=1, no double `Exif\0\0`) and exact ICC bytes (including multi-chunk >65KB ICC or standard ICC!).
     - `rejects_invalid_quality_and_buffer_size`: rejects `quality = 0`, `quality = 101`, `0×0` dims, and mismatched RGB length.
     - `convert_file_writes_atomically_and_cleans_up_on_error`: uses `FakeDecoder` to write nested destination (`out/Day1/photo.jpg`), verifies file exists & matches written byte count & zero `.tmp` leftovers; also verifies decoder failure and unwritable destination (`dest` is an existing directory) return `Err` with zero `.tmp` leftovers.
- **MIRROR**: `src-tauri/src/core/paths.rs` & `scanner.rs`.
- **IMPORTS**: `std::fs::{self, OpenOptions}`, `std::io::Write`, `std::path::{Path, PathBuf}`, `std::sync::atomic::{AtomicU64, Ordering}`, `img_parts::{jpeg::Jpeg, ImageEXIF, ImageICC}`, `jpeg_encoder::{ColorType, Encoder}`, `crate::core::decoder::{DecodedImage, HeicDecoder}`, `crate::core::exif::normalize_exif_orientation`.
- **GOTCHA**:
  - **Windows rename lock**: You MUST drop/close the `File` handle before calling `fs::rename(&tmp_path, dest)` or Windows returns `ERROR_SHARING_VIOLATION` (`os error 32`)!
  - **Same-volume temp file**: Put `.tmp` inside `dest.parent()`, NEVER in `std::env::temp_dir()`, because `fs::rename` fails across drives (e.g., `C:\Temp` → `D:\Photos`) on Windows!
  - **Oversized EXIF (>65,527 bytes)**: `img-parts`'s `set_exif` silently ignores EXIF > `EXIF_MAX_SIZE` without erroring — safe behavior for rare huge EXIF blocks.
  - **Patterned test image for quality delta**: A solid single-color image compresses identically at quality 60 vs 95; use a smooth gradient + high-frequency RGB pattern (`16×16` or `32×32`) so `q95.len() > q60.len()` is guaranteed deterministically!
- **VALIDATE**: `npm run verify`

### Task 5: Promote Context, Write Report & Archive Plan
- **ACTION**: After both Commit 2A and Commit 2B pass full `npm run verify` and independent loop-checker approval:
  - Update `.ai-context/features/conversion-core.md` with `decoder`, `exif`, and `encoder` flows & gotchas.
  - Write `.claude/PRPs/reports/core-jpeg-encoder-exif-icc-pipeline-report.md`.
  - Mark Phase 2 `complete` in `.claude/PRPs/prds/heic-to-jpg-converter.prd.md`.
  - Archive this plan to `.claude/PRPs/plans/completed/`.
- **VALIDATE**: `npm run verify`

---

## Testing Strategy

### Unit Tests

| Test | Input | Expected Output | Edge Case? |
|---|---|---|---|
| `exif::normalizes_be_heif_prefixed_orientation_to_1` | 4-byte HEIF offset + `Exif\0\0` + `MM\0*` TIFF w/ Orientation=6 + DateTime tag | Pure `MM\0*` TIFF, Orientation=1, DateTime untouched | Yes (real iPhone HEIC format) |
| `exif::normalizes_le_exif_prefixed_orientation_to_1` | `Exif\0\0` + `II*\0` TIFF w/ Orientation=8 | Pure `II*\0` TIFF, Orientation=1 | Yes (little-endian TIFF) |
| `exif::preserves_tiff_without_orientation_and_drops_corrupt` | Valid TIFF w/o `0x0112`, empty `&[]`, truncated bytes, huge offset | Valid unchanged; invalid returns `None` (no panic) | Yes (malformed metadata) |
| `encoder::encodes_jpeg_with_quality_delta_normalized_exif_and_icc` | `32×32` gradient RGB + HEIF EXIF (Orientation=6) + ICC bytes at q=95 vs q=60 | Valid SOI (`FF D8`), `q95.len() > q60.len()`, `img-parts` reads pure TIFF w/ Orientation=1 and exact ICC bytes | Core fidelity test |
| `encoder::rejects_invalid_quality_and_dimensions` | `quality=0`, `quality=101`, `0×10`, wrong `rgb.len()` | `Err(...)` | Yes (boundary validation) |
| `encoder::convert_file_writes_atomically_and_cleans_tmp` | `FakeDecoder` OK to nested dir, `FakeDecoder` Err, and `dest` = existing directory | OK creates parent dirs & JPG w/ 0 `.tmp`; failures return `Err` w/ 0 `.tmp` leftovers | Yes (atomic write & cleanup) |

### Edge Cases Checklist

- [x] Big-endian (`MM`) and little-endian (`II`) TIFF headers
- [x] HEIF 4-byte EXIF offset + `Exif\0\0` double-prefix avoidance (since `img-parts` prepends `Exif\0\0`)
- [x] Malformed / truncated / out-of-bounds EXIF offsets (checked arithmetic, zero panics)
- [x] Invalid quality (`0`, `101`), zero dimensions, mismatched RGB buffer size
- [x] Multi-chunk ICC profile or Display P3 ICC round-trip via `img-parts`
- [x] Nested parent directory auto-creation (`fs::create_dir_all`)
- [x] Closed file handle before `fs::rename` (Windows sharing lock safety) + `.tmp` cleanup on failure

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
EXPECT: `rustfmt` and `clippy+test` pass for `core::exif` and `core::encoder`.

### Full Verification Gate (Each Commit)
```bash
npm run verify
```
EXPECT: Exit code `0` on Commit 2A (<= 200 lines) and Commit 2B (<= 200 lines) — all frontend + backend lanes `[PASS]`.

### Manual Validation
- [ ] Confirm zero `tauri::` imports in `src-tauri/src/core/`.
- [ ] Confirm zero `.unwrap()` / `.expect()` outside `#[cfg(test)]`.
- [ ] Confirm `THIRD_PARTY_LICENSES.md` reflects `jpeg-encoder` and `img-parts`.

---

## Acceptance Criteria

- [ ] Human approval obtained before adding `jpeg-encoder = "0.6"` & `img-parts = "0.4"` to `src-tauri/Cargo.toml` and before committing.
- [ ] `HeicDecoder` trait (`Send + Sync`) and `DecodedImage` defined cleanly in `core::decoder`.
- [ ] `normalize_exif_orientation` strips HEIF/`Exif\0\0` headers and rewrites IFD0 Orientation (`0x0112`) to `1` for both `II` and `MM` TIFF without panicking on corrupt input.
- [ ] `encode_jpeg` produces valid JPEGs with quality control (`1..=100`), normalized EXIF APP1, and ICC APP2 preservation.
- [ ] `write_file_atomic` & `convert_file` write via closed sibling `.tmp` file + rename and clean up `.tmp` on error.
- [ ] Both Commit 2A and Commit 2B pass full `npm run verify` within the 200-line diff budget and pass independent loop-checker review.
- [ ] `.ai-context/features/conversion-core.md`, implementation report, PRD status, and archived plan updated.

## Completion Checklist

- [ ] Code follows discovered patterns (`Result<T, String>`, pure `core/`, inline `mod tests`)
- [ ] Checked arithmetic on all binary EXIF offsets
- [ ] Windows file-handle-drop-before-rename and same-directory temp file respected
- [ ] `THIRD_PARTY_LICENSES.md` updated
- [ ] No unnecessary scope additions (no `libheif-rs`, no `rayon`, no Tauri commands yet)
- [ ] Self-contained — no questions needed during implementation

## Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Double `Exif\0\0` header if `normalize_exif_orientation` leaves prefix on bytes passed to `img-parts::set_exif` | Medium | High | Verified `img-parts-0.4.2` `JpegSegment::new_exif` prepends `EXIF_DATA_PREFIX`; `normalize_exif_orientation` always strips to pure TIFF (`II*\0`/`MM\0*`), verified by `Jpeg::from_bytes` round-trip test |
| Windows `fs::rename` fails with sharing violation if temp `File` still open | Medium | High | Explicitly scope `File` creation/write/flush in `{ ... }` block so handle closes before `fs::rename` |
| Diff budget > 200 lines if all 3 modules committed at once | High | Medium | Pre-planned into two verified commits: Commit 2A (`decoder.rs` + `exif.rs`, ~165 lines) and Commit 2B (`encoder.rs`, ~166 lines) |

## Notes

- **Why `jpeg-encoder = "0.6"` instead of `"0.7"`**: `0.6.1` has MSRV `1.61`, matching `src-tauri/Cargo.toml`'s `rust-version = "1.77.2"`, while `0.7.1` raises MSRV to `1.87`. Both use the exact same `Encoder::new` + `encode` API.
- **Why in-place TIFF IFD0 patch instead of full EXIF serializer**: `kamadak-exif` is read-only; patching tag `0x0112` in-place preserves Apple MakerNotes, DateTimeOriginal, SubSecTime, and GPS tags byte-for-byte with ~45 lines of zero-dependency Rust.
