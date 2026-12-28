# Plan: Windows Installer Build & Target Laptop Verification

## Summary

Verify the completed HEIC to JPG desktop app on real Windows 64-bit infrastructure: commit all Phase 1–9 documentation/context artifacts, push branch `feat/core-path-scanner-collision-engine` and open a Pull Request to `main` so GitHub Actions `windows-latest` runs `ci.yml` (`Frontend Checks` + `Backend Checks (Windows MSVC)` with dynamic `vcpkg` `libheif`), trigger `build-windows.yml` to produce the NSIS `-setup.exe` installer and verify `dumpbin /DEPENDENTS` LGPL linkage (zero `x265`), and execute a structured Windows 10/11 laptop smoke-test checklist across real iPhone single and folder batches.

## User Story

As the developer shipping a completely free, offline Windows HEIC-to-JPG converter for non-technical users,
I want automated proof that the Windows MSVC build, dynamic LGPL DLL bundling, and NSIS installer work cleanly on real Windows hardware,
So that I can merge to `main` and share v1 with confidence.

## Problem → Solution

All 9 implementation phases pass `npm run verify` on macOS, but macOS cannot verify Windows MSVC compilation, `vcpkg` dynamic `heif.dll`/`libde265.dll` bundling, `dumpbin /DEPENDENTS`, or real Windows 10/11 NSIS installation → Push branch + open PR to run `ci.yml` on `windows-latest`, trigger `build-windows.yml` for the NSIS artifact, fix any Windows CI discrepancy if found, and run the real-device Windows smoke test.

## Metadata

- **Complexity**: Small-Medium (CI execution, PR review/merge, and manual Windows laptop verification)
- **Source PRD**: `.claude/PRPs/prds/heic-to-jpg-converter.prd.md`
- **PRD Phase**: Phase 10 — Windows Installer Build & Target Laptop Verification
- **Estimated Files**: Docs/reports commit + PR + optional Windows CI fix if `windows-latest` surfaces any MSVC/vcpkg quirk
- **Human Checkpoint Required**: Approved by user for committing docs, pushing branch, and opening PR (merging to `main` / tagging release still waits for green CI + Windows laptop verification).

---

## Mandatory Reading

| Priority | File | Lines | Why |
|---|---|---|---|
| P0 (critical) | `.github/workflows/ci.yml` | all | `windows-latest` `vcpkg` + `cargo clippy` + `cargo test` steps |
| P0 (critical) | `.github/workflows/build-windows.yml` | all | `vcpkg` DLL staging, NSIS build, `dumpbin /DEPENDENTS` LGPL/GPL checks |
| P1 (important) | `THIRD_PARTY_LICENSES.md` | 26-42 | Remaining Windows CI / laptop verification checklist item |
| P1 (important) | `.ai-context/features/windows-packaging.md` | all | Known Windows packaging gotchas (SmartScreen, `vcpkg`, DLL staging) |

---

## Step-by-Step Tasks

### Task 1: Commit Promoted Docs & Push Feature Branch
- **ACTION**: Stage and commit `.ai-context/features/*`, PRD, archived plans (Phases 1–9), implementation reports, and this Phase 10 plan, then push `feat/core-path-scanner-collision-engine` with `-u origin`.
- **VALIDATE**: `npm run verify && git status` (clean working tree, 0 code changes).

### Task 2: Open Pull Request & Monitor `windows-latest` CI (`ci.yml`)
- **ACTION**: Create a PR from `feat/core-path-scanner-collision-engine` → `main` summarizing Phases 1–9, verification results, and LGPL dynamic linking.
- **VERIFY ON GITHUB ACTIONS (`ci.yml`)**:
  - `Frontend Checks` (`ubuntu-latest`): `npm run check` (`typecheck`, `lint`, `format:check`, Hallmark `design`, `vitest`) + `npm run build` pass.
  - `Backend Checks (Windows MSVC)` (`windows-latest`):
    - `vcpkg install "libheif[core,libde265]:x64-windows"` succeeds.
    - `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings`, and `cargo test` (including `sample.heic` decode via `heif.dll` + `libde265.dll`) pass!
