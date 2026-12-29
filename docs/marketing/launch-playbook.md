# Launch Playbook — HEIC to JPG `v0.2.0` (Windows + macOS Apple Silicon)

A practical, anti-spam 30-day launch plan for promoting `https://github.com/hanssagita/heic-to-jpg` across developer, Mac, Windows, and everyday photo communities.

## Pre-Launch Checklist (Complete Before Posting Anywhere)

- [ ] `v0.2.0` GitHub Release is live (`Latest`) with **both** assets + combined `SHA256SUMS.txt`:
  - `HEIC.to.JPG_0.2.0_x64-setup.exe` (Windows 10/11 x64, `~4.6 MB`)
  - `HEIC.to.JPG_0.2.0_aarch64.dmg` (macOS Apple Silicon M1–M6, `~4.1 MB`)
- [ ] Upload refreshed `docs/social-preview.png` (`1280×640`) under **GitHub → Settings → General → Social preview**.
- [ ] Update GitHub **About** gear icon:
  - **Description:** `Free, 100% offline HEIC-to-JPG converter for Windows (4.6 MB) & macOS Apple Silicon (4.1 MB). Built with Rust & Tauri v2. Zero uploads, zero paywalls.`
  - **Topics:** `heic`, `heic-to-jpg`, `windows`, `macos`, `apple-silicon`, `dmg`, `tauri`, `rust`, `offline`, `free`, `iphone`, `image-converter`, `libheif`
- [ ] Confirm **Settings → Code security → Private vulnerability reporting** is enabled.
- [ ] Test **one clean download** in an incognito window (no GitHub login required).
- [ ] Verify every claim in your post matches the exact live `v0.2.0` Release page sizes.

## Staggered 30-Day Launch Schedule

> Never blast every community on the same day. Space posts out so you can reply thoughtfully to every comment and fix any quick bug reports before the biggest wave.

| Window                          | Channel                               | Angle                                                                                                                                                        | Asset / Link                                        |
| ------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------- |
| **Day 0**                       | GitHub Release `v0.2.0`               | Verify live dual-OS downloads + refresh Social Preview                                                                                                       | `github.com/hanssagita/heic-to-jpg/releases/latest` |
| **Day 1 (Tue–Thu, 9–11 AM ET)** | **Hacker News (`Show HN`)**           | Humble technical story: 4.1 MB / 4.6 MB Rust + Tauri v2, zero network perms, LGPL `libheif` without GPL `x265`, ad-hoc `hardenedRuntime: false` discovery    | Repo URL + deep Maker First Comment                 |
| **Day 1 (same day)**            | **X / Twitter** thread                | Visual hook: Windows (`4.6 MB`) + macOS (`4.1 MB`) screenshots + 20s demo clip                                                                               | `docs/marketing/social-and-short-video.md`          |
| **Day 2**                       | **LinkedIn**                          | Builder post: shipping cross-platform desktop utility in Rust/Tauri without Electron bloat                                                                   | Social preview or screenshot pair                   |
| **Day 3**                       | **Reddit `r/macapps`**                | Problem-first: escaping Finder Quick Actions limits, Preview RAM hangs, and paid Mac converters (note: Apple Silicon only, unsigned ad-hoc Gatekeeper steps) | `docs/marketing/reddit-posts.md`                    |
| **Day 5**                       | **Reddit `r/opensource`**             | Architecture & licensing: MIT + dynamic LGPL-3.0, zero network capability manifest, automated `dumpbin` / `otool -L` audits                                  | `docs/marketing/reddit-posts.md`                    |
| **First Sunday (12:01 AM PT)**  | **Product Hunt**                      | Lower Sunday competition → best odds for Top-5 indie OSS badge                                                                                               | `docs/marketing/show-hn-and-product-hunt.md`        |
| **Week 2**                      | **Reddit `r/windows` & `r/software`** | Escaping `$0.99` HEVC extension, "Go Pro" paywalls, and ad-filled upload sites (check sidebar self-promo day rules first!)                                   | `docs/marketing/reddit-posts.md`                    |
| **Week 2**                      | **Short-form video**                  | 20s screen recording: drag folder → convert → Finder/Explorer reveal                                                                                         | `docs/marketing/social-and-short-video.md`          |
| **Week 3**                      | **Directories**                       | Compounding long-tail SEO downloads                                                                                                                          | See directory list below                            |
| **Day 30**                      | **Retrospective**                     | Review download split (Windows vs macOS), top GitHub issues, decide on `v0.3.0` (e.g., Homebrew Cask / `winget` / PNG output)                                | GitHub Insights & Releases stats                    |

## Directory Submissions (Long-Tail Discovery)

- **AlternativeTo:** List as a free, open-source alternative to _iMazing HEIC Converter_, _CopyTrans HEIC_, _Smol_, _Permute_, and web converters (_heictojpg.com_). Tag platforms: **Windows**, **macOS**.
- **MacNative (`macnative.io`):** Submit Apple Silicon native utility highlighting `4.1 MB` size and offline privacy.
- **Peerlist:** Post launch under Open Source / Desktop Tools with paired screenshots.
- **Awesome Tauri (`github.com/tauri-apps/awesome-tauri`):** Open a clean PR adding `heic-to-jpg` under Applications / Utilities.

## Core Messaging Guardrails (Always Stay Honest)

- **Do say:**
  - Free forever, MIT-licensed source, dynamically linked LGPL-3.0 `libheif` + `libde265` (zero GPL `x265`).
  - **Windows 10/11 (x64)** `4.6 MB` NSIS installer + **macOS Apple Silicon (M1–M6, macOS 12+)** `4.1 MB` `.dmg`.
  - **100% offline** — verifiable zero-network Tauri capability manifest (`src-tauri/capabilities/default.json`).
  - Unsigned / ad-hoc signed builds with transparent `SHA256SUMS.txt` and SmartScreen / Gatekeeper steps.
- **Never say:**
  - "Works on Intel Macs" (Intel `x86_64` is explicitly not built).
  - "Notarized / code-signed" (we use `$0` unsigned Windows / ad-hoc macOS signing).
  - "Fastest in the world" or invented benchmarks without reproducible numbers.

## 30-Day KPI Tracker

| Metric                                     | Target   | Actual (Fill In) |
| ------------------------------------------ | -------- | ---------------- |
| `v0.2.0` total downloads (Windows + macOS) | `>= 250` | TBD              |
| macOS `.dmg` share of downloads            | `>= 30%` | TBD              |
| GitHub stars                               | `>= 100` | TBD              |
| Actionable bug/feature issues opened       | `>= 5`   | TBD              |
| Critical crash / linkage bugs              | `0`      | TBD              |
