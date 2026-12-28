# Plan: Real `libheif-rs` Dynamic Decoder & CI Wiring

## Summary

Wire the real offline HEIC/HEIF decoder (`LibHeifDecoder`) behind the `HeicDecoder` trait in `src-tauri/src/core/libheif_decoder.rs` using `libheif-rs` dynamically linked to `libheif` + `libde265` (LGPL-3.0, zero GPL `x265`). Commit tiny real `.heic` test fixtures to prove end-to-end decoding into valid JPGs locally on macOS (`brew install libheif`) and in Windows CI (`vcpkg install "libheif[core,libde265]:x64-windows"` + `VCPKGRS_DYNAMIC=1`), bundle runtime DLLs via Tauri `bundle.resources`, and verify dynamic linkage via MSVC `dumpbin /DEPENDENTS`.

## User Story

As an iPhone or iPad user on a Windows PC without Microsoft's paid HEVC extension,
I want the app to decode real `.heic` and `.heif` photos 100% offline with accurate colors and orientation,
So that my photos convert cleanly on any Windows 10/11 machine immediately after installing.

## Problem → Solution

`src-tauri/src/core/` currently has only `FakeDecoder` in unit tests and Windows CI has no `libheif` DLL setup → Add `LibHeifDecoder` (Unicode-safe `fs::read` + `HeifContext::read_from_bytes`, stride-aware RGB copy, EXIF & ICC extraction) + real `.heic` fixtures + `vcpkg` dynamic DLL bundling and `dumpbin` verification in Windows CI, split into two commits under the 200-line `verify.mjs` diff budget.

## Metadata

- **Complexity**: Medium-Large (native C/C++ dynamic library linking across macOS dev + Windows MSVC CI; split into 2 verified commits: **4A** ~150 lines, **4B** ~80 lines)
- **Source PRD**: `.claude/PRPs/prds/heic-to-jpg-converter.prd.md`
- **PRD Phase**: Phase 4 — Real `libheif-rs` Dynamic Decoder & CI Wiring
- **Estimated Files**: 7 code/config files (`src-tauri/Cargo.toml`, `src-tauri/src/core/mod.rs`, `src-tauri/src/core/libheif_decoder.rs`, `src-tauri/tauri.conf.json`, `.gitignore`, `.github/workflows/ci.yml`, `.github/workflows/build-windows.yml`) + binary fixture (`src-tauri/tests/fixtures/sample.heic`), `src-tauri/resources/LICENSES.md`, `src-tauri/Cargo.lock`, `THIRD_PARTY_LICENSES.md`
- **Human Checkpoint Required**: **YES (multiple guarded surfaces per `AGENTS.md`)**:
  1. Adding `libheif-rs` to `src-tauri/Cargo.toml` (and bumping `rust-version` `1.77.2` → `1.82`)
  2. Installing `libheif` locally on macOS via Homebrew (`brew install libheif`)
  3. Editing `src-tauri/tauri.conf.json`, `.gitignore`, `.github/workflows/ci.yml`, and `.github/workflows/build-windows.yml`
  4. Committing verified slices

---

## UX Design

### Before

N/A — internal Rust decoder implementation and CI/installer packaging (no UI changes in Phase 4).

### After

N/A — internal Rust decoder ready for Phase 5 (`commands/convert.rs`) and Windows NSIS installer bundling `heif.dll` + `libde265.dll` alongside `heic-to-jpg.exe`.

### Interaction Changes

| Touchpoint | Before | After | Notes |
|---|---|---|---|
| N/A | N/A | N/A | Pure backend decoder + CI/NSIS packaging |

---

## Mandatory Reading

Files that MUST be read before implementing:

| Priority | File | Lines | Why |
|---|---|---|---|
| P0 (critical) | `AGENTS.md` | 1-52 | Human-approval gates (`Cargo.toml`, `tauri.conf.json`, `.gitignore`, `.github/workflows/`), LGPL dynamic linking |
| P0 (critical) | `.ai-context/decisions/002-libheif-dynamic-linking.md` | all | Accepted ADR mandating `libheif-rs` dynamic DLL linking behind `HeicDecoder` |
| P0 (critical) | `src-tauri/src/core/decoder.rs` | 1-29 | `DecodedImage` & `HeicDecoder: Send + Sync` contract |
| P1 (important) | `src-tauri/tauri.conf.json` | 1-46 | Existing `bundle` section for adding `resources` |
| P1 (important) | `.github/workflows/ci.yml` & `build-windows.yml` | all | Windows MSVC CI test and NSIS build steps |
| P1 (important) | `THIRD_PARTY_LICENSES.md` | all | LGPL-3.0 checklist (`dumpbin /dependents`, replaceable DLLs, notices) |

