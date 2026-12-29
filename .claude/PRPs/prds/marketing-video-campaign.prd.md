# Marketing Video Campaign — HEIC to JPG `v0.2.0`

## Problem Statement

`HEIC to JPG v0.2.0` is live on GitHub Releases for both Windows 10/11 (`4.6 MB`) and macOS Apple Silicon (`4.1 MB`), and written launch drafts exist in `.local/marketing/`, but there are **zero video assets** for visual-first distribution channels (Instagram Reels/Feed, TikTok, X/Twitter, LinkedIn, YouTube Shorts). Static screenshots and text-only posts get buried in algorithmic feeds and fail to prove in under 30 seconds how fast, clean, and genuinely offline the drag-and-drop conversion workflow is — leaving mass-adoption reach on the table.

## Evidence

- Live `v0.2.0` Release (`github.com/hanssagita/heic-to-jpg/releases/tag/v0.2.0`) ships verified dual-OS installers (`HEIC.to.JPG_0.2.0_x64-setup.exe` at `4.59 MB`, `HEIC.to.JPG_0.2.0_aarch64.dmg` at `4.15 MB`) plus `SHA256SUMS.txt`.
- Existing `.local/marketing/social-and-short-video.md` includes a 20-second storyboard outline, and `.local/marketing/launch-playbook.md` schedules short-form video + X/LinkedIn clips, yet no rendered `.mp4` files or cover thumbnails exist.
- Platform distribution research (2025–2026 specs):
  - **Instagram Reels & TikTok** prioritize `9:16` (`1080×1920`, H.264 `.mp4`, 30fps) with strict UI safe zones (top `220px`, bottom `470px`, right `180px` clear) and `0–3s` pain-point hooks.
  - **X (Twitter)** favors native `16:9` (`1920×1080`) or `9:16` video with the GitHub URL placed in **reply 1** rather than the main post to avoid link throttling.
  - **LinkedIn** favors `4:5` (`1080×1350`) or `16:9` native `.mp4` videos (15–30s optimal) designed to be understood 100% muted with high-contrast captions.
- Local toolchain audit confirmed zero-cost feasibility: built app frontend (`dist/`), Hallmark `Dose` tokens (`src/tokens.css`), `512×512` real icon (`src-tauri/icons/icon.png`), Python Playwright (`chromium-1243`) + bundled `ffmpeg-1011`, OpenCV/Pillow, and connected **ChatCut Desktop** MCP (Free tier, `3` credits; standard timeline assembly, timed captions, and H.264 `.mp4` export run locally without Pro Motion Graphics or credit burn).

## Proposed Solution

Build a repeatable, `$0`-cost **local video production pipeline** and produce a complete, ready-to-upload **multi-platform marketing video pack** stored strictly inside gitignored `.local/marketing/videos/` (with reusable generator scripts in `.local/marketing/video-studio/`). Playwright records crisp, deterministic interactions of the **real compiled `HEIC to JPG` UI** (`dist/` with an injected `window.__TAURI_INTERNALS__` mock matching `src/lib/tauri.ts`) alongside Hallmark `Dose`-styled kinetic typography hook/contrast/CTA scenes using the app's bundled Fontsource fonts and real icon. **ChatCut Desktop** assembles platform-specific timelines (`9:16`, `16:9`, `4:5`), applies safe-zone timed captions and subtle royalty-free UI SFX / minimal ambient audio, and exports upload-ready H.264 `.mp4` masters plus cover PNGs and a copy-paste `posting-kit.md` — keeping the public GitHub repository completely clean and production code untouched.

## Key Hypothesis

We believe shipping three native-aspect, muted-first, real-UI promo and how-to videos tailored to Instagram, TikTok, X, LinkedIn, and YouTube Shorts will stop scroll on visual feeds and convert viewers into Windows and Apple Silicon Mac users for `HEIC to JPG v0.2.0`.
We'll know we're right when the campaign drives **at least 250 combined `v0.2.0` downloads** (with `>= 30%` macOS `.dmg` share) and **at least 100 GitHub stars** within 30 days of launch.

## What We're NOT Building

