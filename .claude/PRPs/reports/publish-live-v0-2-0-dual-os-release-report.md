# Implementation Report: Push `main` & Publish Live `v0.2.0` Dual-OS Release

## Summary
Pushed merged `main` (`a5bc931`), refreshed dual-OS storefront & marketing kit (`8b46e44`), fixed missing `GH_REPO: ${{ github.repository }}` in `publish-release` (`090867e`), and published the live public **`v0.2.0` (`Latest`)** dual-OS GitHub Release!

## Verified Live Release Evidence
- **Release URL:** https://github.com/hanssagita/heic-to-jpg/releases/tag/v0.2.0 (`Latest`, title `HEIC to JPG v0.2.0`, tag `v0.2.0` → `090867e`)
- **Workflow Run:** `Build & Release Installers #11` (`https://github.com/hanssagita/heic-to-jpg/actions/runs/52501963132`) — **SUCCESS** (`12m 54s`):
  - `Windows NSIS (x64)`: **SUCCESS** (`2m 53s`)
  - `macOS DMG (Apple Silicon)`: **SUCCESS** (`2m 25s`)
  - `Publish GitHub Release`: **SUCCESS** (`16s`)
- **Published Assets:**
  - `HEIC.to.JPG_0.2.0_aarch64.dmg` — **`4.15 MB`** — `sha256:6f093b5283f6806f5db799c455505b8037374c651f16e593918a60467b15df52`
  - `HEIC.to.JPG_0.2.0_x64-setup.exe` — **`4.59 MB`** — `sha256:cdfeee751d4bba55ba04857d92edac64d9ced80a8a49f083ba3df79a0ff84c9f`
  - `SHA256SUMS.txt` — **`194 Bytes`** (`crlf: False`, `ends_lf: True`, dot-normalized, exact match to both GitHub asset digests!)
  - `Source code (zip)` + `Source code (tar.gz)`
- **Rendered Release Notes:** Confirmed `Get-FileHash ".\HEIC.to.JPG_0.2.0_x64-setup.exe" -Algorithm SHA256`, `shasum -a 256 "HEIC.to.JPG_0.2.0_aarch64.dmg"`, and `xattr -cr "/Applications/HEIC to JPG.app"`.

## Optional 1-Click Follow-Ups for Owner
1. **Re-run `CI #8`** (`https://github.com/hanssagita/heic-to-jpg/actions/runs/52501949506`) — `backend-macos` was cancelled by GitHub's runner capacity outage, turning the README `CI` badge red (`CI #6` on identical app code passed all 3 jobs). Re-running turns the badge back to green before posting on HN/Reddit.
2. **Upload `docs/social-preview.png` (`1280×640`)** under **Settings → General → Social preview**, and update GitHub **About** description/topics per `docs/marketing/launch-playbook.md`.
