# ADR 006: macOS Apple Silicon `.dmg` with minimal LGPL-only `libheif`

- Date: 2026-12-29
- Status: Accepted
- Source: `.claude/PRPs/prds/macos-arm64-dmg-build.prd.md`

## Context

Homebrew's default `libheif` dynamically links GPL `libx265`, `libaom`, and `libsharpyuv` from `/opt/homebrew/`, violating the repo's zero-`x265` LGPL-3.0 policy and breaking portability on Macs without Homebrew. Releases ship directly from GitHub without a paid Apple Developer ID (`$99/yr`).

## Decision

Compile pinned, SHA-256-verified `libde265` (`v1.1.3`) and `libheif` (`v1.23.7`) tarballs via `scripts/build-macos-libheif.sh` for `arm64` / macOS `12.0+` / `@rpath` with all codecs except `libde265` disabled. Isolate macOS bundling in `src-tauri/tauri.macos.conf.json` (`targets: ["dmg"]`, `signingIdentity: "-"`, `hardenedRuntime: false`, `frameworks` copying `libheif.1.dylib` and `libde265.0.dylib` into `Contents/Frameworks/`). Enforce `otool -L`, `LC_RPATH`, `lipo`, `LICENSES.md`, `codesign --verify --deep --strict`, and absence of hardened runtime on ad-hoc builds via `scripts/verify-macos-bundle.sh`.

## Alternatives rejected

- Homebrew `libheif` — links GPL `libx265` + `libaom` and hardcodes `/opt/homebrew/` paths.
- Universal (`arm64` + `x86_64`) binary — explicitly out of scope; doubles build time and `.dmg` size.
- Apple Developer ID notarization / Mac App Store — out of scope for free direct GitHub Releases.

## Affected files / modules

- `scripts/build-macos-libheif.sh`, `scripts/verify-macos-bundle.sh`, `src-tauri/tauri.macos.conf.json`, `.gitignore`, `.github/workflows/`
