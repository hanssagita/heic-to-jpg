# Plan: Public `v0.1.0` Release & GitHub Metadata Launch

## Summary

Commit the independently approved Phases 1–4 deliverables cleanly, merge to `main`, verify `npm run verify`, tag and push `v0.1.0` to trigger automated public GitHub Release publishing (`.exe` + `SHA256SUMS.txt`), verify the live unauthenticated GitHub repo storefront and Release page via browser, and deliver the exact manual GitHub web UI checklist for About description, SEO topics, Social Preview upload, and Private Vulnerability Reporting.

## Metadata

- **Complexity**: Small
- **Source PRD**: `.claude/PRPs/prds/oss-growth-and-adoption.prd.md`
- **PRD Phase**: Phase 5 — Public `v0.1.0` Release & GitHub Metadata Launch

## Step-by-Step Tasks

### Task 1: Commit Phases 1–4 and merge to `main`
- Commit visual assets, governance/trust files, Release CI workflow, README overhaul, and PRP docs/reports on `feat/visual-assets-and-screenshot-hygiene`.
- Merge `--no-ff` into `main` and run `npm run verify`.

### Task 2: Push `main`, tag `v0.1.0`, and push `v0.1.0`
- `git push origin main`
- `git tag -a v0.1.0 -m "Release v0.1.0: Free offline Windows HEIC to JPG converter"`
- `git push origin v0.1.0`

### Task 3: Verify live GitHub Release & public README rendering
- Confirm `Build Windows Installer` tag run succeeds on `windows-latest`.
- Confirm `https://github.com/hanssagita/heic-to-jpg/releases/tag/v0.1.0` and `/releases/latest` serve both `*-setup.exe` and `SHA256SUMS.txt` without login.
- Confirm `https://github.com/hanssagita/heic-to-jpg` renders all 4 screenshots, badges, and Download button cleanly.

### Task 4: Close out Phase 5 report, PRD status, and manual GitHub Settings checklist
- Deliver copy-paste checklist for Settings items requiring logged-in GitHub web access (About description, topics, `docs/social-preview.png` upload, Private Vulnerability Reporting toggle).
