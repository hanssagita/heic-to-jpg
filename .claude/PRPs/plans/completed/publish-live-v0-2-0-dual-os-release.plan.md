# Plan: Push `main` & Publish Live `v0.2.0` Dual-OS Release

## Summary
Push merged `main` (`a5bc931`) to `origin`, confirm green `CI` (`frontend`, `backend`, `backend-macos`) and `Build & Release Installers` (`build-windows`, `build-macos-arm64`) on GitHub Actions, create and push annotated tag `v0.2.0`, and verify the live public Release contains `HEIC.to.JPG_0.2.0_x64-setup.exe`, `HEIC.to.JPG_0.2.0_aarch64.dmg`, and combined dot-normalized `SHA256SUMS.txt`.

## Metadata
- **Complexity**: Small
- **Source PRD**: `.claude/PRPs/prds/dual-platform-marketing-and-launch.prd.md`
- **PRD Phase**: Phase 1 — Push `main` & Publish Live `v0.2.0` Dual-OS Release
- **Estimated Files**: 0 code changes (plan + report + PRD update)

## Step-by-Step Tasks
1. Confirm `main` is clean and includes `a5bc931`, then `git push origin main`.
2. Wait for GitHub Actions `CI` (`frontend`, `backend`, `backend-macos`) and `Build & Release Installers` (`build-windows`, `build-macos-arm64`) to finish green (verify via `browser` subagent since `gh` CLI is not installed locally).
3. Create annotated tag `v0.2.0` on `a5bc931` and `git push origin v0.2.0`.
4. Verify live `Build & Release Installers` tag run (`publish-release`) succeeds and inspect `https://github.com/hanssagita/heic-to-jpg/releases/tag/v0.2.0` to record exact live CI asset sizes and SHA-256 hashes.

## Acceptance Criteria
- [ ] `CI` green across `frontend`, `backend`, and `backend-macos`
- [ ] `Build & Release Installers` green across `build-windows`, `build-macos-arm64`, and `publish-release`
- [ ] Live `v0.2.0` (`Latest`) Release serves `.exe`, `.dmg`, and combined `SHA256SUMS.txt`
- [ ] Exact live asset sizes recorded for Phases 2–4
