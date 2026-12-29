# Changelog

All notable changes to **HEIC to JPG** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2026-12-29

### Added

- Standalone **macOS Apple Silicon (M1–M6, ARM64)** `.dmg` bundle (`~4.1 MB`, macOS 12+) with ad-hoc signing (`"-"`).
- Reproducible SHA-256-verified minimal LGPL-only `libde265` (`v1.1.3`) + `libheif` (`v1.23.7`) ARM64 build script (`scripts/build-macos-libheif.sh`, zero GPL `x265`).
- Automated macOS bundle verifier (`scripts/verify-macos-bundle.sh`) checking `LC_RPATH`, `lipo`, `otool -L`, `LICENSES.md`, and `codesign --verify --deep --strict`.
- `backend-macos` PR job in `.github/workflows/ci.yml` and unified Windows + macOS ARM64 release publishing with combined dot-normalized `SHA256SUMS.txt`.

### Changed

- Updated in-app copy (`DropZone`, `AboutDialog`), `LICENSES.md`, `THIRD_PARTY_LICENSES.md`, `README.md`, `SECURITY.md`, and `CONTRIBUTING.md` for Windows + macOS.

## [0.1.0] - 2026-12-28

### Added

- Free, 100% offline Windows 10/11 (x64) desktop converter built with Tauri v2, React 19, TypeScript, Tailwind CSS v4, and Rust.
- Compact **4.6 MB** (`4,703 KB`) current-user NSIS installer requiring no administrator prompt and no paid Microsoft HEVC extension.
- Drag-and-drop and native pickers (`Add photos`, `Add folder`) with recursive `.heic`/`.heif` scanning, duplicate suppression, and automatic skipping of `.MOV`, `.AAE`, and `.JPG` files.
- Adjustable JPG quality slider (`60%–100%`, default `92%`) persisted locally.
- Output destination choice (`Same folder as originals` or `Choose folder`) with subfolder structure mirroring.
- Non-destructive saves with case-insensitive collision renaming (`photo (1).jpg`, `photo (2).jpg`) and atomic temp-file writes.
- EXIF metadata preservation (`Date Taken`) with IFD0 orientation normalized to `1` and embedded ICC profile preservation (including iPhone Display P3).
- Parallel `rayon` batch engine capped at `max(1, cores - 1)` with live per-file progress, mid-batch `Cancel`, `Retry failed` / `Retry cancelled`, `Remove`, `Clear`, and `Show in folder`.
- Dynamic LGPL-3.0-or-later `libheif` (`heif.dll`) + `libde265` (`libde265.dll`) linkage without GPL `x265`, verified via automated `dumpbin /DEPENDENTS` CI checks.
- Offline `About` dialog with LGPL-3.0 attribution and bundled `LICENSES.md`.
- Public GitHub Releases workflow with automated `SHA256SUMS.txt` generation.
- MIT license for application source code, `SECURITY.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, and Issue/PR templates.