- **Automated social media posting / API bots** — Manual upload keeps creator accounts safe from spam flags and lets the owner optionally pair trending native audio on Instagram Reels and TikTok.
- **Paid ChatCut Pro Motion Graphics or paid AI video/TTS generation** — Free tier has `3` credits and Motion Graphics export requires Pro; staying `$0` via Playwright HTML/CSS motion + ChatCut standard timeline keeps the workflow free and infinitely repeatable.
- **Committing video binaries or raw renders to git** — Large binary assets and internal marketing files belong in gitignored `.local/`, never in public repository history.
- **Production application code changes** — No modifications to `src/`, `src-tauri/`, `package.json`, or CI workflows; `npm run verify` remains untouched and green.
- **Multi-language dubs or talking-head avatar cuts** — Deferred to v2 after validating English muted-first video performance.

## Success Metrics

| Metric | Target | How Measured |
|--------|--------|--------------|
| Ready-to-upload platform masters exported | `3` `.mp4` files (`9:16`, `16:9`, `4:5`) + `3` cover PNGs | Automated `ffprobe` / OpenCV spec check + visual frame review in `.local/marketing/videos/` |
| Technical spec compliance (codec, FPS, safe zones, audio) | `100%` pass (H.264, `yuv420p`, `30fps`, AAC, valid safe zones, readable muted) | Verification script + frame-grid visual inspection |
| Production cost & repo cleanliness | `$0` credit spend, `0` tracked git diffs outside `.claude/` | `read_billing` check, `git status`, and `npm run verify` |
| 30-day campaign downloads (`v0.2.0` Win + Mac) | `>= 250` total (`>= 30%` macOS `.dmg`) | GitHub Releases download counts |
| 30-day GitHub stars | `>= 100` stars | GitHub repository insights |

## Open Questions

- [ ] **Trending native audio vs embedded ambient beat:** On Instagram Reels and TikTok, the owner can upload `promo-howto-9x16.mp4` as-is (with subtle UI SFX + minimal ambient pulse) or lower original audio to `15%` and attach a trending in-app track. Should v1 also export a `sfx-only` stem or keep one clean master per platform? *(Default: one clean master per platform with subtle UI SFX + minimal ambient pulse so it plays great everywhere immediately.)*
- [ ] **Future native OS capture:** If the owner later wants real macOS Finder / Windows Explorer drag-drop footage spliced into the opening 3 seconds, screen recording permission (macOS TCC) would be granted interactively. *(Deferred — v1 uses deterministic real compiled app UI + clean OS-neutral framing.)*

---

## Users & Context

**Primary User — Dual Mass-Adoption Audience**

1. **Everyday Consumer Persona (Instagram Reels, TikTok, YouTube Shorts)**
   - **Who:** Non-technical iPhone or iPad user who owns a Windows 10/11 PC or Apple Silicon Mac.
   - **Current behavior:** Hits a `.heic` upload rejection on a job portal, school site, messaging app, or Windows editor; googles "heic to jpg", gets burned by `"Go Pro"` paywalls, ad-filled upload websites, or clunky Finder Quick Actions.
   - **Trigger:** Scrolling short-form video feeds and seeing an instant, recognizable `.heic` frustration hook in the first 3 seconds.
   - **Success state:** Watches the 28-second walkthrough muted or with sound, immediately understands how to drag-drop a folder and convert offline for free, bookmarks/shares the video, and downloads the installer from GitHub.

2. **Builder / Power-User Persona (X/Twitter, LinkedIn, Product Hunt)**
   - **Who:** Software engineer, designer, photographer, or indie maker who hates 150 MB Electron bloat and cloud-uploading private files.
   - **Current behavior:** Scans X/LinkedIn feeds for crisp, high-craft open-source utilities with verifiable engineering rigor.
   - **Trigger:** Seeing a native video contrasting `4.6 MB` Windows / `4.1 MB` macOS Rust + Tauri v2 binaries, zero network permissions, and clean LGPL-3.0 `libheif` linkage (no GPL `x265`).
   - **Success state:** Watches the 30-second demo, clicks the repo link in reply 1 / comments, stars the repository, and downloads or shares with teammates.

**Job to Be Done**
When I scroll social media and hit a relatable `.heic` conversion headache, I want to see a 30-second visual proof of a tiny, free, 100%-offline converter working end-to-end, so I can trust it and download it from GitHub immediately without paywalls or cloud risk.

