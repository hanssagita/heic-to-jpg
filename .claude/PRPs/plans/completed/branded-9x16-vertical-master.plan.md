# Plan: Branded Kinetic Scenes, Audio & `9:16` Vertical Master

## Summary
Create a reusable Hallmark `Dose` HTML/CSS motion-stage renderer (`render_scenes.py`) that outputs crisp 30fps H.264 `.mp4` kinetic scenes and high-contrast cover PNGs using the app's bundled Fontsource `.woff2` fonts and real `src-tauri/icons/icon.png`. Generate a synced 48kHz stereo soundtrack (`audio_gen.py`), assemble a multi-track `9x16-reels-tiktok` timeline in a new local ChatCut Desktop project (`HEIC to JPG v0.2.0 Campaign`, `skipTranscription: true`, `$0` credits), inspect safe zones via `preview_timeline` (`measure.platform: "instagram-reels"` and `"tiktok"`), and export `.local/marketing/videos/promo-howto-9x16.mp4` (`1080×1920`, `~28s`, H.264/AAC) + `cover-9x16.png`.

## User Story
As a creator launching `HEIC to JPG v0.2.0` on Instagram Reels, TikTok, and YouTube Shorts, I want a sharp, muted-first, safe-zone-verified `9:16` vertical video showing the pain hook, dual-OS parity, live 3-step drag/slider/convert demo, and offline MIT proof so viewers stop scrolling and download from GitHub.

## Metadata
- **Complexity**: Medium
- **Source PRD**: `.claude/PRPs/prds/marketing-video-campaign.prd.md`
- **PRD Phase**: Phase 2 — Branded Kinetic Scenes, Audio & `9:16` Vertical Master
- **Target Outputs**: `.local/marketing/videos/promo-howto-9x16.mp4` + `.local/marketing/videos/cover-9x16.png`

---

## Storyboard (Exact 28.0s = 840 frames @ 30fps, strictly inside 9:16 safe zones!)

Safe-zone box on `1080×1920`: **top `>= 230px`**, **bottom `>= 480px`**, **left `>= 60px`**, **right `>= 190px`** (all critical text & buttons inside `x: 60..890`, `y: 230..1440`!).

| Scene | Range | Dur | Content | Motion |
|---|---|---|---|---|
| **S1 — Pain Hook** | `0.0–3.2s` | `3.2s` (`96f`) | Pattern interrupt: `IMG_4821.HEIC` error chip + crossed-out `"Go Pro $9.99/mo"` & `"Upload to random site?"` cards + bold headline **"Stop paying to convert iPhone photos."** | Snappy slide-up + strike-through wipe |
| **S2 — Reveal** | `3.2–6.8s` | `3.6s` (`108f`) | Real `HEIC to JPG` icon + **"Free. 100% offline."** + two clean parity pills: **Windows 10/11 · 4.6 MB** and **macOS M1–M6 · 4.1 MB** + subline *Zero uploads · Zero ads · Open source* | Staggered spring-eased scale/opacity entrance |
| **S3 — Real UI Step 1–3** | `6.8–20.8s` | `14.0s` (`420f`) | **Top caption pill** inside safe zone (`y: 245px`) changes per beat while real `ui-compact-walkthrough.mp4` (`960×1080` scaled to crisp `820×922` rounded window with lift shadow) plays inside ChatCut timeline! Beat labels: `Step 1: Add photos or a folder` → `Step 2: Pick quality, click Convert` → `Step 3: Clean JPGs, originals safe` | Real live app UI video composited on ChatCut V2 over branded `Dose` warm-paper background (V1)! |
| **S4 — Trust & Proof** | `20.8–24.6s` | `3.8s` (`114f`) | Warm-paper proof card: 4 crisp rows — `Works offline (zero network permissions)`, `Keeps Date Taken, upright & Display P3`, `MIT + dynamic LGPL-3.0 libheif`, `SHA256SUMS.txt on every release` (plus cropped real `About` badge) | Staggered checkmark reveal |
| **S5 — CTA Outro** | `24.6–28.0s` | `3.4s` (`102f`) | Real `HEIC to JPG` icon + **"Free forever on GitHub."** + clean pill `github.com/hanssagita/heic-to-jpg` + **"Link in bio"** + honest footer `Windows 10/11 (x64) · Apple Silicon M1–M6` | Clean fade/lift hold |

