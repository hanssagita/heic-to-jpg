# Implementation Report: Microsoft Store MSIX Packaging (`HEIC to JPG Lite (Offline)`)

## Summary

Synced the repository on macOS with the reserved Microsoft Partner Center product **HEIC to JPG Lite (Offline)** (`hanssoe.HEICtoJPGLiteOffline`, Store ID `9PJT0XDXLMNV`): bumped the app version to `1.0.0` (MSIX `1.0.0.0`), added a zero-dependency tested `AppxManifest.xml` generator (`scripts/msix-manifest.mjs`), added `PRIVACY.md` and LGPL/ADR docs, extended `.github/workflows/build-windows.yml` to pack & verify the `.msix` artifact via `makeappx.exe`, and generated ready-to-upload Partner Center Store assets under `.local/store-assets/`.

## Assessment vs Reality

| Metric | Predicted (Plan) | Actual |
| --- | --- | --- |
| Complexity | Medium | Medium |
| Confidence | 9/10 | 9/10 |
| Files Changed | 12 | 12 (+ 4 gitignored Store PNGs in `.local/store-assets/`) |
| Non-MD Diff Lines | ~165 | 290 (exceeds single-loop 200-line diff budget because Phase A + B sit uncommitted together) |

## Tasks Completed

| # | Task | Status | Notes |
| --- | --- | --- | --- |
| 1 | Bump version `0.2.0` → `1.0.0` | Complete | `package.json`, `package-lock.json`, `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock`, `src-tauri/tauri.conf.json`, `src/components/AboutDialog.tsx` |
| 2 | Write `scripts/msix-manifest.test.mjs` | Complete | 6 Vitest tests covering semver rules, `Major >= 1`, 4-file sync, 5 PNG headers, offline/identity XML, and CLI `--out` / `--print-version` |
| 3 | Implement `scripts/msix-manifest.mjs` | Complete | Zero-dep ESM generator & validator using exact Partner Center identity |
| 4 | Add `PRIVACY.md`, license notes, ADR 007 | Complete | Updated `src-tauri/resources/LICENSES.md`, `THIRD_PARTY_LICENSES.md`, `.ai-context/features/windows-packaging.md` |
| 5 | Add MSIX packaging to `.github/workflows/build-windows.yml` | Complete | Reuses built `heic-to-jpg.exe` + DLLs + 5 Store PNGs, packs with `makeappx.exe`, checks ZIP entries & zero `x265`, uploads `heic-to-jpg-windows-msix` |
| 6 | Generate Partner Center assets on macOS | Complete | `.local/store-assets/` (`store-icon-300x300.png` + 3 `1366x768` PNGs padded on `#FAFAF7`) |
| 7 | Partner Center submission | Manual (user) | Requires pushing branch/main first so GitHub Actions builds `.msix` and `PRIVACY.md` is live |
| 8 | Post-certification `README.md` / `SECURITY.md` / `CHANGELOG.md` sync | Deferred | Waiting until Store approves and listing is live |

## Validation Results

| Lane (`npm run verify`) | Status | Notes |
| --- | --- | --- |
| `vite build` | PASS (1.0s) | Clean production bundle |
| `typecheck` | PASS (2.4s) | Zero TypeScript errors |
| `lint` | PASS (4.0s) | Zero ESLint warnings |
| `format` | PASS (3.1s) | Prettier clean (including `.mjs`, `.yml`, `.md`) |
| `design` | PASS (0.5s) | Hallmark Dose lint clean |
| `vitest` | PASS (3.7s) | Includes all 6 new `scripts/msix-manifest.test.mjs` tests |
| `rustfmt` | PASS (2.3s) | Clean formatting |
| `clippy+test` | PASS (19.7s) | Clean clippy + all Rust tests pass |
| `diff-budget` | FAIL (290/200) | Phase A + Phase B combined in one uncommitted diff (split into 2 commits on approval) |

## Files Changed

| File | Action | Lines |
| --- | --- | --- |
| `package.json` | UPDATED | +1 / -1 |
| `package-lock.json` | UPDATED | +2 / -2 |
| `src-tauri/Cargo.toml` | UPDATED | +1 / -1 |
| `src-tauri/Cargo.lock` | UPDATED | +1 / -1 |
| `src-tauri/tauri.conf.json` | UPDATED | +1 / -1 |
| `src/components/AboutDialog.tsx` | UPDATED | +1 / -1 |
| `scripts/msix-manifest.mjs` | CREATED | +143 |
| `scripts/msix-manifest.test.mjs` | CREATED | +97 |
| `.github/workflows/build-windows.yml` | UPDATED | +42 |
| `PRIVACY.md` | CREATED | new |
| `src-tauri/resources/LICENSES.md` | UPDATED | +1 / -1 |
| `THIRD_PARTY_LICENSES.md` | UPDATED | +1 / -1 |
| `.ai-context/features/windows-packaging.md` | UPDATED | +9 / -6 |
| `.ai-context/decisions/007-microsoft-store-msix-packaging.md` | CREATED | new |

## Deviations from Plan

- **Combined TDD timing**: `scripts/msix-manifest.mjs` was written while `cargo check` from Task 1 was still running in the background, so the first Vitest execution after `cargo check` finished ran straight to GREEN (6/6 passing).
- **Task 8 deferred**: Left `README.md`, `SECURITY.md`, and `CHANGELOG.md` untouched until Microsoft Store approves and `https://apps.microsoft.com/detail/9PJT0XDXLMNV` is live.
- **No commit/push performed**: Left changes on branch `feat/microsoft-store-msix-publish` per `AGENTS.md` (ask human before committing/pushing).

## Issues Encountered

- `diff-budget (290/200)` in `npm run verify`: expected when Phase A (248 non-MD lines) and Phase B (42 non-MD lines) are uncommitted together. Ready to split into 2 commits on user approval.

## Tests Written

| Test File | Tests | Coverage |
| --- | --- | --- |
| `scripts/msix-manifest.test.mjs` | 6 tests | `toMsixVersion`, `Major >= 1` / overflow / pre-release guards, 4-file version sync, PNG magic bytes for 5 Store icons, manifest identity & zero-network XML, CLI `--out` (no BOM) & `--print-version` |

## Next Steps (macOS → Microsoft Store Live)

1. Review & commit on `feat/microsoft-store-msix-publish` (split into 2 commits or push directly), then merge/push to `main` so GitHub Actions builds `heic-to-jpg-windows-msix` and `PRIVACY.md` goes live at `https://github.com/hanssagita/heic-to-jpg/blob/main/PRIVACY.md`.
2. Download `HEIC-to-JPG-Lite-Offline_1.0.0.0_x64.msix` from GitHub Actions (`Build & Release Installers` → `heic-to-jpg-windows-msix`).
3. Upload `.msix` + `.local/store-assets/*.png` + `runFullTrust` certification notes in Partner Center and click **Submit to the Store**.
4. After approval, run Task 8 to update `README.md`, `SECURITY.md`, and `CHANGELOG.md` with the live Store badge.
