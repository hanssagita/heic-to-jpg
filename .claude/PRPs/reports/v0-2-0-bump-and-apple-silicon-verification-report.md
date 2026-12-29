# Implementation Report: `v0.2.0` Bump, Apple Silicon Verification & Release Prep

## Summary
Bumped all manifests, lockfiles, `AboutDialog.tsx`, `README.md`, `SECURITY.md`, and `CHANGELOG.md` from `0.1.0` to `0.2.0`. Rebuilt `HEIC to JPG_0.2.0_aarch64.dmg` (`4.14 MiB`, SHA-256 `c74484098290e33469f70e38ed61e6c70265725a40d45822a5b95823c608d67f`). Live-launch smoke testing caught and fixed a critical macOS ad-hoc signing crash (`hardenedRuntime: true` rejected ad-hoc `@rpath/libheif.1.dylib` with `different Team IDs`). Added `"hardenedRuntime": false` in `src-tauri/tauri.macos.conf.json` and a matching regression guard in `scripts/verify-macos-bundle.sh`, then re-verified clean launch loading both bundled `.dylib`s from `Contents/Frameworks/`.

## Assessment vs Reality

| Metric | Predicted (Plan) | Actual |
| --- | --- | --- |
| Complexity | Small | Small |
| Non-exempt Diff Lines | <= 200 | 10/200 |
| `.dmg` Size | `< 10 MB` | **4.14 MiB (`4.1 MB`)** |
| `.dmg` SHA-256 | — | `c74484098290e33469f70e38ed61e6c70265725a40d45822a5b95823c608d67f` |

## Validation Results

| Level | Status | Notes |
| --- | --- | --- |
| `npm run verify` | [done] Pass | `10/200` changed lines |
| `tauri build` ARM64 `.dmg` (`0.2.0`) | [done] Pass | `4.14 MiB`, zero linker warnings |
| `scripts/verify-macos-bundle.sh` | [done] Pass | `LC_RPATH`, `arm64`, `otool -L`, `LICENSES.md`, `codesign`, no hardened runtime |
| Live-launch smoke test (`env -i`) | [done] Pass | Stayed alive, `lsof` confirmed `Contents/Frameworks/libheif.1.dylib` + `libde265.0.dylib` (zero Homebrew) |
| Independent Checker | [done] APPROVED | All version, signing, verifier, and doc checks pass |

## Critical Issue Caught & Fixed
- **Crash on launch (`different Team IDs`)**: Tauri defaults to `hardenedRuntime: true`, which blocks an ad-hoc-signed binary (`TeamIdentifier=not set`) from loading ad-hoc-signed `@rpath/libheif.1.dylib`. Fixed with `"hardenedRuntime": false` in `src-tauri/tauri.macos.conf.json` and guarded in `scripts/verify-macos-bundle.sh`.

## Owner Manual Handoff (Not Executed Automatically per `AGENTS.md`)
1. **Manual GUI smoke test** on your Mac from `src-tauri/target/aarch64-apple-darwin/release/bundle/dmg/HEIC to JPG_0.2.0_aarch64.dmg` (drag to `/Applications`, convert single `.heic` + nested folder with `.MOV`/`.AAE`, verify upright portrait + Display P3 EXIF, collision rename, Cancel/Retry, Finder reveal, About dialog `Version 0.2.0`, Wi-Fi-off run).
2. **Merge & publish `v0.2.0`** (triggers parallel Windows + macOS ARM64 CI builds and atomic GitHub Release + combined `SHA256SUMS.txt`):
   ```bash
   git checkout main
   git merge --no-ff feat/macos-arm64-dmg -m "chore: merge feat/macos-arm64-dmg into main"
   git push origin main
   git tag -a v0.2.0 -m "HEIC to JPG v0.2.0 — Windows x64 + macOS Apple Silicon (ARM64)"
   git push origin v0.2.0
   ```
3. **Update GitHub About metadata**: add topics `macos`, `apple-silicon`, `dmg` and mention macOS Apple Silicon in the description.
