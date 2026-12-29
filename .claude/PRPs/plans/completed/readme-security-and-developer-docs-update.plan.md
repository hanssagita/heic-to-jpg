# Plan: README, Security & Developer Docs Update

## Summary
Update `README.md`, `SECURITY.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `docs/architecture.md`, and `.ai-context/features/windows-packaging.md` so macOS Apple Silicon (M1–M6) users get clear download CTAs, Gatekeeper first-launch instructions, `shasum -a 256` verification, and accurate dual-OS LGPL/security docs, while keeping Windows documentation intact and honest.

## User Story
As a macOS Apple Silicon user landing on the repo, I want an instant Download button, exact installer size, clear Gatekeeper instructions, and SHA-256 verification commands, so that I can install and trust the `.dmg` in under 60 seconds.

## Problem → Solution
`README.md`, `SECURITY.md`, `CONTRIBUTING.md`, and `docs/architecture.md` currently describe the app as Windows-only ("What about macOS? ... community PRs welcome") → Update all user- and developer-facing docs to cover both Windows 10/11 (x64, `4.6 MB`) and macOS Apple Silicon (M1–M6 / ARM64, `4.1 MB`).

## Metadata
- **Complexity**: Small
- **Source PRD**: `.claude/PRPs/prds/macos-arm64-dmg-build.prd.md`
- **PRD Phase**: Phase 4 — README, Security & Developer Docs Update
- **Estimated Files**: 6

---

## UX Design
Dual Download CTAs in `README.md` hero (`Download for Windows — 4.6 MB` + `Download for macOS ARM64 — 4.1 MB`), side-by-side Windows + macOS 30-second install guides, Gatekeeper instructions (`Privacy & Security → Open Anyway` + `xattr -cr`), and accurate FAQ ("Intel Macs are not supported; M1–M6 Apple Silicon only").

---

## Mandatory Reading
| Priority | File | Lines | Why |
| --- | --- | --- | --- |
| P0 | `README.md` | all | Storefront, CTAs, install guide, FAQ, developer section |
| P0 | `SECURITY.md` | all | Add macOS `shasum -a 256`, Gatekeeper, `otool -L` + `codesign` notes |
| P1 | `CONTRIBUTING.md` | all | Add macOS minimal LGPL build instructions |
| P1 | `CHANGELOG.md` | all | Add `[Unreleased]` (updated to `[0.2.0]` in Phase 5) section |
| P1 | `docs/architecture.md` | all | Note macOS Apple Silicon `.dmg` packaging |

## External Documentation
No external research needed — all exact filenames, sizes (`4.6 MB` Windows, `4.1 MB` macOS), and commands verified locally in Phases 2–3.

---

## Patterns to Mirror
- Keep bold, honest, concrete tone in `README.md` (zero hype claims not backed by measurement).
- Keep all relative links resolving to real repository files.
- Format all Markdown with Prettier (`npm run verify`).

---

## Files to Change
| File | Action | Justification |
| --- | --- | --- |
| `README.md` | UPDATE | Dual Windows + macOS Apple Silicon hero, CTAs, badges, install + Gatekeeper guide, FAQ, dev build guide |
| `SECURITY.md` | UPDATE | macOS `otool -L` / `codesign`, `shasum -a 256`, Gatekeeper explanation, `libheif.*.dylib` |
| `CONTRIBUTING.md` | UPDATE | Document `scripts/build-macos-libheif.sh` + `scripts/verify-macos-bundle.sh` |
| `CHANGELOG.md` | UPDATE | Add `[Unreleased]` entry for macOS Apple Silicon `.dmg` |
| `docs/architecture.md` | UPDATE | Add macOS packaging notes & cross-platform status |
| `.ai-context/features/windows-packaging.md` | UPDATE | Note shared workflow with macOS & `build-windows.yml` release orchestration |

## NOT Building
- Editing `src/`, `src-tauri/`, or `.github/workflows/`.
- Capturing new macOS screenshots (deferred per PRD).
- Claiming `v0.2.0` is published before Phase 5 (use `0.2.0` only after version bump / link `releases/latest` cleanly in `README.md`, keep `0.1.0` or generic `vX.Y.Z` placeholder until Phase 5!). Wait: remember `README.md` currently points to `HEIC.to.JPG_0.1.0_x64-setup.exe` which is the live `v0.1.0` Release! For macOS install docs in Phase 4, use `HEIC.to.JPG_<version>_aarch64.dmg` (Phase 5 updates exact `0.2.0` filenames once bumped!).

---

## Step-by-Step Tasks

### Task 1: Update `README.md`
- **ACTION**: Add macOS Apple Silicon hero copy, dual Download badges (`Windows 4.6 MB` + `macOS ARM64 4.1 MB`), `macOS M1–M6` platform badge, 30-second macOS install + Gatekeeper + `shasum -a 256` section, updated FAQ (Apple Silicon M1–M6 supported, Intel not supported), macOS `.dmg` build steps in developer `<details>`, and dual-OS license footer.
- **VALIDATE**: All relative links/images resolve cleanly.

### Task 2: Update `SECURITY.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `docs/architecture.md`, and `.ai-context/features/windows-packaging.md`
- **ACTION**: Add macOS `shasum -a 256` + Gatekeeper + `otool -L` / `codesign` audit to `SECURITY.md`; add macOS build/verify steps to `CONTRIBUTING.md`; add `[Unreleased]` macOS section to `CHANGELOG.md`; add macOS packaging section to `docs/architecture.md`; note unified release workflow in `windows-packaging.md`.
- **VALIDATE**: `npm run format && npm run verify` exits `0`.

### Task 3: Automated link check + Independent Checker audit
- **ACTION**: Run Python script verifying every relative Markdown link/image exists on disk; run independent checker subagent.
- **VALIDATE**: Zero broken links; checker returns `APPROVED`.

---

## Acceptance Criteria
- [ ] All 6 doc files accurately cover Windows x64 + macOS Apple Silicon ARM64
- [ ] Zero broken relative links or images
- [ ] Honest size claims (`4.6 MB` Windows, `4.1 MB` macOS)
- [ ] `npm run verify` exits `0`
- [ ] Independent checker approves diff