## External Documentation

| Topic | Source | Key Takeaway |
|---|---|---|
| `libheif-rs` v3.1.0 | Verified directly from `libheif-rs-3.1.0.crate` (`heif.rs`, `context.rs`, `image_handle.rs`, `image.rs`, `color_profile.rs`) | License `MIT`, MSRV `1.82.0`. Use `default-features = false, features = ["v1_17"]` so bindings work against both `vcpkg` (`>=1.17`) and Homebrew (`1.23.7`). `LibHeif(())` is `Send + Sync` (init once, drop once). `HeifContext::read_from_bytes(&bytes)` avoids Windows ANSI `fopen` Unicode breakage. `planes().interleaved` has `stride >= width * 3` (must strip row padding). `handle.metadata_block_ids(&mut ids, b"Exif")` + `handle.metadata(id)` extracts raw HEIF EXIF. `handle.color_profile_raw().map(\|p\| p.data)` extracts raw ICC bytes. |
| `vcpkg` `libheif` features | vcpkg `libheif` portfile docs | `hevc` feature enables GPL **`x265` encoder**! Use `libheif[core,libde265]:x64-windows` (classic mode) so ONLY LGPL-3.0 `libheif` + `libde265` decoder DLLs are installed — zero GPL `x265` and minimal installer size. Export `VCPKGRS_DYNAMIC=1`. |
| Tauri v2 `bundle.resources` | Context7 `/tauri-apps/tauri-docs` (`resources.mdx`) | Object map `"resources/": ""` in `src-tauri/tauri.conf.json` copies files in `src-tauri/resources/` straight into `$RESOURCE` (the NSIS install root next to `heic-to-jpg.exe` on Windows). Paths resolve relative to `src-tauri/`. |

---

## Patterns to Mirror

Code patterns discovered in the codebase. Follow these exactly.

### TRAIT_IMPLEMENTATION
```rust
// SOURCE: src-tauri/src/core/decoder.rs:3-17
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct DecodedImage {
    pub width: u32,
    pub height: u32,
    pub rgb: Vec<u8>,
    pub exif: Option<Vec<u8>>,
    pub icc_profile: Option<Vec<u8>>,
}

pub trait HeicDecoder: Send + Sync {
    fn decode(&self, path: &Path) -> Result<DecodedImage, String>;
}
```

### ERROR_HANDLING
```rust
// SOURCE: src-tauri/src/core/encoder.rs:36-40
// Return Result<T, String> with plain-language context. Zero .unwrap()/.expect() outside #[cfg(test)].
```

---

## Files to Change

| File | Action | Justification |
|---|---|---|
| `src-tauri/Cargo.toml` | UPDATE | Add `libheif-rs = { version = "3", default-features = false, features = ["v1_17"] }`, bump `rust-version = "1.82"` *(Human checkpoint)* |
| `src-tauri/Cargo.lock` | UPDATE | Updated by Cargo *(budget-exempt)* |
| `src-tauri/src/core/mod.rs` | UPDATE | Export `pub mod libheif_decoder;` |
| `src-tauri/src/core/libheif_decoder.rs` | CREATE | `LibHeifDecoder` impl of `HeicDecoder` + stride-safe RGB copy + EXIF/ICC extraction + real-fixture integration tests |
| `src-tauri/tests/fixtures/sample.heic` | CREATE | Tiny real HEIC fixture (~1–3 KB generated via macOS `sips` for tests; binary file = 0 lines in `verify.mjs`) |
| `src-tauri/resources/LICENSES.md` | CREATE | Bundled LGPL-3.0 + third-party attribution notice shipped in installer (`.md` = budget-exempt; also keeps `src-tauri/resources/` present on macOS/Linux) |
| `.gitignore` | UPDATE | Ignore `src-tauri/resources/*.dll` so CI-copied Windows DLLs are never committed *(Human checkpoint)* |
| `src-tauri/tauri.conf.json` | UPDATE | Add `"resources": { "resources/": "" }` under `"bundle"` *(Human checkpoint)* |
| `.github/workflows/ci.yml` | UPDATE | Install/cache `vcpkg` `libheif[core,libde265]:x64-windows`, set `VCPKGRS_DYNAMIC=1`, add vcpkg `bin` to `PATH` for `cargo test` *(Human checkpoint)* |
| `.github/workflows/build-windows.yml` | UPDATE | Install/cache `vcpkg` `libheif[core,libde265]:x64-windows`, set `VCPKGRS_DYNAMIC=1`, copy `*.dll` to `src-tauri/resources/`, build NSIS, verify `heif.dll` via `dumpbin /DEPENDENTS` *(Human checkpoint)* |
| `THIRD_PARTY_LICENSES.md` | UPDATE | Move `libheif-rs` / `libheif` / `libde265` to Active, check off automated LGPL items *(budget-exempt)* |