**Non-Users**
- Intel Mac (`x86_64`) users — explicitly unsupported (`v0.2.0` targets Apple Silicon M1–M6 only; never imply Intel support).
- Enterprise IT buyers requiring Apple-notarized / EV-signed MSI/PKG installers — builds are `$0` unsigned (Windows) / ad-hoc signed (macOS) with `SHA256SUMS.txt`.
- Mobile-only users without a Windows PC or Mac.
- Pro RAW photography workflows needing Lightroom/Capture One color grading.

---

## Solution Detail

### Deliverable Inventory (Saved in Gitignored `.local/marketing/videos/`)

| Deliverable | Target Platforms | Resolution & Ratio | Duration | Story Focus |
|-------------|------------------|--------------------|----------|-------------|
| `promo-howto-9x16.mp4` | Instagram Reels, TikTok, YouTube Shorts | `1080×1920` (`9:16`) | `~28s` | Viral pain hook → paywall/cloud contrast → 3-step live app how-to → offline proof → GitHub CTA (`Link in bio`) |
| `launch-demo-16x9.mp4` | X (Twitter), Product Hunt, Reddit video | `1920×1080` (`16:9`) | `~30s` | Full desktop Hallmark `Dose` UI walkthrough + Rust/Tauri v2, `4.6 MB`/`4.1 MB`, zero-network capability & LGPL proof → GitHub CTA (`Link in reply`) |
| `feed-walkthrough-4x5.mp4` | LinkedIn Feed, Instagram Feed Post | `1080×1350` (`4:5`) | `~30s` | Muted-first builder + everyday value framing → 3-step drag/slider/convert demo → dual-OS parity → GitHub CTA (`Link in comments`) |
| `cover-9x16.png`, `cover-16x9.png`, `cover-4x5.png` | Cover frames / thumbnails for all platforms | Matching native dims | Static | High-contrast Hallmark `Dose` poster frames with real app preview + `4.6 MB Win · 4.1 MB Mac · 100% Free` hook |
| `posting-kit.md` | Owner execution guide | Markdown | - | Copy-paste captions, hashtags, X reply-1 link rule, LinkedIn comment link, upload settings & schedule |

### Storyboard Blueprint (Core 28–30s Narrative Arc)

| Beat | Time | Visual | On-Screen Kinetic Copy | Goal |
|------|------|--------|------------------------|------|
| **1. Pain Hook** | `0:00–0:03` | High-contrast error/paywall pattern interrupt (`IMG_4821.HEIC — Unsupported` + `"Go Pro $9.99/mo"` crossed out) | **"Stop paying to convert iPhone photos."** | Stop scroll in `< 3s` |
| **2. Contrast & Reveal** | `0:03–0:07` | Real `HEIC to JPG` icon + dual-OS pill reveal (`Windows 10/11 · 4.6 MB`, `macOS M1–M6 · 4.1 MB`) | **"Free. 100% offline. 4.1 MB Mac · 4.6 MB Win."** | Establish instant differentiation |
| **3. How-To Step 1 (Add Folder)** | `0:07–0:12` | Real compiled `dist/` app UI: smooth cursor clicks **Add folder** → queue fills with 6 `.heic` photos + status notice skipping `.MOV` Live Photos & `.AAE` | **"Step 1: Drop photos or an entire folder."** | Prove zero-friction batch intake |
| **4. How-To Step 2 (Quality & Convert)** | `0:12–0:18` | Cursor slides Quality to `92%` (Same folder / Custom folder visible), clicks green pill **Convert** → fast row-by-row progress bar finishes (`6 of 6 saved`) | **"Step 2: Pick quality. Click Convert."** | Show live speed & polish |
| **5. How-To Step 3 (Safe Output)** | `0:18–0:22` | `All 6 photos saved` banner + **Show in folder** highlight + metadata badges (`EXIF Date Taken`, `Upright`, `Display P3`, `Originals untouched`) | **"Step 3: Clean JPGs. Originals untouched."** | Reinforce photo safety & fidelity |
| **6. Trust & Offline Flex** | `0:22–0:26` | Real **About** dialog (`Version 0.2.0`, *Works offline*, zero network permissions, MIT + dynamic LGPL-3.0 `libheif`, `SHA256SUMS.txt`) | **"Zero uploads. Zero ads. Open source (MIT)."** | Build developer & privacy trust |
| **7. Crisp CTA** | `0:26–0:28/30` | Real app icon + `github.com/hanssagita/heic-to-jpg` + platform-specific footer (`Link in bio` / `Link in reply` / `Link in comments`) + subtle `Apple Silicon M1–M6 & Windows 10/11` note | **"Free forever on GitHub."** | Drive immediate downloads & stars |

