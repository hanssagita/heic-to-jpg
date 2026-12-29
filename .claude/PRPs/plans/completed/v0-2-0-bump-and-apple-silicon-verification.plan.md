# Plan: `v0.2.0` Bump, Apple Silicon Verification & Release Prep

## Summary
Bump the application version from `0.1.0` to `0.2.0` across all manifests, lockfiles, `AboutDialog.tsx`, `CHANGELOG.md`, `README.md`, and `SECURITY.md`, rebuild and verify the final `HEIC to JPG_0.2.0_aarch64.dmg` locally on Apple Silicon (including live bundle launch smoke test), and prepare the exact merge/tag/metadata checklist for the owner's go-ahead to publish `v0.2.0`.

## User Story
As the maintainer, I want `0.2.0` versioned consistently, built and verified locally on Apple Silicon, and ready to merge and tag cleanly, so that publishing `v0.2.0` produces matching Windows and macOS ARM64 installers on the first try.

## Problem → Solution
Version manifests and docs still say `0.1.0` / `<version>` → Bump atomically to `0.2.0`, verify the rebuilt `0.2.0` `.dmg` (`otool`, `codesign`, live launch check, `npm run verify`), commit cleanly on `feat/macos-arm64-dmg`, and hand off the explicit merge/tag push commands per `AGENTS.md`.

## Metadata
- **Complexity**: Small
- **Source PRD**: `.claude/PRPs/prds/macos-arm64-dmg-build.prd.md`
- **PRD Phase**: Phase 5 — `v0.2.0` Bump, Apple Silicon Smoke Test & Public Release
- **Estimated Files**: 9

---

## Mandatory Reading
| Priority | File | Lines | Why |
| --- | --- | --- | --- |
| P0 | `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` | 1-10 | Version manifests |
| P0 | `src/components/AboutDialog.tsx` | 60-72 | Displayed app version |
| P1 | `README.md`, `SECURITY.md`, `CHANGELOG.md` | download & changelog sections | Exact `0.2.0` asset names |

---

## Files to Change
| File | Action | Justification |
| --- | --- | --- |
| `package.json`, `package-lock.json` | UPDATE | `0.1.0` → `0.2.0` |
| `src-tauri/tauri.conf.json` | UPDATE | `0.1.0` → `0.2.0` |
| `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock` | UPDATE | `0.1.0` → `0.2.0` |
| `src/components/AboutDialog.tsx` | UPDATE | `Version 0.2.0` |
| `README.md` | UPDATE | Replace `<version>` / download `0.1.0` commands with `0.2.0` (keep screenshot alt text at `0.1.0`) |
| `SECURITY.md` | UPDATE | Update download hash examples to `0.2.0` and add `0.2.x` to Supported Versions |
| `CHANGELOG.md` | UPDATE | Promote `[Unreleased]` → `[0.2.0] - 2026-12-29` |

## NOT Building
- Pushing to `origin/main` or pushing tag `v0.2.0` (requires explicit owner approval per `AGENTS.md`).
- Editing GitHub repository description/topics (manual Web UI step).

---

## Step-by-Step Tasks

### Task 1: Bump version `0.1.0` → `0.2.0` across all manifests & docs
- **ACTION**: Update `package.json`, `package-lock.json` (root + `packages[""]`), `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, `src/components/AboutDialog.tsx`, `README.md`, `SECURITY.md`, and `CHANGELOG.md`. Run `cargo check` to sync `Cargo.lock` cleanly.
- **VALIDATE**: Zero stale `0.1.0` version references outside historical changelog and `v0.1.0` screenshot alt text.

### Task 2: Rebuild & verify `HEIC to JPG_0.2.0_aarch64.dmg` + live launch smoke check
- **ACTION**: Build `0.2.0` `.dmg` with minimal `libheif`, run `scripts/verify-macos-bundle.sh`, copy `.app` from mounted `.dmg` to temp dir, confirm launch & clean process exit (plus `DYLD_LIBRARY_PATH=""` ensuring zero dependency on Homebrew or dev paths), and record exact file size + SHA-256.
- **VALIDATE**: Exit `0` on verifier and clean live launch without dyld errors.

### Task 3: Run `npm run verify`, independent checker audit, report & commit
- **ACTION**: Run `npm run verify`, spawn independent checker subagent, write Phase 5 report, mark Phase 5 `complete` (with explicit note for pending owner merge/tag push + manual GUI smoke checklist), archive plan, and commit locally on `feat/macos-arm64-dmg`.
- **VALIDATE**: `npm run verify` exit `0`, checker `APPROVED`, clean git status.

---

## Acceptance Criteria
- [ ] All version manifests, lockfiles, UI, and download docs agree on `0.2.0`
- [ ] `HEIC to JPG_0.2.0_aarch64.dmg` built, verified by `scripts/verify-macos-bundle.sh`, and launch-checked
- [ ] `npm run verify` exits `0`
- [ ] Independent checker approves diff
- [ ] Clear owner handoff checklist for merge, `v0.2.0` tag push, GUI smoke test, and GitHub metadata