## NOT Building

- Tauri commands (`commands/convert.rs`), `tauri-plugin-dialog`, `tauri-plugin-opener` (Phase 5).
- Frontend IPC or UI changes (Phases 6–9).
- Windows WIC fallback decoder (kept easy behind `HeicDecoder` trait if ever needed later).
- Static linking or `embedded-libheif` feature (prohibited by ADR-002 / LGPL-3.0).

---

## Step-by-Step Tasks

> **2-Commit Split Discipline (`scripts/verify.mjs` `MAX_CHANGED_LINES = 200`)**:
> - **Commit 4A (~150 lines)**: Tasks 1–3 (local `brew install libheif`, `Cargo.toml`, `core/mod.rs`, `core/libheif_decoder.rs`, `tests/fixtures/sample.heic`, `THIRD_PARTY_LICENSES.md`) → `npm run verify` → independent checker → commit.
> - **Commit 4B (~80 lines)**: Task 4 (`src-tauri/resources/LICENSES.md`, `.gitignore`, `src-tauri/tauri.conf.json`, `.github/workflows/ci.yml`, `.github/workflows/build-windows.yml`) → `npm run verify` → independent checker → commit.

### Task 1 (Commit 4A): Human Approval, Local `libheif` & `Cargo.toml`
- **ACTION**: Request human approval for: (a) installing `libheif` via Homebrew (`brew install libheif`), (b) adding `libheif-rs` & bumping `rust-version = "1.82"` in `src-tauri/Cargo.toml`, (c) editing `.gitignore`, `tauri.conf.json`, and `.github/workflows/{ci,build-windows}.yml`, and (d) committing Commit 4A & Commit 4B once verified.
- **IMPLEMENT**:
  1. Run `brew install libheif` on macOS and confirm `pkg-config --modversion libheif`.
  2. Update `src-tauri/Cargo.toml`:
     - `rust-version = "1.82"`
     - Under `[dependencies]`: `libheif-rs = { version = "3", default-features = false, features = ["v1_17"] }`
  3. Generate tiny real HEIC fixture `src-tauri/tests/fixtures/sample.heic` (e.g., `17×13` odd-width RGB image via a tiny inline script + macOS `/usr/bin/sips -s format heic` so odd-width **stride stripping** is exercised on real `libheif` output!).
- **MIRROR**: `src-tauri/Cargo.toml:6,15-24`.
- **GOTCHA**:
  - **Odd width (`17×13`) fixture**: Deliberately choose an odd width so `interleaved.stride > width * 3` on SIMD decoders — guarantees our stride-stripping loop is proven by a real test!
  - NEVER enable `embedded-libheif` feature (violates ADR-002 dynamic LGPL linking).
- **VALIDATE**: `pkg-config --modversion libheif && PATH="$HOME/.cargo/bin:$PATH" cargo check --manifest-path src-tauri/Cargo.toml --all-targets`