### Core Capabilities (MoSCoW)

| Priority | Capability | Rationale |
|----------|------------|-----------|
| **Must** | Real compiled UI Playwright capture harness (Discover → Rehearse → Record) with deterministic Tauri IPC mock | Proves authentic app visuals & interaction without faking UI or mutating app source |
| **Must** | Hallmark `Dose` brand consistency (`src/tokens.css` OKLCH palette, bundled `Schibsted Grotesk` & `Instrument Sans` fonts, real `src-tauri/icons/icon.png`) | Keeps marketing videos visually cohesive with the app and non-generic |
| **Must** | 3 verified H.264 `.mp4` platform masters (`9:16`, `16:9`, `4:5`) exported via ChatCut Desktop into `.local/marketing/videos/` | Covers IG Reels/Feed, TikTok, X, LinkedIn, and Shorts natively without black bars or UI cropping |
| **Must** | Platform safe-zone enforcement + muted-first burnt-in captions | Majority of social viewers watch muted; text must never hide behind IG/TikTok overlays |
| **Must** | Subtle synthesized UI SFX + minimal ambient audio track (AAC, normalized loudness) | Elevates polish at `$0` without robotic TTS or copyright claims |
| **Must** | Cover thumbnails (`3` PNGs) + `posting-kit.md` + strict `.local/` gitignore isolation | Lets the owner publish immediately with zero extra editing and zero public-repo clutter |
| **Should** | Reusable 1-command regeneration script in `.local/marketing/video-studio/` + retained ChatCut Desktop project | Enables fast updates when `v0.3.0` ships |
| **Could** | Optional `sfx-only` audio mix flag in the local script | Useful if the owner wants pure clicks without ambient pulse when layering trending TikTok music |
| **Won't** | Paid AI video/voice generation or ChatCut Pro Motion Graphics | Violates `$0` constraint and Free-tier limits |
| **Won't** | Auto-upload bots or editing production app files | Out of scope and unnecessary risk |

### Messaging & Truthfulness Guardrails

Every frame, caption, and posting-kit line MUST comply with `.local/marketing/launch-playbook.md`:
- **Exact `v0.2.0` facts only:** Windows 10/11 (x64) `4.6 MB` NSIS `.exe` (`4.59 MB`), macOS Apple Silicon (M1–M6, macOS 12+) `4.1 MB` `.dmg` (`4.15 MB`), MIT license, dynamic LGPL-3.0 `libheif` + `libde265` (zero GPL `x265`), zero network Tauri capabilities, `SHA256SUMS.txt`.
- **Never claim:** Intel Mac support, Apple notarization / paid Windows code signing, or invented speed benchmarks ("10x faster").
- **Design voice:** Sentence case, plain human words, zero AI-slop gradients or neon cyberpunk templates; authentic Hallmark `Dose` warm-paper (`#f7f5ee` / `oklch(97.6% 0.011 88)`) and chromatic green (`oklch(50% 0.13 160)`) palette.

### User Flow (Owner Publishing Workflow)

1. Open `.local/marketing/videos/` in Finder.
2. Preview `promo-howto-9x16.mp4`, `launch-demo-16x9.mp4`, and `feed-walkthrough-4x5.mp4` (plus cover PNGs).
3. Open `.local/marketing/videos/posting-kit.md` and copy the matched caption/hashtags per platform:
   - **Instagram Reels & TikTok (+ YT Shorts):** Upload `promo-howto-9x16.mp4` + `cover-9x16.png` → paste caption → add GitHub release link in bio/pinned comment.
   - **X (Twitter):** Upload `launch-demo-16x9.mp4` natively → paste hook tweet → post GitHub link in **Reply 1** immediately.
   - **LinkedIn & Instagram Feed:** Upload `feed-walkthrough-4x5.mp4` + `cover-4x5.png` → paste builder post → drop GitHub link in first comment (LinkedIn) / bio (IG).

