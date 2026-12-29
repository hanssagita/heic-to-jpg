# Implementation Report: Push `main` & Publish Live `v0.2.0` Dual-OS Release

## Summary
Pushed merged `main` (`a5bc931`), refreshed storefront/marketing docs (`8b46e44`), and tagged `v0.2.0`. Caught and fixed a missing `GH_REPO: ${{ github.repository }}` env var in `publish-release` (`090867e`, re-tagged `v0.2.0` onto `090867e`). Both Windows (`4.57 MB`) and macOS ARM64 (`4.13 MB`) installers already succeeded in GitHub Actions, while the final `v0.2.0` tag publish run (`#11`) is currently **queued externally** due to GitHub's `macos-latest` ARM64 runner capacity outage.

## Verified GitHub Actions Evidence
- **`CI #6` (`a5bc931`)**: **SUCCESS** (`5m 45s`) — `frontend` `31s`, `backend` Windows `2m 5s`, `backend-macos` ARM64 `5m 41s`.
- **`Build & Release Installers #8` (`8b46e44`, old `v0.2.0`)**:
  - `Windows NSIS (x64)`: **SUCCESS** (`2m 50s`, `4.57 MB`, `sha256:5bacbc6b688c58e498591aaf528f49b29c70dccfb14ca54bee4fe88790f0e00c`)
  - `macOS DMG (Apple Silicon)`: **SUCCESS** (`5m 14s`, `4.13 MB`, `sha256:be1d4445aa8bdb2842e6d5e70e0f3fe4b37c2504cfc7177bc7259bead06b49ab`)
  - `Publish GitHub Release`: **FAILED** (`4s`) — missing `GH_REPO` without `actions/checkout@v4` (fixed in `090867e`).
- **`Build & Release Installers #10` (`090867e`, `main`)**: **SUCCESS** (`7m 22s`).
- **`Build & Release Installers #11` (`090867e`, tag `v0.2.0`)**: `Windows NSIS (x64)` **SUCCESS** (`2m 53s`); `macOS DMG (Apple Silicon)` **queued** due to GitHub runner capacity notice (*"Due to capacity constraints, jobs targeting macOS arm64 runners may experience longer queue times"*).
- **`CI #8` (`090867e`, `main`)**: `Frontend` **SUCCESS** (`22s`), `Windows` **SUCCESS** (`2m 13s`), `macOS ARM64` **cancelled** at 15m (`"The job was not acquired by Runner of type hosted even after multiple attempts"`).

## Manual Check Once GitHub Runner Capacity Clears
1. Open https://github.com/hanssagita/heic-to-jpg/actions/runs/52501963132 (`#11`). If it timed out again, click **Re-run failed jobs**.
2. Once green, confirm https://github.com/hanssagita/heic-to-jpg/releases/tag/v0.2.0 shows `Latest` with `HEIC.to.JPG_0.2.0_x64-setup.exe`, `HEIC.to.JPG_0.2.0_aarch64.dmg`, and `SHA256SUMS.txt`.
3. Upload `docs/social-preview.png` (`1280×640`) and update GitHub About description/topics (`docs/marketing/launch-playbook.md`).