### Task 2 (Commit 4A): Implement `LibHeifDecoder` & Integration Tests (`src-tauri/src/core/libheif_decoder.rs`)
- **ACTION**: Export `pub mod libheif_decoder;` in `src-tauri/src/core/mod.rs` and create `src-tauri/src/core/libheif_decoder.rs` via TDD (write failing test decoding `sample.heic` first, then implement).
- **IMPLEMENT**:
  1. Struct:
     ```rust
     pub struct LibHeifDecoder {
         lib: LibHeif,
     }

     impl LibHeifDecoder {
         pub fn new() -> Result<Self, String> {
             let lib = LibHeif::new_checked()
                 .map_err(|e| format!("Could not initialize HEIC decoder: {e}"))?;
             Ok(Self { lib })
         }
     }
     ```
  2. `impl HeicDecoder for LibHeifDecoder`:
     - Read bytes with `std::fs::read(path)` (Unicode & long-path safe on Windows!).
     - `HeifContext::read_from_bytes(&bytes).map_err(|e| format!("Could not read HEIC file: {e}"))?`
     - `let handle = ctx.primary_image_handle().map_err(...)?;`
     - Extract optional EXIF:
       ```rust
       let mut exif_ids = [0; 1];
       let exif = if handle.metadata_block_ids(&mut exif_ids, b"Exif") > 0 {
           handle.metadata(exif_ids[0]).ok()
       } else {
           None
       };
       ```
     - Extract optional ICC: `let icc_profile = handle.color_profile_raw().map(|p| p.data).filter(|d| !d.is_empty());`
     - Decode RGB: `let image = self.lib.decode(&handle, ColorSpace::Rgb(RgbChroma::Rgb), None).map_err(...)?;`
     - Extract interleaved plane (`image.planes().interleaved.ok_or_else(...)`) and strip row padding using checked arithmetic (`row_bytes = width * 3`, validate `plane.stride >= row_bytes` and `plane.data.len() >= stride * (height - 1) + row_bytes`):
       - Copy each row `0..height` into tight `rgb: Vec<u8>` of length `width * height * 3`.
     - Return `Ok(DecodedImage { width: plane.width, height: plane.height, rgb, exif, icc_profile })`.
  3. Inline `#[cfg(test)] mod tests`:
     - `decodes_real_heic_fixture_and_converts_to_valid_jpeg`: decodes `concat!(env!("CARGO_MANIFEST_DIR"), "/tests/fixtures/sample.heic")`, checks exact `17×13` dims, tight `rgb.len() == 17 * 13 * 3`, converts via `encoder::convert_file` into `tempdir`, asserts valid JPEG (`0xFF, 0xD8`).
     - `rejects_corrupt_and_missing_files`: passes temp file with `b"not-a-heic"` and missing path → both return `Err(...)` cleanly without panicking.
     - `stride_unpack_strips_row_padding`: pure unit test verifying `unpack_interleaved_rgb` strips extra stride padding bytes accurately and rejects truncated plane buffers.
- **MIRROR**: `src-tauri/src/core/encoder.rs` & `decoder.rs`.
- **IMPORTS**: `std::fs`, `std::path::Path`, `libheif_rs::{ColorSpace, HeifContext, LibHeif, RgbChroma}`, `crate::core::decoder::{DecodedImage, HeicDecoder}`.
- **GOTCHA**:
  - `LibHeif::new_checked()` initializes `libheif` once per decoder instance (never inside `decode()` on `rayon` worker threads).
  - Use `plane.width` and `plane.height` from the **decoded** plane (NOT `handle.width()` before transform!), because `libheif` applies HEIF `irot` 90°/270° rotation during decode which swaps width and height!
  - Check `plane.height == 0 || plane.width == 0` before computing `stride * (height - 1)` to avoid underflow.
- **VALIDATE**: `PATH="$HOME/.cargo/bin:$PATH" cargo fmt --manifest-path src-tauri/Cargo.toml && npm run verify`

### Task 3 (Commit 4A): Audit & Commit 4A
- **ACTION**: Have independent loop checker audit Commit 4A (`Cargo.toml`, `core/mod.rs`, `core/libheif_decoder.rs`, `THIRD_PARTY_LICENSES.md`), then commit Commit 4A.
- **VALIDATE**: `npm run verify` exits `0` (`<= 200` lines).

