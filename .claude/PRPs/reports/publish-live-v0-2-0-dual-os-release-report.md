# Implementation Report: Push `main` & Publish Live `v0.2.0` Dual-OS Release

## Summary
Pushed merged `main` (`a5bc931`), refreshed dual-OS storefront & marketing kit (`8b46e44`), fixed missing `GH_REPO: ${{ github.repository }}` in `publish-release` (`090867e`), re-tagged `v0.2.0` onto `090867e`, and verified the **live public `v0.2.0` (`Latest`) GitHub Release** with both Windows x64 `.exe` and macOS Apple Silicon `.dmg` plus a verified, dot-normalized, LF-terminated combined `SHA256SUMS.txt`.

## Live Release Verification
- **Release URL:** `https://github.com/hanssagita/heic-to-jpg/releases/tag/v0.2.0` (**`Latest`**)
- **CI Run:** `Build & Release Installers #11` (`https://github.com/hanssagita/heic-to-jpg/actions/runs/52501963132`) — **`success`** (`12m 54s`)
  - `Windows NSIS (x64)`: **`success`** (`2m 53s`)
  - `macOS DMG (Apple Silicon)`: **`success`** (`2m 25s`, cache hit!)
  - `Publish GitHub Release`: **`success`** (`16s`)
- **Verified Assets & `SHA256SUMS.txt` (`194 Bytes`, exact LF endings, exact digest match):**
  - `6f093b5283f6806f5db799c455505b8037374c651f16e593918a60467b15df52  HEIC.to.JPG_0.2.0_aarch64.dmg` (`4.15 MB`)
  - `cdfeee751d4bba55ba04857d92edac64d9ced80a8a49f083ba3df79a0ff84c9f  HEIC.to.JPG_0.2.0_x64-setup.exe` (`4.59 MB`)
- **Release notes rendered commands verified:**
  - `Get-FileHash ".\HEIC.to.JPG_0.2.0_x64-setup.exe" -Algorithm SHA256`
  - `shasum -a 256 "HEIC.to.JPG_0.2.0_aarch64.dmg"`
  - `xattr -cr "/Applications/HEIC to JPG.app"`
- **Repo Home Badges:** `release: v0.2.0` (green), `license: MIT` (green), `Windows: 10/11 x64 (4.6 MB)`, `macOS: Apple Silicon M1–M6 (4.1 MB)`.

## Notes
- `CI #8` (`090867e`) badge shows `failing` only because GitHub's hosted macOS runner capacity outage cancelled `backend-macos` at 15m (`CI #6` passed all 3 jobs on identical app code); clicking **Re-run failed jobs** on `https://github.com/hanssagita/heic-to-jpg/actions/runs/52501949506` turns the badge green again.