---

## Technical Approach

**Feasibility**: **HIGH**

**Architecture Notes**
- **Two-Stage Hybrid Pipeline (Zero Cost, Zero App Code Edits):**
  1. **Stage 1 — Playwright Capture & Kinetic Scene Engine (`.local/marketing/video-studio/`):**
     - Serves compiled `dist/` over `127.0.0.1` ephemeral port (purely local loopback).
     - Injects `window.__TAURI_INTERNALS__` mock implementing exact IPC commands from `src/lib/tauri.ts`: `plugin:dialog|open`, `scan_inputs` (returns 6 realistic iPhone `.HEIC` items + `skippedCount: 4` for `.MOV`/`.AAE`), `start_conversion` (streams staggered `started` → `itemStarted` → `itemCompleted` → `finished` `Channel` events so the real progress bar and row statuses animate naturally), and `plugin:opener|reveal_item_in_dir`.
     - Follows `ui-demo` discipline (**Discover → Rehearse → Record**) with injected smooth SVG cursor, hover/click feedback, and deterministic timing.
     - Renders Hallmark `Dose`-branded HTML/CSS kinetic title, pain-hook, dual-OS comparison, feature-badge, and CTA scenes reusing bundled Fontsource `.woff2` fonts from `dist/assets/` and real `src-tauri/icons/icon.png` at native `1080×1920`, `1920×1080`, and `1080×1350` resolutions.
     - Transcodes Playwright VP8 `.webm` clips to constant-`30fps` H.264 `yuv420p` `.mp4` intermediates using Playwright's bundled `ffmpeg-1011`, and synthesizes a clean, subtle UI-click + minimal ambient pulse WAV/AAC track using Python (`wave`/`struct`/math) + `ffmpeg-1011` (`loudnorm` to `-16 LUFS`).
  2. **Stage 2 — ChatCut Desktop Multi-Timeline Assembly & Final Export:**
     - Creates one local ChatCut Desktop project (`HEIC to JPG v0.2.0 Campaign`, `30fps`) with three named timelines via `manage_timelines`: `9x16-reels-tiktok`, `16x9-x-launch`, and `4x5-linkedin-feed`.
     - Imports intermediate clips and audio via `push_asset` with `skipTranscription: true` (prevents unnecessary cloud audio uploads).
     - Sequences video & audio clips cleanly (`edit_track`, `edit_item`), adds crisp safe-zone timed captions where appropriate via `edit_captions` (`sourceTrackId: null`), and previews timeline frames via `preview_timeline`.
     - Exports final platform masters via ChatCut `export` (`format: "video"`, `codec: "h264"`, `videoProfile: "sdr_h264"`, `fps: 30`, `resolution: "native"`) directly to `.local/marketing/videos/`.
     - *Deterministic fallback:* If any ChatCut Free-tier constraint blocks a specific aspect ratio or export setting, `ms-playwright/ffmpeg-1011` renders the exact same specification cleanly without degrading quality.
- **Automated Video QA Gate (`.local/marketing/video-studio/verify_videos.py`):**
  - Verifies every exported `.mp4` with `ffprobe` / OpenCV: codec (`h264`), pixel format (`yuv420p`), exact resolution (`1080×1920`, `1920×1080`, `1080×1350`), FPS (`30`), duration (`24–34s`), valid AAC audio stream, non-zero file size (`< 50 MB`), and zero black/blank frames at `t=0.5s`, midpoint, and end.
  - Extracts a contact sheet of key frames (`0s`, `2s`, `5s`, `10s`, `15s`, `20s`, `24s`, `27s`) with safe-zone overlays drawn on an audit copy so the agent and independent checker visually verify text legibility and zero UI clipping before approval.
- **Repository Hygiene:**
  - `.local/` is already listed in `.gitignore`. Every script, intermediate clip, contact sheet, and final `.mp4` stays under `.local/marketing/`.
  - `npm run verify` runs unchanged and exits `0`.