*(Notice: putting the real `ui-compact-walkthrough.mp4` directly as a video track clip on top of the branded stage background in ChatCut Desktop keeps our edit genuinely multi-track, editable, razor-sharp, and `$0`! Even better: we render the kinetic scene cards S1, S2, S4, S5 AND a clean static/subtle animated background plate S3-bg as H.264 `.mp4`s, plus 3 crisp step-header overlays OR ChatCut timed captions inside `y: 240..360`!)*

---

## Files to Create (ALL gitignored under `.local/`)

| File | Action | Purpose |
|---|---|---|
| `.local/marketing/video-studio/render_scenes.py` | CREATE | Reusable HTML/CSS Hallmark `Dose` kinetic scene & cover renderer supporting `9x16`, `16x9`, `4x5` |
| `.local/marketing/video-studio/scenes/9x16/*.mp4` | GENERATE | S1, S2, S3-bg, S4, S5 crisp 30fps `avc1` clips (`1080×1920`) |
| `.local/marketing/video-studio/scenes/9x16/audio-9x16.wav` | GENERATE | Synced 28.0s 48kHz stereo soundtrack + UI SFX |
| `.local/marketing/videos/cover-9x16.png` | GENERATE | `1080×1920` high-contrast Reels/TikTok cover thumbnail |
| `.local/marketing/videos/promo-howto-9x16.mp4` | EXPORT | Final ChatCut Desktop H.264/AAC export |

## Step-by-Step Tasks

### Task 1: Build `render_scenes.py`
- Load exact `@font-face` rules from `dist/assets/*.woff2` (`Schibsted Grotesk Variable` & `Instrument Sans Variable`) and embed real `src-tauri/icons/icon.png` as base64 data URI.
- Implement crisp CSS Hallmark `Dose` palette (`--paper`, `--paper-2`, `--paper-3`, `--ink`, `--ink-2`, `--muted`, `--rule`, `--accent`, `--accent-deep`, `--accent-soft`, `--error`, `--success`).
- Animate deterministically frame-by-frame by injecting `window.__SET_TIME__(t)` (setting CSS progress/custom properties cleanly — zero dropped frames, exact 30.00fps!).
- Enforce exact `9x16` safe-zone bounds (`padding: 235px 190px 490px 60px`) for all text and cards.
- Render `--format 9x16` scenes + `cover-9x16.png`.

### Task 2: Generate Synced Audio (`audio-9x16.wav`)
- Align click/pop/tick/chime SFX exactly to: S1→S2 whoosh (`3.2s`), S2→S3 whoosh (`6.8s`), `Add folder` click, slider ticks, `Convert` click, 6 row pops, `batch_saved` chime, S4→S5 chime.

### Task 3: Assemble & Export in ChatCut Desktop
- `create_project` named `HEIC to JPG v0.2.0 Campaign`, `1080×1920`, `30fps`.
- `manage_timelines` update default timeline name to `9x16-reels-tiktok`.
- `push_asset` all S1/S2/S3-bg/S4/S5 clips, `ui-compact-walkthrough.mp4`, and `audio-9x16.wav` (`skipTranscription: true`).
- Place clips on V1 (scenes + S3 background), V2 (`ui-compact-walkthrough.mp4` centered cleanly inside safe zone during S3: `left: 70, top: 390, width: 810, height: 911` — right edge `880 <= 890`, bottom `1301 <= 1440`, top `390 >= 230`!!), timed safe-zone caption track (`edit_captions` `sourceTrackId: null`) for Steps 1/2/3 + Offline proof, and A1 (`audio-9x16.wav`).
- Run `preview_timeline` (`views: ["viewer", "sound"]`, `measure: { platform: "tiktok" }`) and inspect contact sheet.
- Export to `.local/marketing/videos/promo-howto-9x16.mp4` (`codec: "h264"`, `videoProfile: "sdr_h264"`, `fps: 30`, `resolution: "native"`).

### Task 4: Verify & Check
- Run `verify_videos.py --safe-zone 9x16` on `promo-howto-9x16.mp4`.
- Visually inspect contact sheet + `cover-9x16.png` via `read_file`.
- Check `read_billing` confirms `0` credits spent.

## Acceptance Criteria
- [ ] `promo-howto-9x16.mp4` is `1080×1920`, `30fps`, H.264/AAC, `26–30s`, zero black frames.
- [ ] `cover-9x16.png` is `1080×1920` crisp Hallmark `Dose` poster.
- [ ] All critical text & UI sit cleanly inside IG Reels & TikTok safe zones (`x: 60..890, y: 230..1440`).
- [ ] ChatCut `read_billing` shows `0` credits spent.
