# Feature: Conversion core (scanner, paths, decoder, EXIF, encoder)

<!-- Last updated: 2026-12-28 -->

## Where it lives

- Module exports: `src-tauri/src/core/mod.rs`
- Recursive HEIC scanner: `src-tauri/src/core/scanner.rs`
- Output resolver & collision allocator: `src-tauri/src/core/paths.rs`
- Decoder trait & test mock: `src-tauri/src/core/decoder.rs`
- EXIF orientation normalizer: `src-tauri/src/core/exif.rs`
- JPEG encoder, metadata injection & atomic writer: `src-tauri/src/core/encoder.rs`
- Capped parallel batch executor & cancel: `src-tauri/src/core/batch.rs`
- Real `libheif-rs` dynamic decoder: `src-tauri/src/core/libheif_decoder.rs`
- Odd-width (`17×13`) real HEIC test fixture: `src-tauri/tests/fixtures/sample.heic`

## Key flows

- `scan_inputs(&[PathBuf])` → walks files/folders recursively (`follow_links(false)`), filters `.heic`/`.heif` (ASCII case-insensitive), counts skipped non-HEIC files and unreadable walk entries, deduplicates overlapping paths, sorts by `(relative_dir, file_name, source_path)`.
- `resolve_output_dir(source, relative_dir, dest)` → `SameFolder` next to original or `CustomFolder` mirroring normalized `relative_dir`.
- `PathAllocator::allocate_for_source(...)` → seeds existing filenames in each `output_dir` once (`read_dir`, lowercased), reserves `stem.jpg`, `stem (1).jpg`, etc., preventing disk and in-batch collisions across case-insensitive and case-sensitive filesystems.
- `convert_file(decoder, source, dest, quality)` → `decoder.decode(source)` → `encode_jpeg(&decoded, quality)` (with `normalize_exif_orientation` + `img-parts` EXIF APP1 / ICC APP2) → `write_file_atomic(dest, &bytes)`.
- `run_batch(items, dest, quality, decoder, cancel, on_event)` → validates quality, short-circuits empty/pre-cancel, builds short-lived `rayon` pool capped at `max(1, cores - 1).min(items.len())`, pre-allocates unique output paths sequentially, runs `par_iter()` isolating per-item errors (`ItemFailed`) and checking `cancel` (`Acquire`), emits `Started` → per-item events → `Finished`.
- `LibHeifDecoder::new()` → initializes `LibHeif::new_checked()` once; `decode()` reads bytes via `std::fs::read` + `HeifContext::read_from_bytes`, extracts EXIF + ICC, decodes RGB, and strips row stride padding using post-`irot` `plane.width`/`plane.height`.

## Conventions / gotchas

- Zero `tauri::` imports inside `src-tauri/src/core/`; all fallible functions return `Result<T, String>` with no `.unwrap()`/`.expect()` outside `#[cfg(test)]`.
- MSRV is `1.82` (`src-tauri/Cargo.toml`, bumped for `libheif-rs 3.1.0`). Keep `jpeg-encoder = "0.6"`, `rayon = "~1.10"`, `rayon-core = "=1.12.1"`, and `libheif-rs = { version = "3", default-features = false, features = ["v1_17"] }` (never `embedded-libheif`).
- Local macOS dev requires `brew install libheif` (currently `1.23.7`). Windows uses `vcpkg install "libheif[core,libde265]:x64-windows"` with `VCPKGRS_DYNAMIC=1`.
- On `serde` internally tagged enums (`#[serde(tag = "type", rename_all = "camelCase")]`), variant-level `#[serde(rename_all = "camelCase")]` is ALSO required on struct variants with multi-word fields (like `ConversionEvent::ItemCompleted`).
- Build the `rayon::ThreadPool` before emitting `ConversionEvent::Started` so a pool-build failure never leaves an unmatched `Started`. Short-circuit pre-cancel before `PathAllocator` to skip unnecessary `fs::read_dir` calls.
- `img-parts` `JpegSegment::new_exif` prepends `Exif\0\0` automatically; `normalize_exif_orientation` strips HEIF 4-byte offsets and/or `Exif\0\0` to pure TIFF (`II*\0`/`MM\0*`) and resets IFD0 tag `0x0112` to `1` in-place using checked arithmetic.
- `write_file_atomic` writes to a short unique sibling `.heic-to-jpg.<pid>.<seq>.tmp` in the same parent directory (avoiding cross-volume rename errors and 255-byte name limits), drops the `File` handle before `fs::rename` (Windows sharing lock), and removes `.tmp` on failure.
- `HeicDecoder` requires `Send + Sync` so Phase 3 `rayon` workers can share `&dyn HeicDecoder`.
- `fs::canonicalize` is used only for the `seen` dedupe key in `scanner.rs`; original paths are preserved so Windows `\\?\` verbatim prefixes never leak into `source_path` or `strip_prefix`.
- `normalize_relative_dir` strips `Component::CurDir` (`.`) and rejects `ParentDir | RootDir | Prefix(_)` so `./Day1` and `Day1` share one reservation key and cannot escape `CustomFolder`.
- `PathAllocator` lowercases both seeded disk names and candidate keys, so Windows NTFS case-only collisions (`IMG_1.HEIC` vs `img_1.HEIC`) are caught consistently even on Linux ext4 CI.
- Bare filenames without a parent directory return `Err` in `OutputDestination::SameFolder` because `Path::parent()` returns `Some("")`.
- `scripts/verify.mjs` enforces 200 changed lines per loop; Phases 1 and 2 were each split into two verified commits.

## Related decisions

- [[001-tauri-v2-desktop-stack]] — core stays independent of Tauri runtime
- [[002-libheif-dynamic-linking]] — `HeicDecoder` trait boundary
- [[004-single-verify-gate]] — `npm run verify` diff budget
