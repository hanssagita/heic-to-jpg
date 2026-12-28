# Plan: Open-Source Governance & Trust Files

## Summary

Add standard open-source community health, MIT licensing, verifiable offline privacy documentation, contributor guidance, changelog, and structured GitHub Issue/PR templates so `hanssagita/heic-to-jpg` achieves 100% GitHub Community Standards and earns immediate trust from both everyday users and open-source reviewers.

## User Story

As a **developer or privacy-conscious user evaluating `heic-to-jpg`**,
I want **clear MIT licensing, verifiable offline security proof, and clean contribution/issue templates**,
So that **I trust the app is safe, legitimately open source, and actively maintained**.

## Problem → Solution

Missing root `LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, and `.github/` templates → Complete MIT + dynamic LGPL-3.0 licensing boundary, verifiable zero-network `SECURITY.md`, concise `CONTRIBUTING.md`, Keep-a-Changelog `CHANGELOG.md`, and GitHub Issue/PR forms.

## Metadata

- **Complexity**: Small
- **Source PRD**: `.claude/PRPs/prds/oss-growth-and-adoption.prd.md`
- **PRD Phase**: Phase 2 — Open-Source Governance & Trust Files
- **Estimated Files**: 8 created (`LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, 3 Issue template YAMLs, 1 PR template MD)

---

## Mandatory Reading

| Priority | File | Lines | Why |
| --- | --- | --- | --- |
| P0 | `src-tauri/capabilities/default.json` | 1–7 | Exact least-privilege Tauri permissions proving zero network access |
| P0 | `src-tauri/resources/LICENSES.md` | 1–26 | Dynamic LGPL-3.0-or-later notice for `libheif`/`libde265` |
| P0 | `THIRD_PARTY_LICENSES.md` | 1–42 | Complete dependency license inventory & HEVC patent checkpoint |
| P1 | `AGENTS.md` | all | Exact contributor rules (`npm run verify`, `design.md`, LGPL dynamic linking) |

## Files to Change

| File | Action | Non-Exempt Lines |
| --- | --- | --- |
| `LICENSE` | CREATE | ~21 |
| `SECURITY.md` | CREATE | 0 (`.md` exempt) |
| `CONTRIBUTING.md` | CREATE | 0 (`.md` exempt) |
| `CHANGELOG.md` | CREATE | 0 (`.md` exempt) |
| `.github/ISSUE_TEMPLATE/bug_report.yml` | CREATE | ~45 |
| `.github/ISSUE_TEMPLATE/feature_request.yml` | CREATE | ~32 |
| `.github/ISSUE_TEMPLATE/config.yml` | CREATE | ~10 |
| `.github/PULL_REQUEST_TEMPLATE.md` | CREATE | 0 (`.md` exempt) |

Total non-exempt: ~108 lines (`<= 200` budget).

## Step-by-Step Tasks

### Task 1: Create root `LICENSE` (MIT)
- Standard MIT License text, `Copyright (c) 2026 Hans Sagita`.
- Keep clean unmodified OSI MIT text so GitHub detects `MIT` automatically.

### Task 2: Create `SECURITY.md`, `CONTRIBUTING.md`, and `CHANGELOG.md`
- `SECURITY.md`: explain 100% offline privacy guarantee with concrete verifiable file pointers (`src-tauri/capabilities/default.json`, `src-tauri/Cargo.toml`, `.github/workflows/build-windows.yml` `dumpbin` check, `src-tauri/resources/LICENSES.md`), SHA-256 verification command for Windows PowerShell (`Get-FileHash`), SmartScreen note for unsigned builds, and GitHub Security Advisory / private vulnerability reporting guidance.
- `CONTRIBUTING.md`: concise setup (`npm install`, `brew install libheif` / `vcpkg`), `npm run verify` gate, `design.md` Hallmark rules, LGPL-3.0 dynamic-linking rule (never add `x265` or `embedded-libheif`), Conventional Commits.
- `CHANGELOG.md`: Keep a Changelog format documenting `[0.1.0] - 2026-12-28` initial public release with exact verified features (`4.6 MB` NSIS installer, drag-and-drop, recursive scanning, EXIF/ICC preservation, cancel/retry, dynamic LGPL-3.0 `libheif`/`libde265`).

### Task 3: Create `.github/` Issue & PR templates
- `.github/ISSUE_TEMPLATE/bug_report.yml`: structured GitHub Issue Form (app version, Windows version, steps to reproduce, expected/actual, privacy reminder not to attach private photos).
- `.github/ISSUE_TEMPLATE/feature_request.yml`: concise problem/idea form respecting the offline/free/minimal scope.
- `.github/ISSUE_TEMPLATE/config.yml`: `blank_issues_enabled: false` + contact link to Security Advisories for security issues.
- `.github/PULL_REQUEST_TEMPLATE.md`: short checklist covering `npm run verify`, `design.md`, offline guarantee, LGPL compliance, and tests.

### Task 4: Format & verify
- Run `npm run format` across newly added files and verify with `npm run verify` (exit `0`).

## Acceptance Criteria
- [ ] All 8 files created, accurate, and Prettier-clean.
- [ ] `LICENSE` is exact OSI MIT text (`Copyright (c) 2026 Hans Sagita`).
- [ ] `SECURITY.md` cites exact real repo files (`default.json`, `Cargo.toml`, `build-windows.yml`, `LICENSES.md`).
- [ ] `npm run verify` exits `0` with diff budget `<= 200`.