**Technical Risks**

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| ChatCut Free tier rejects Motion Graphics or specific export dimensions | Medium | Never use ChatCut Pro Motion Graphics (`push_asset` type `motion-graphic`); render motion graphics as standard H.264 `.mp4` clips in Playwright first, assemble on standard ChatCut timeline, and keep `ffmpeg-1011` fallback ready. |
| Playwright `recordVideo` drops frames or produces variable FPS WebM | Medium | Capture at crisp viewport size with explicit timing waits; normalize every clip to constant `30fps` `yuv420p` H.264 via `ffmpeg-1011` (`-vsync cfr -r 30`) before ChatCut import. |
| Real app UI (`max-w-3xl` desktop layout) looks too tiny inside `9:16` vertical frame | High | Use responsive/zoomed framing (`640px` min-width layout scaled cleanly inside a `9:16` stage with deliberate close-up pans on DropZone, Quality slider, Convert button, and Saved banner) verified via safe-zone contact sheet. |
| Captions or CTA covered by Instagram Reels / TikTok bottom & right chrome | Medium | Enforce hard safe-zone padding in CSS & ChatCut layout (`top >= 230px`, `bottom >= 480px`, `right >= 190px`, `left >= 60px` on `1080×1920`) and visually inspect safe-zone overlay contact sheet. |
| Tauri `Channel` IPC mock diverges from real runtime behavior | Low | Mirror the exact callback protocol from `src/lib/tauri.ts` and `src/App.test.tsx`; run `ui-demo` Rehearsal phase asserting every DOM state transition before recording. |

---

## Implementation Phases

<!--
  STATUS: pending | in-progress | complete
  PARALLEL: phases that can run concurrently (e.g., "with 3" or "-")
  DEPENDS: phases that must complete first (e.g., "1, 2" or "-")
  PRP: link to generated plan file once created
-->

| # | Phase | Description | Status | Parallel | Depends | PRP Plan |
|---|-------|-------------|--------|----------|---------|----------|
| 1 | Video Studio Harness & Real UI Capture | Set up `.local/marketing/video-studio/`, local `dist/` server + Tauri IPC mock, Playwright Discover/Rehearse/Record real UI walkthrough clips, and `ffmpeg-1011` CFR transcode + QA script | complete | - | - | `.claude/PRPs/reports/video-studio-harness-and-ui-capture-report.md` |
| 2 | Branded Kinetic Scenes, Audio & `9:16` Vertical Master | Build Hallmark `Dose` kinetic hook/contrast/CTA scenes, synthesize subtle UI SFX + ambient audio, assemble & export `promo-howto-9x16.mp4` + `cover-9x16.png` via ChatCut Desktop, pass safe-zone visual QA | complete | - | 1 | `.claude/PRPs/reports/branded-9x16-vertical-master-report.md` |
| 3 | Landscape (`16:9`) & Feed (`4:5`) Platform Masters | Render `16:9` (X/Product Hunt) and `4:5` (LinkedIn/IG Feed) tailored layouts, assemble timelines in ChatCut Desktop, export `launch-demo-16x9.mp4`, `feed-walkthrough-4x5.mp4`, and cover PNGs, pass full spec & visual QA | complete | - | 2 | `.claude/PRPs/reports/landscape-and-feed-masters-report.md` |
| 4 | Posting Kit, Hygiene Verification & Re-Render Guide | Author `.local/marketing/videos/posting-kit.md`, verify `.local/` gitignore hygiene & `npm run verify`, audit all claims against `v0.2.0` Release, document 1-command re-render guide | complete | - | 3 | `.claude/PRPs/reports/posting-kit-and-final-audit-report.md` |

### Phase Details

**Phase 1: Video Studio Harness & Real UI Capture**
- **Goal:** Establish a reliable, repeatable local capture pipeline that records smooth, authentic `HEIC to JPG v0.2.0` UI walkthroughs without touching production code.
- **Scope:**
  - Create `.local/marketing/video-studio/` with local `dist/` HTTP server and `window.__TAURI_INTERNALS__` mock matching `src/lib/tauri.ts`.
  - Run `ui-demo` Discover + Rehearsal script verifying selectors (`Add folder`, quality range input, `Convert`, queue rows, `All 6 photos saved`, `About`, close button).
  - Record clean raw UI walkthrough clips (desktop wide for `16:9`, compact 640px for `9:16` / `4:5`) and transcode to constant-30fps H.264 `.mp4` intermediates via `ffmpeg-1011`.
  - Add `.local/marketing/video-studio/verify_videos.py` for `ffprobe`/OpenCV technical checks and contact-sheet generation.
