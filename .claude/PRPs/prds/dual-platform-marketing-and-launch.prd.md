# HEIC to JPG — Dual-Platform (Windows + macOS) Storefront, Screenshots & Launch Campaign

## Problem Statement

`heic-to-jpg` now supports both **Windows 10/11 (x64, `4.6 MB`)** and **macOS Apple Silicon (M1–M6, `4.1 MB`)** in its merged codebase (`v0.2.0`), yet the public storefront and distribution channels still present it as a Windows-only project with zero outbound awareness. Specifically: `v0.2.0` has not yet been pushed/tagged so GitHub `releases/latest` still serves Windows-only `v0.1.0`; `docs/screenshots/` and `docs/social-preview.png` show only Windows visuals and Windows-only copy (*"Stop paying to open iPhone photos on Windows"*); `README.md` lacks macOS visual proof and a comparison against macOS's own Preview/Finder Quick Actions limitations; and there is no structured marketing kit to introduce the dual-platform launch to Reddit, Hacker News, Product Hunt, X, or software directories. Without real macOS proof, a refreshed dual-OS storefront, and a coordinated launch kit, macOS and cross-platform users will neither discover nor trust the new `.dmg` release.

## Evidence

- **Live release gap**: Local `main` (`a5bc931`) holds all 5 macOS ARM64 phases and `v0.2.0`, while GitHub `releases/latest` still points to `v0.1.0` (Windows `.exe` only). Clicking the macOS download badge in `README.md` will fail to find a `.dmg` until `v0.2.0` is published.
- **Visual proof gap (`docs/screenshots/`, `docs/social-preview.png`)**:
  - `docs/screenshots/` contains 4 Windows-only JPEGs (`app-home.jpg`, `batch-queue.jpg`, `about-offline-lgpl.jpg`, `installer-size-4-6mb.jpg`) and `0` macOS screenshots.
  - `docs/social-preview.png` (`1280×640`, generated from `scratch/social-preview.html`) displays badge `Open source · MIT · Windows 10/11`, hook `Stop paying to open iPhone photos on Windows.`, and pill `4.6 MB installer` — completely omitting macOS Apple Silicon (`4.1 MB`).
- **Comparison & positioning gap (`README.md:40-52`)**: The "Why People Switch" comparison table compares against Paid Desktop Converters, Free Online Websites, and Microsoft HEVC Codec, but omits **macOS Preview / Finder Quick Actions** (no JPEG quality slider, no nested folder mirroring, dumps JPGs beside originals, Preview RAM hangs on large batches).
- **Verified technical proof points ready to market**:
  - macOS Apple Silicon `.dmg` measured locally at **4.14 MiB (`4.1 MB`)** — even smaller than the **4.6 MB** Windows installer — and roughly **11–48× smaller** than Electron/commercial desktop converters (`50–200+ MB`).
  - Both platforms dynamically link minimal LGPL-3.0 `libheif` + `libde265` with **zero GPL `x265`** (verified in CI via `dumpbin /DEPENDENTS` on Windows and `otool -L` + `codesign --verify --deep --strict` on macOS).
  - Genuine **zero-network** capability manifest (`src-tauri/capabilities/default.json`), zero telemetry, MIT-licensed app source, and CI-generated `SHA256SUMS.txt`.