### Task 4 (Commit 4B): Windows CI `vcpkg` Dynamic DLL Bundling, `dumpbin` Check & `tauri.conf.json`
- **ACTION**: Wire dynamic `libheif` + `libde265` DLLs into Windows CI and NSIS bundle config.
- **IMPLEMENT**:
  1. Create `src-tauri/resources/LICENSES.md` containing third-party license summary + LGPL-3.0 notice & written source offer for `libheif` and `libde265`.
  2. Update `.gitignore`: append `src-tauri/resources/*.dll`.
  3. Update `src-tauri/tauri.conf.json`: inside `"bundle"`, add:
     ```json
     "resources": {
       "resources/": ""
     },
     ```
  4. Update `.github/workflows/ci.yml` (`backend` job on `windows-latest`):
     - Set job `env`: `VCPKGRS_DYNAMIC: 1`, `VCPKG_ROOT: C:\vcpkg`.
     - Add `actions/cache@v4` caching `C:/vcpkg/installed` keyed on `vcpkg-windows-libheif-libde265-v1`.
     - Add step installing `libheif[core,libde265]:x64-windows` (`& "$env:VCPKG_ROOT\vcpkg.exe" install "libheif[core,libde265]:x64-windows"`).
     - Add `C:\vcpkg\installed\x64-windows\bin` to `GITHUB_PATH` so `cargo test` finds `heif.dll` + `libde265.dll` at runtime!
  5. Update `.github/workflows/build-windows.yml` (`build-windows` job on `windows-latest`):
     - Same `env` (`VCPKGRS_DYNAMIC: 1`, `VCPKG_ROOT: C:\vcpkg`), cache, and `vcpkg install "libheif[core,libde265]:x64-windows"`.
     - Copy `C:\vcpkg\installed\x64-windows\bin\*.dll` into `src-tauri/resources/` before `npm run tauri build -- --bundles nsis`.
     - After build, locate MSVC `dumpbin.exe` via `vswhere.exe`, run `dumpbin /DEPENDENTS src-tauri\target\release\heic-to-jpg.exe`, and assert output contains `heif.dll` (proves dynamic LGPL linkage!) and `src-tauri\resources\heif.dll` + `src-tauri\resources\libde265.dll` exist (and zero `x265*.dll` GPL binaries exist!).
- **MIRROR**: `.github/workflows/ci.yml` & `build-windows.yml` existing YAML formatting.
- **GOTCHA**:
  - Adding `C:\vcpkg\installed\x64-windows\bin` to `GITHUB_PATH` in `ci.yml` ensures `cargo test` binaries in `target/debug/deps/` locate `heif.dll` + `libde265.dll` cleanly without copying DLLs into Cargo's dep hash dir!
  - Explicitly verify NO `x265*.dll` is copied into `src-tauri/resources/` so no GPL binary can accidentally slip into the installer.
  - Run `npm run verify` + independent checker → commit Commit 4B!
- **VALIDATE**: `npm run verify`

### Task 5: Promote Context, Write Report & Archive Plan
- **ACTION**:
  - Update `.ai-context/features/conversion-core.md` and `.ai-context/features/windows-packaging.md`.
  - Write `.claude/PRPs/reports/libheif-dynamic-decoder-and-ci-wiring-report.md`.
  - Mark Phase 4 `complete` in `.claude/PRPs/prds/heic-to-jpg-converter.prd.md`.
  - Archive this plan to `.claude/PRPs/plans/completed/`.

---

## Testing Strategy

### Unit & Integration Tests

| Test | Input | Expected Output | Edge Case? |
|---|---|---|---|
| `libheif_decoder::decodes_real_heic_fixture_and_converts_to_valid_jpeg` | Real `17×13` odd-width `.heic` fixture | Decodes exact `17×13` tight RGB, converts to valid JPEG (`FF D8`) | Real codec + odd-width stride padding |
| `libheif_decoder::rejects_corrupt_and_missing_files` | Corrupt text bytes + missing path | Clean `Err(...)`, zero panics | Corrupt/renamed file |
| `libheif_decoder::stride_unpack_strips_row_padding` | Synthetic plane w/ `stride = row_bytes + 5` + truncated plane | Exact packed RGB bytes; truncated returns `Err` | SIMD alignment padding |
| Windows CI `dumpbin /DEPENDENTS` | Release `heic-to-jpg.exe` | Imports `heif.dll`; `heif.dll` & `libde265.dll` present in `resources/`; zero `x265*.dll` | LGPL-3.0 dynamic link proof |

### Edge Cases Checklist