- **Success signal:** Rehearsal exits `0`, intermediate UI clips pass CFR 30fps H.264 checks, contact sheet shows crisp `HEIC to JPG` Dose UI transitioning smoothly from empty → queued (with `.MOV` skip notice) → converting → saved → About offline/LGPL modal.

**Phase 2: Branded Kinetic Scenes, Audio & `9:16` Vertical Master**
- **Goal:** Ship the flagship vertical short-form video (`promo-howto-9x16.mp4`) and cover thumbnail optimized for Instagram Reels, TikTok, and YouTube Shorts.
- **Scope:**
  - Build Hallmark `Dose`-branded HTML/CSS kinetic scenes (Pain Hook, Dual-OS Contrast, Step callouts, Safe-Output Badges, GitHub CTA) using bundled Fontsource fonts and real `src-tauri/icons/icon.png`.
  - Generate subtle, clean UI SFX (soft click, slider tick, completion chime) + minimal ambient pulse audio track (`48kHz` stereo, normalized).
  - Create local ChatCut Desktop project (`HEIC to JPG v0.2.0 Campaign`), import clips (`skipTranscription: true`), assemble `9x16-reels-tiktok` timeline, add safe-zone captions, and export `.local/marketing/videos/promo-howto-9x16.mp4` (`1080×1920`, 30fps, H.264, AAC) + `cover-9x16.png`.
  - Visually inspect safe-zone contact sheet (`top 220px`, `bottom 470px`, `right 180px` unobstructed) and verify `$0` credit spend via `read_billing`.
- **Success signal:** `promo-howto-9x16.mp4` (`25–30s`, `1080×1920`, H.264/AAC) and `cover-9x16.png` pass automated QA + independent visual inspection with crisp readability muted and zero safe-zone collisions.

**Phase 3: Landscape (`16:9`) & Feed (`4:5`) Platform Masters**
- **Goal:** Deliver native-aspect masters for X/Twitter/Product Hunt (`16:9`) and LinkedIn/Instagram Feed (`4:5`) with platform-matched framing and copy emphasis.
- **Scope:**
  - Render tailored `1920×1080` (`16:9`) and `1080×1350` (`4:5`) kinetic scenes + desktop UI compositions (highlighting Rust + Tauri v2, zero network capabilities, dynamic LGPL `libheif` without GPL `x265`, and `SHA256SUMS.txt` on the X/LinkedIn cuts).
  - Add `16x9-x-launch` and `4x5-linkedin-feed` timelines to the same ChatCut Desktop project, sync audio & captions, and export `.local/marketing/videos/launch-demo-16x9.mp4`, `.local/marketing/videos/feed-walkthrough-4x5.mp4`, `cover-16x9.png`, and `cover-4x5.png`.
  - Run `verify_videos.py` + visual contact-sheet inspection across all 3 masters and 3 covers.
- **Success signal:** All 3 `.mp4` videos and 3 cover PNGs pass codec, dimension, FPS, duration, audio, and visual framing checks with zero artifacts or misleading claims.

**Phase 4: Posting Kit, Hygiene Verification & Re-Render Guide**
- **Goal:** Package copy-paste publishing instructions for every platform and verify zero repo/gate regressions.
- **Scope:**
  - Write `.local/marketing/videos/posting-kit.md` mapping each file to Instagram Reels, Instagram Feed, TikTok, X (with Reply-1 link rule), LinkedIn (with comment link + builder framing), and YouTube Shorts, including exact captions, hashtags, cover-image instructions, and optimal upload settings.
  - Add concise `.local/marketing/video-studio/README.md` explaining 1-command regeneration for future releases (`v0.3.0+`).
  - Run final truthfulness audit (every size/OS/license claim matches live `v0.2.0` Release), confirm `git status` shows zero untracked `.local/` leakage, confirm `read_billing` confirms `$0` credit spend, and run `npm run verify`.
- **Success signal:** Complete `.local/marketing/videos/` folder ready to upload immediately, `npm run verify` exits `0`, and independent checker approves all deliverables.

### Parallelism Notes