- **GOTCHA**: First `vcpkg` cache miss on `windows-latest` typically takes ~4–8 minutes; subsequent runs hit cache in seconds. If any Windows MSVC/vcpkg quirk appears, fix surgically on the branch and re-verify.

### Task 3: Trigger Windows NSIS Build (`build-windows.yml`) & Verify `dumpbin`
- **ACTION**: Trigger `build-windows.yml` on the branch (`gh workflow run build-windows.yml --ref feat/core-path-scanner-collision-engine` or after PR merge to `main`) and inspect logs + uploaded artifact `heic-to-jpg-windows-nsis`.
- **VERIFY IN LOGS**:
  - `heif.dll` and `libde265.dll` staged into `src-tauri\resources\`.
  - Zero `*x265*.dll` GPL binaries present.
  - `dumpbin /DEPENDENTS heic-to-jpg.exe` lists `heif.dll` and zero `x265`.
  - `dumpbin /DEPENDENTS heif.dll` lists zero `x265`.
  - NSIS `-setup.exe` uploaded cleanly (< 25 MB target).

### Task 4: Target Windows 10/11 Laptop Smoke Test (Manual Human Verification)
Download `heic-to-jpg-windows-nsis` artifact (`*-setup.exe`) on a target Windows 10/11 laptop and verify:
- [ ] **Install & Footprint**: Installs cleanly (click through unsigned SmartScreen warning expected for dev build); installer `< 25 MB`; `heif.dll`, `libde265.dll`, and `LICENSES.md` sit beside `heic-to-jpg.exe` in install folder; idle RAM `< 100 MB` in Task Manager.
- [ ] **Empty & UI Craft (`640×480` & `800×600`)**: Warm paper/sage Hallmark `Dose` layout renders cleanly with bundled Schibsted Grotesk + Instrument Sans fonts, no horizontal clipping, `About` dialog opens/closes via `Escape` and shows LGPL 3.0 notices.
- [ ] **Single Photo Convert**: Drag-and-drop or `Add photos` with a real portrait iPhone `.HEIC` (Display P3) → converts to `.jpg` → opens upright (not sideways!) with matching colors and preserved `Date Taken` in Windows Photos.
- [ ] **Folder Batch Convert**: Drop or `Add folder` with nested subfolders + mixed `.HEIC`, `.MOV` (Live Photo), `.AAE`, `.JPG`:
  - Non-HEIC files silently skipped with calm notice.
  - Convert to custom destination folder → subfolder structure mirrored cleanly.
  - UI stays responsive during batch; progress bar moves smoothly.
- [ ] **Collision & Recovery Safety**:
  - Re-convert same photo → creates `IMG_xxxx (1).jpg` (original untouched).
  - Cancel mid-batch → stops promptly, zero leftover `.tmp` files, already-saved JPGs open cleanly, `Retry cancelled` works.
  - `Show in folder` opens Windows Explorer selecting the converted `.jpg`.
- [ ] **Clean Uninstall**: Uninstalls cleanly from Windows Settings → Apps.

### Task 5: Close Out Phase 10
- **ACTION**: After Windows CI + laptop smoke test pass:
  - Check off final Windows verification box in `THIRD_PARTY_LICENSES.md`.
  - Mark Phase 10 `complete` in `.claude/PRPs/prds/heic-to-jpg-converter.prd.md`, write `.claude/PRPs/reports/windows-installer-build-verification-report.md`, and archive this plan to `.claude/PRPs/plans/completed/`.
  - Merge PR to `main` (and optionally tag `v0.1.0` for GitHub Release).

---

## Acceptance Criteria

- [ ] All Phase 1–9 docs committed and branch pushed cleanly.
- [ ] GitHub Actions `ci.yml` (`ubuntu-latest` + `windows-latest`) green.
- [ ] GitHub Actions `build-windows.yml` green with `dumpbin` verifying dynamic `heif.dll` linkage and zero `x265`.
- [ ] Real Windows laptop smoke test passes single photo, folder batch, orientation, Display P3 colors, `Date Taken`, collision safety, Cancel/Retry, `Show in folder`, and uninstall.