- [x] Odd image width where `interleaved.stride > width * 3`
- [x] Rotated image dimensions read from decoded `plane.width`/`plane.height` (post-`irot`)
- [x] Non-ASCII / Unicode Windows file paths (via `std::fs::read` + `read_from_bytes`)
- [x] Corrupt or truncated HEIC bytes & missing files
- [x] Zero GPL `x265` DLLs (`libheif[core,libde265]:x64-windows`)
- [x] Dynamic LGPL-3.0 linkage verified via `dumpbin /DEPENDENTS`

---

## Validation Commands

### Static Analysis & Local Tests (macOS w/ Homebrew `libheif`)
```bash
npm run verify
```
EXPECT: Exit code `0` on both Commit 4A (`<= 200` lines) and Commit 4B (`<= 200` lines) — `libheif_decoder` real-fixture tests pass locally!

### Windows CI Verification (on push/PR to GitHub)
- `ci.yml` (`Backend Checks (Windows MSVC)`): installs `libheif[core,libde265]:x64-windows` dynamically and passes `cargo clippy` + `cargo test` (real `.heic` decode on Windows!).
- `build-windows.yml` (`Windows NSIS (x64)`): bundles `heif.dll`, `libde265.dll`, and `LICENSES.md`, verifies `dumpbin /DEPENDENTS` imports `heif.dll`, and uploads NSIS installer artifact.

---

## Acceptance Criteria

- [ ] Human approval obtained before `brew install libheif`, `Cargo.toml`, `.gitignore`, `tauri.conf.json`, `.github/workflows/*`, and commits.
- [ ] `LibHeifDecoder` implements `HeicDecoder` (`Send + Sync`), decodes real `.heic` fixture into valid JPEG, preserves EXIF/ICC, strips row stride padding, and uses `fs::read` + `read_from_bytes` for Windows Unicode safety.
- [ ] Windows CI workflows install `libheif[core,libde265]:x64-windows` with `VCPKGRS_DYNAMIC=1`, bundle DLLs via `tauri.conf.json`, and assert `heif.dll` dynamic linkage via `dumpbin /DEPENDENTS`.
- [ ] `src-tauri/resources/LICENSES.md` and `THIRD_PARTY_LICENSES.md` updated with LGPL-3.0 notices.
- [ ] Both Commit 4A and Commit 4B pass full `npm run verify` (`<= 200` lines) and independent loop-checker review.

## Completion Checklist

- [ ] `libheif-rs` uses `default-features = false, features = ["v1_17"]` (no `embedded-libheif`, no `v1_23`-only symbol breaks on `vcpkg`)
- [ ] Zero `tauri::` imports in `src-tauri/src/core/`
- [ ] Zero `.unwrap()` / `.expect()` outside `#[cfg(test)]`
- [ ] `src-tauri/resources/*.dll` ignored in `.gitignore`
- [ ] Context notes, report, PRD status, and archived plan updated

## Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| `vcpkg` `libheif` version on `windows-latest` is older than Homebrew `1.23.7` | High | High | Pin `libheif-rs` feature to `["v1_17"]` (lowest supported version covering all our decode/EXIF/ICC calls) |
| `vcpkg` pulls GPL `x265` encoder DLL by default | High | High | Use `libheif[core,libde265]:x64-windows` (disables default features, installs only LGPL-3.0 `libde265`) and assert zero `x265*.dll` in CI |
| `vcpkg` cache miss makes first Windows CI build slow (~5–8 min) | Medium | Low | Cache `C:/vcpkg/installed` with `actions/cache@v4` so subsequent runs take seconds |
| `libheif-rs` `vcpkg` lookup fails if `VCPKGRS_DYNAMIC=1` is unset | Medium | High | Set `VCPKGRS_DYNAMIC: 1` and `VCPKG_ROOT: C:\vcpkg` at job `env:` level in both Windows workflows |

## Notes

- **MSRV bump (`1.77.2` → `1.82`)**: Both `libheif-rs 2.7` and `3.1` declare `rust-version = "1.82.0"`. Both local dev (`1.101.0`) and CI (`dtolnay/rust-toolchain@stable`) are far ahead of `1.82`.
- **Commit 4B cannot run Windows CI locally on macOS**: Local `npm run verify` validates formatting, JSON validity, and macOS `libheif` tests; Windows `vcpkg` + `dumpbin` + NSIS installer proof runs when pushed to GitHub Actions (tracked in Phase 10 / first push).