Phases are sequential because Phase 1 builds the shared capture/QA harness consumed by Phase 2, Phase 2 proves the Playwright → ChatCut Desktop pipeline and audio design on the flagship `9:16` cut before scaling to `16:9` and `4:5` in Phase 3, and Phase 4 packages exact final file names, durations, and sizes after all exports finish. Within Phase 3, `16:9` and `4:5` scene renders can execute concurrently.

---

## Decisions Log

| Decision | Choice | Alternatives | Rationale |
|----------|--------|--------------|-----------|
| Video authoring pipeline | Hybrid Playwright (`dist/` + HTML/CSS Hallmark kinetic scenes) → ChatCut Desktop standard timeline & H.264 export (with `ffmpeg-1011` fallback) | ChatCut Pro Motion Graphics; Seedance AI video; pure manual screen recording | ChatCut Free tier lacks Pro MG export and has only 3 AI credits; Playwright + bundled fonts guarantees exact Hallmark `Dose` fidelity, real UI accuracy, and `$0` repeatability while leveraging ChatCut's timeline & H.264 encoder. |
| Platform aspect ratios | 3 native masters (`9:16`, `16:9`, `4:5`) | Single `16:9` letterboxed everywhere; single `9:16` everywhere | Eliminates black bars on TikTok/Reels and avoids awkward cropping on X/LinkedIn timelines, maximizing retention and shareability. |
| Audio strategy | Muted-first bold captions + subtle synthesized UI SFX & minimal ambient pulse | Robotic macOS `say` TTS; paid AI voiceover; pure silence | Works seamlessly muted (majority of feed views), sounds clean with sound on, costs `$0`, and lets owner optionally pair trending TikTok/Reels audio without voice clash. |
| Storage & repo privacy | Save all scripts and rendered videos in gitignored `.local/marketing/` | Commit `.mp4` files to `docs/` | Prevents bloating public git history and keeps internal marketing campaign assets private per owner preference. |
| CTA structure | `github.com/hanssagita/heic-to-jpg` + platform-native link placement (`Link in bio` / `Link in reply` / `Link in comments`) | Hardcoding URL in main X post text | Prevents algorithmic link throttling on X and LinkedIn while keeping the repo URL memorable in-video. |

---

## Research Summary

**Market Context**
- **Instagram Reels / TikTok / YT Shorts:** `1080×1920` (`9:16`), H.264 `.mp4`, AAC audio, 30fps, optimal `20–35s`; safe zones require clearing top `~220px`, bottom `~450–470px`, and right `~180px` (TikTok engagement bar).
- **X (Twitter):** `1920×1080` (`16:9`) or `1080×1920` (`9:16`) H.264 `.mp4`; native video performs best when external GitHub URL is placed in the first thread reply.
- **LinkedIn:** `1080×1350` (`4:5`) or `1920×1080` (`16:9`) H.264 `.mp4`, `15–30s` optimal engagement window, central 80% safe zone, muted-first readability critical.
- **High-retention OSS/utility formula:** `0–3s` visceral pain hook → `3–7s` old-way contrast → `7–22s` fast zoomed UI walkthrough with 2–3s visual rhythm → `22–27s` offline/size/MIT proof → `27–30s` frictionless CTA.

**Technical Context**
- Built frontend (`dist/index.html` + bundled `Schibsted Grotesk Variable` & `Instrument Sans Variable` fonts), `src/tokens.css`, `src-tauri/icons/icon.png` (`512×512`), and `docs/screenshots/` are ready on disk.
- `src/lib/tauri.ts` isolates all Tauri IPC (`scan_inputs`, `start_conversion` Channel, `plugin-dialog`, `plugin-opener`), making deterministic Playwright UI recording clean with zero production code changes.
- Local machine has Python Playwright (`chromium-1243`, bundled `ffmpeg-1011`), OpenCV `5.0.0`, Pillow, macOS `avconvert`, and connected ChatCut Desktop MCP (Free tier, `3` credits; `export` supports `h264`/`sdr_h264`/`30fps`, `edit_captions` supports timed text tracks with `sourceTrackId: null`, and `push_asset` supports `skipTranscription: true`).

---

*Generated: 2026-12-29T19:43:00+07:00*
*Status: COMPLETE — all 4 phases verified & Loop Checker APPROVED (2026-12-29)*