- **OSS launch playbook research (2025–2026 best practices)**:
  - **Show HN** rewards humble, literal titles and deeply technical Maker First Comments (e.g., Rust + Tauri v2 `4.1 MB` `.dmg`, catching Homebrew's GPL `x265` linkage trap, and ad-hoc `hardenedRuntime: false` for `@rpath` `.dylib`s).
  - **Reddit** (`r/macapps`, `r/opensource`, `r/windows`, `r/software`) removes hype/self-promo announcements but upvotes honest problem-first stories tailored to each subreddit's rules.
  - **Product Hunt Sunday launches** face far less corporate/AI competition than Tuesdays and offer the highest odds of earning a permanent Top-5 badge for indie open-source desktop utilities.
  - **Long-tail directories** (`AlternativeTo`, `MacNative`, `Peerlist`, `Awesome Tauri`) sustain organic downloads months after launch week.
- *Assumption — needs validation post-launch*: Pairing real Windows + macOS screenshots and a refreshed dual-OS Social Preview with channel-native launch copy will drive meaningful cross-platform stars and downloads for `v0.2.0`.

## Proposed Solution

Execute a 4-phase dual-platform storefront & launch upgrade that makes `heic-to-jpg` unmistakably compelling for both Windows and macOS Apple Silicon users—while staying 100% honest, hype-checked, and backed by verifiable proof:

1. **Publish live `v0.2.0` dual-OS Release first**: Push `main` and tag `v0.2.0` (with owner approval) so GitHub Actions builds and publishes both `HEIC.to.JPG_0.2.0_x64-setup.exe` and `HEIC.to.JPG_0.2.0_aarch64.dmg` plus combined `SHA256SUMS.txt`, ensuring every marketing link lands on real downloadable installers.
2. **Capture real macOS screenshots & refresh the `1280×640` Social Preview**: Capture clean, EXIF-stripped, privacy-safe window screenshots of the live macOS Apple Silicon `v0.2.0` app (`macos-app-home.jpg`, `macos-about-v0-2-0.jpg`, and optional `macos-dmg-size-4-1mb.jpg`), and regenerate `docs/social-preview.png` (`1280×640`, Hallmark `Dose` tokens + local Fontsource fonts) showcasing **Windows (`4.6 MB`) + macOS Apple Silicon (`4.1 MB`)**.
3. **Overhaul `README.md` into an engaging dual-platform showcase**: Upgrade the hero, showcase Windows + macOS screenshots side-by-side/paired, expand the "Why People Switch" table to include **macOS Preview / Finder Quick Actions**, highlight exact live `v0.2.0` asset sizes, and sharpen scannability for both everyday users and open-source developers.
4. **Produce a ready-to-post Multi-Channel Marketing & Launch Kit (`docs/marketing/`)**: Write channel-native, anti-spam copy and a 30-day launch calendar covering Show HN, Product Hunt (Sunday strategy), Reddit (`r/macapps`, `r/opensource`, `r/windows`, `r/software`), X/Twitter, LinkedIn, a 20-second short-form video demo script (TikTok/Reels/Shorts), and open-source directory submissions (`AlternativeTo`, `MacNative`, `Peerlist`, `Awesome Tauri`).

## Key Hypothesis

We believe **shipping live dual-OS `v0.2.0` downloads, adding real macOS screenshots + a dual-platform Social Preview, upgrading `README.md` with Windows + macOS pain-point comparisons, and executing a channel-native launch kit across Show HN, Reddit, Product Hunt, and X** will **unlock organic discovery and cross-platform trust** for **both Windows and Apple Silicon Mac users converting iPhone HEIC photos**.
We'll know we're right when **`v0.2.0` is live with green dual-OS CI, 100% of visual assets and README links pass verification, and the first 30 days post-launch reach `>= 250` combined Windows + macOS Release downloads (with `>= 30%` macOS share) and `>= 100` GitHub stars**.

## What We're NOT Building

- **Standalone marketing website (GitHub Pages / custom domain)** — Deferred; the GitHub repo + Releases page + social preview card convert fastest for open-source desktop tools without splitting maintenance.
- **Automated posting bots or paid ads** — Out of scope; authentic manual founder posts with real engagement outperform automated spam (and avoid Reddit/HN bans).
- **Intel Mac (`x86_64`) or Linux builds** — Explicitly out of scope; every marketing message honestly states **Windows 10/11 (x64)** and **macOS Apple Silicon (M1–M6)**.
- **Core app code changes** — Out of scope; `v0.2.0` app code and packaging are already verified and merged on `main`.
- **Fake testimonials, inflated benchmarks, or unverified claims** — Strictly forbidden; every number (`4.6 MB`, `4.1 MB`, `0` network permissions, `0` GPL `x265`) must match live `v0.2.0` build artifacts.

## Success Metrics

| Metric | Target | How Measured |
| --- | --- | --- |
| Live dual-OS Release availability | `v0.2.0` live with `.exe`, `.dmg`, and combined `SHA256SUMS.txt` | Incognito browser check on `github.com/hanssagita/heic-to-jpg/releases/latest` |
| Visual asset hygiene | 0 EXIF tags, 0 private desktop/name slivers, `social-preview.png` exact `1280×640` and `< 1 MB` | Python `PIL` check + visual inspection of every generated image |
| README quality & link integrity | 0 broken relative links/images, `npm run verify` exit `0` | Automated link script + `npm run verify` |
| Launch kit completeness | Ready-to-post copy for Show HN, Product Hunt, 4 Reddit subs, X, LinkedIn, 20s short video, 4 directories + 30-day schedule | File checklist under `docs/marketing/` |
| 30-day adoption *(post-launch)* | `>= 250` total `v0.2.0` downloads (`>= 30%` macOS `.dmg`) & `>= 100` GitHub stars | GitHub Releases download counts & repo star count |

## Open Questions

- [ ] **macOS Screen Recording permission**: Headless `screencapture -l <wid>` requires macOS Screen Recording permission for the terminal. If blocked by macOS TCC, fallback is a 10-second manual capture (`Cmd+Shift+4 → Space → Click` on `HEIC to JPG` window) or rendering the exact app UI via headless Chrome + clean macOS window chrome only if explicitly approved — **real native macOS window capture is strongly preferred**.
- [ ] **Owner approval for `git push origin main` & `git push origin v0.2.0`**: Per `AGENTS.md`, pushing to `main` and tagging `v0.2.0` triggers public CI and publishes the live GitHub Release; confirm timing before Phase 1 push.
- [ ] **Owner social accounts & handle**: Confirm which accounts the owner actively maintains (Reddit karma/age for `r/macapps` & `r/opensource`, HN account age, X handle, Product Hunt maker profile) so launch timing in `docs/marketing/launch-playbook.md` matches reality.
- [ ] **GitHub Web UI metadata update**: Uploading refreshed `docs/social-preview.png` and updating repo description/topics (`windows`, `macos`, `apple-silicon`, `dmg`, `heic`, `heic-to-jpg`, `tauri`, `rust`, `offline`, `free`) remains a 30-second manual step in GitHub Settings.

---

## Users & Context

**Primary User — Segment A (Everyday Windows + Mac iPhone Photo Sharers)**
- **Who**: Non-technical iPhone/iPad owners using a Windows PC or Apple Silicon Mac who need to convert batches of `.heic` photos to `.jpg` for Windows/Android family members, coworkers, or web upload forms.
- **Current behavior**: On Windows, hits `$0.99` Microsoft HEVC extension nags or "Go Pro" paywalls; on Mac, fights Finder Quick Actions (no quality slider, dumps JPGs beside originals) or Preview RAM hangs, or sees `$29` paid Mac utilities.
- **Trigger**: Sees a crisp Reddit/X/Product Hunt/TikTok post showing a 4 MB free offline converter working cleanly on both Windows and Mac.
- **Success state**: Clicks straight to GitHub, sees real screenshots for their OS, clicks Download for Windows or macOS, and converts a folder in 30 seconds.

**Primary User — Segment B (Open-Source Enthusiasts, Indie Devs & Tech Communities)**
- **Who**: Readers of Hacker News (`Show HN`), `r/opensource`, `r/macapps`, and X tech circles who appreciate tiny native Rust/Tauri binaries, privacy-verifiable capability manifests, and honest licensing.
- **Current behavior**: Ignores bloated 150 MB Electron wrappers and generic AI-looking landing pages; immediately inspects binary size, license, network permissions, and GitHub Actions transparency.
- **Trigger**: Spots a humble, concrete technical hook (*"4.1 MB macOS / 4.6 MB Windows offline HEIC→JPG converter in Rust + Tauri v2, zero network permissions, zero GPL x265"*).
- **Success state**: Stars the repo, shares it in comments when others ask for a HEIC converter, or opens constructive issues/PRs.

**Job to Be Done**
When **I see `heic-to-jpg` shared on Hacker News, Reddit, Product Hunt, or X**, I want to **instantly verify it runs natively on my OS (Windows or Apple Silicon Mac), is genuinely tiny, free, and offline, and grab the right installer in one click**, so I can **convert my HEIC photos safely or star/recommend it to friends**.

**Non-Users**
- **Intel Mac (`x86_64`) and Linux users** — Explicitly noted as unsupported in all copy to avoid disappointment or angry comments.
- **Enterprise buyers needing signed MSI/MDM or Mac App Store enterprise deployment** — Out of scope for free community launch.

---

## Solution Detail

### Core Capabilities (MoSCoW)

| Priority | Capability | Rationale |
| --- | --- | --- |
| Must | Live `v0.2.0` dual-OS GitHub Release (Windows `.exe` + macOS ARM64 `.dmg` + combined `SHA256SUMS.txt`) | Never launch marketing before download links actually serve both platforms |
| Must | Real macOS Apple Silicon screenshots (`macos-app-home.jpg`, `macos-about-v0-2-0.jpg`) stripped of EXIF & private slivers | Visual proof on macOS is mandatory for `r/macapps`, Product Hunt, and Mac visitors |
| Must | Refreshed `1280×640` `docs/social-preview.png` showcasing Windows (`4.6 MB`) + macOS (`4.1 MB`) | First image rendered on every X, Reddit, LinkedIn, Slack, and Discord share |
| Must | Upgraded dual-platform `README.md` with paired Windows + macOS showcase & expanded comparison table (adding macOS Preview/Quick Actions) | Converts incoming launch traffic into downloads and GitHub stars |
| Must | Complete channel-native Marketing & Launch Kit (`docs/marketing/`) covering Show HN, Product Hunt (Sunday), Reddit (4 subs), X, LinkedIn, 20s video script, directories & 30-day calendar | Removes guesswork and avoids self-promo bans while maximizing adoption |
| Should | macOS `.dmg` Finder size screenshot (`macos-dmg-size-4-1mb.jpg`) mirroring Windows `installer-size-4-6mb.jpg` | Concrete visual proof of `4.1 MB` tiny footprint |
| Could | 15–20s silent looping demo GIF/MP4 for Product Hunt & X | High engagement boost on launch day (can record from live Mac app after Phase 2) |
| Won't | Standalone GitHub Pages site, paid ads, automated social bots | Out of scope / lower ROI than GitHub storefront + authentic founder posts |

### MVP Scope

- Live `v0.2.0` GitHub Release serving both `.exe` and `.dmg`.
- At least 2 real sanitized macOS screenshots + refreshed dual-OS `docs/social-preview.png`.
- Overhauled `README.md` highlighting both platforms with zero broken links.
- Complete copy-pasteable `docs/marketing/` kit ready for the owner to post across Show HN, Reddit, Product Hunt, X, LinkedIn, short video, and software directories.

### User Flow

1. User discovers post on Show HN / `r/macapps` / `r/opensource` / Product Hunt / X → rich `1280×640` dual-OS social card previews *"4.6 MB Windows · 4.1 MB macOS · 100% Offline"*.
2. Clicks through to `github.com/hanssagita/heic-to-jpg` → immediately sees both Download CTAs, real Windows & macOS screenshots, and the 5-column comparison table (including macOS Preview/Quick Actions).
3. Clicks **Download for Windows** or **Download for macOS ARM64** → lands directly on live `v0.2.0` Release with `.exe`, `.dmg`, and `SHA256SUMS.txt`.
4. Installs in 30 seconds using clear SmartScreen / Gatekeeper steps → converts photos offline → stars repo or upvotes launch thread.

---

## Technical Approach

**Feasibility**: **HIGH**

**Architecture Notes**
- **macOS screenshot capture**: Launch the already-built `HEIC to JPG.app` from `src-tauri/target/aarch64-apple-darwin/release/bundle/dmg/HEIC to JPG_0.2.0_aarch64.dmg`, capture exact window via macOS `screencapture -x -o -l <windowID>` (with Python/Swift `Quartz`/`CGWindowListCopyWindowInfo` lookup so only the app window is captured), strip all metadata via `PIL` (`quality=90`, RGB JPEG, `exif_tags = 0`), and visually inspect via `read_file` before committing. If macOS TCC blocks headless Screen Recording, pause for a 10-second manual `Cmd+Shift+4 → Space → Click` capture from the owner.
- **Social Preview regeneration**: Update `/Users/hans.soegiarto/.gemini/antigravity/brain/33dfeeea-047d-4647-89df-2fe280cf532a/scratch/social-preview.html` (or a clean reproducible template) using exact `src/tokens.css` Hallmark `Dose` OKLCH palette + local Fontsource `.woff2` fonts + paired macOS/Windows screenshot frame, render `1280×640` PNG via headless Google Chrome (`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome --headless --screenshot --window-size=1280,640`), verify dimensions (`1280×640`) and file size (`< 1 MB`), and visually inspect via `read_file`.
- **README & Marketing Kit**: All Markdown files checked by Prettier (`npm run verify`) and a relative-link audit script; zero source code or app bundle changes (`0/200` non-exempt diff lines).

**Technical Risks**

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| macOS TCC blocks headless `screencapture` permission | Medium | Medium | Test capture cleanly first; if blocked, guide owner through 10s `Cmd+Shift+4 → Space → Click` into repo folder, then sanitize/crop/strip EXIF automatically |
| Marketing claims drift from live `v0.2.0` CI artifact sizes | Low | Medium | Run Phase 1 (`v0.2.0` release) first so Phase 2–4 cite exact live CI-built `.exe` & `.dmg` sizes |
| Reddit / Show HN moderators remove promotional posts | Medium | High | Write community-native, humble, problem/architecture-first posts respecting each subreddit's sidebar rules and HN Show HN guidelines; never blast all subs on the same day |
| Private desktop sliver or EXIF metadata in screenshots | Low | High | Capture window-only (`-l`), strip EXIF (`exif_tags=0`), and visually inspect every image via `read_file` before commit |

---

## Implementation Phases

<!--
  STATUS: pending | in-progress | complete
  PARALLEL: phases that can run concurrently (e.g., "with 3" or "-")
  DEPENDS: phases that must complete first (e.g., "1, 2" or "-")
  PRP: link to generated plan file once created
-->

| # | Phase | Description | Status | Parallel | Depends | PRP Plan |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Push `main` & Publish Live `v0.2.0` Dual-OS Release | Push merged `main`, tag `v0.2.0` (with owner approval), verify green Windows + macOS CI and live dual-OS GitHub Release assets + `SHA256SUMS.txt` | complete | - | - | `.claude/PRPs/reports/publish-live-v0-2-0-dual-os-release-report.md` |
| 2 | Real macOS Screenshots & Dual-OS Social Preview (`1280×640`) | Capture & sanitize real Apple Silicon macOS screenshots and regenerate `docs/social-preview.png` promoting both Windows & macOS | complete | with 4 | 1 | `.claude/PRPs/reports/macos-screenshots-and-dual-os-social-preview-report.md` |
| 3 | Engaging Dual-Platform `README.md` Overhaul | Upgrade `README.md` with Windows + macOS visual showcase, expanded comparison table (adding macOS Preview/Quick Actions), exact live `v0.2.0` sizes, and sharper conversion copy | complete | - | 1, 2 | `.claude/PRPs/reports/dual-platform-readme-overhaul-report.md` |
| 4 | Multi-Channel Marketing & Launch Campaign Kit | Create `docs/marketing/` playbooks & ready-to-post copy for Show HN, Product Hunt (Sunday), Reddit (4 subs), X, LinkedIn, 20s video demo, directories, and 30-day schedule | complete | with 2 | 1 | `.claude/PRPs/reports/multi-channel-marketing-and-launch-kit-report.md` |

### Phase Details

**Phase 1: Push `main` & Publish Live `v0.2.0` Dual-OS Release**
- **Goal**: Make `v0.2.0` (Windows `.exe` + macOS ARM64 `.dmg` + combined `SHA256SUMS.txt`) publicly downloadable on GitHub before any marketing refresh goes live.
- **Scope**: With explicit owner approval, push `origin main`, wait for green `CI` (`frontend`, `backend`, `backend-macos`) and `Build & Release Installers`, create & push annotated tag `v0.2.0`, and verify the live Release page assets, sizes, and `SHA256SUMS.txt` via browser/CLI.
- **Success signal**: `https://github.com/hanssagita/heic-to-jpg/releases/tag/v0.2.0` is live (`Latest`) with both `.exe` and `.dmg`, combined `SHA256SUMS.txt`, and exact verified sizes.

**Phase 2: Real macOS Screenshots & Dual-OS Social Preview (`1280×640`)**
- **Goal**: Produce authentic, privacy-clean macOS visual proof and an unmistakable dual-platform GitHub/social share banner.
- **Scope**:
  - Capture `docs/screenshots/macos-app-home.jpg` and `docs/screenshots/macos-about-v0-2-0.jpg` (plus optional `docs/screenshots/macos-dmg-size-4-1mb.jpg`), crop any stray edge pixels, strip EXIF (`exif_tags=0`), visually inspect.
  - Render refreshed `docs/social-preview.png` (`1280×640`, `< 1 MB`) using Hallmark `Dose` tokens + Fontsource `.woff2` featuring **Windows (`4.6 MB`) + macOS Apple Silicon (`4.1 MB`)** and paired visual proof.
- **Success signal**: All images pass `PIL` metadata/dimension audit, visual inspection shows zero leaks/clipping, and `npm run verify` exits `0`.

**Phase 3: Engaging Dual-Platform `README.md` Overhaul**
- **Goal**: Turn `README.md` into a high-converting dual-OS landing page that convinces both Windows and Mac visitors in 5 seconds.
- **Scope**:
  - Sharper dual-OS hero + live `v0.2.0` Windows & macOS Download CTAs.
  - Paired Windows + macOS screenshot showcase (`app-home.jpg` + `macos-app-home.jpg`, plus `macos-about-v0-2-0.jpg`).
  - Expanded "Why People Switch" comparison table adding **macOS Preview / Quick Actions** column (honestly highlighting quality slider, nested folder mirroring, RAM efficiency, non-cluttered saves).
  - Exact live `v0.2.0` asset sizes & clean 30-second Windows + macOS install/verify steps.
- **Success signal**: 0 broken relative links/images, Prettier + `npm run verify` pass, independent checker approves.

**Phase 4: Multi-Channel Marketing & Launch Campaign Kit**
- **Goal**: Give the owner a complete, low-effort, anti-spam launch kit to drive stars and downloads across high-intent channels over 30 days.
- **Scope**:
  - `docs/marketing/launch-playbook.md` — 30-day staggered schedule, GitHub About description/topics/Social Preview upload checklist, directory submission list (`AlternativeTo`, `MacNative`, `Peerlist`, `Awesome Tauri`), and KPI tracking table.
  - `docs/marketing/show-hn-and-product-hunt.md` — Show HN literal title + deep technical Maker First Comment; Product Hunt Sunday launch assets (tagline, short/long description, gallery slide captions, Maker Comment).
  - `docs/marketing/reddit-posts.md` — Distinct, non-spammy, rule-compliant posts for `r/macapps`, `r/opensource`, `r/windows`, and `r/software`.
  - `docs/marketing/social-and-short-video.md` — X/Twitter launch thread (with hook variants), LinkedIn builder post, and 20-second TikTok/Reels/Shorts screen-demo script.
- **Success signal**: Every stat and claim matches live `v0.2.0` facts, zero hype exaggerations, `npm run verify` exits `0`, independent checker approves.

### Parallelism Notes

- **Phase 1** runs first so live `v0.2.0` CI artifact sizes and public release URLs are confirmed ground truth.
- **Phase 2** (screenshots + social preview) and **Phase 4** (marketing copy kit) can run in parallel once `v0.2.0` sizes are confirmed.
- **Phase 3** (`README.md` overhaul) depends on Phase 2 so it embeds the exact committed macOS screenshot paths.

---

## Decisions Log

| Decision | Choice | Alternatives | Rationale |
| --- | --- | --- | --- |
| Release before marketing | Push `main` + tag `v0.2.0` in Phase 1 before refreshing README/marketing | Refresh README first while `v0.1.0` is live | Prevents broken macOS download promise on `releases/latest` |
| macOS visual proof | Real native macOS window screenshots (`macos-app-home.jpg`, `macos-about-v0-2-0.jpg`) | Reusing Windows screenshots only; fake mockups | Native traffic lights & real `Version 0.2.0` build instant trust on `r/macapps`, HN, and Product Hunt |
| Social preview design | Refresh `1280×640` Hallmark `Dose` PNG for Windows (`4.6 MB`) + macOS (`4.1 MB`) | Keep Windows-only card | Social cards drive CTR across X, Reddit, LinkedIn, and Discord shares |
| Product Hunt timing | Sunday launch strategy | Tuesday launch | Lower competition on Sundays gives indie OSS utilities the highest odds of a Top-5 badge |
| Marketing kit location | `docs/marketing/*.md` in repo | Scratch-only files | Versioned, searchable, reusable across future releases (`v0.3.0+`) and easy for owner to copy-paste |

---

## Research Summary

**Market & Launch Context**
- Open-source desktop utilities convert best when leading with a 5-second positioning hook (size, offline privacy, zero paywall), real OS-native screenshots, and transparent trust signals (MIT license, zero-network capability manifest, CI checksums).
- **Show HN** favors humble literal titles + technical architecture first comments; **Reddit** favors subreddit-tailored problem stories (`r/macapps` on Preview/Quick Actions/paid Mac app pain, `r/opensource` on Rust/Tauri/LGPL/zero-network); **Product Hunt** favors Sunday launches for Top-5 badge odds; **AlternativeTo / MacNative / Peerlist** provide compounding long-tail downloads.

**Technical Context**
- Local `main` (`a5bc931`) already has `v0.2.0` merged, tested, and verified locally (`4.14 MiB` `.dmg`, clean-env launch confirmed).
- `docs/screenshots/` currently holds 4 Windows JPEGs (`624 KB` total) and `docs/social-preview.png` (`115 KB`, `1280×640`).
- Local machine has `screencapture`, `osascript`, Python `PIL 12.0.0`, and Google Chrome headless (previously used to render `docs/social-preview.png` cleanly from local Fontsource `.woff2` files).

---

*Generated: 2026-12-29T17:13:00+07:00*
*Status: READY FOR PLANNING*
