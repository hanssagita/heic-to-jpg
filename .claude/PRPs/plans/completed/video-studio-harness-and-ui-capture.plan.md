# Plan: Video Studio Harness & Real UI Capture

## Summary
Build a deterministic, `$0`-cost local capture harness inside gitignored `.local/marketing/video-studio/` that serves the compiled `dist/` frontend over `127.0.0.1`, injects an exact `window.__TAURI_INTERNALS__` mock matching `src/lib/tauri.ts`, drives the real `HEIC to JPG v0.2.0` UI with a smooth SVG cursor (Discover → Rehearse → Record), and captures crisp 30fps H.264 `.mp4` UI clips using Playwright + OpenCV `avc1` (macOS VideoToolbox) along with an automated QA & contact-sheet verification script.

## User Story
As the project owner promoting `HEIC to JPG v0.2.0`, I want a repeatable, zero-cost capture harness that records the real app UI deterministically so that every social video shows authentic, sharp product interactions without touching production code.

## Problem → Solution
No local video capture pipeline exists and `ffmpeg-mac` in Playwright only supports VP8/PNG → Build a self-contained Python Playwright + `cv2.VideoWriter('avc1')` studio in `.local/marketing/video-studio/` that records exact 30.00fps H.264 `.mp4` clips directly from `dist/` and verifies frame/codec/audio quality automatically.

## Metadata
- **Complexity**: Medium
- **Source PRD**: `.claude/PRPs/prds/marketing-video-campaign.prd.md`
- **PRD Phase**: Phase 1 — Video Studio Harness & Real UI Capture
- **Estimated Files**: 4 (all inside gitignored `.local/marketing/video-studio/`)

---

## UX Design
N/A — internal marketing capture harness (renders real unchanged `HEIC to JPG` Dose UI).

---

## Mandatory Reading

| Priority | File | Lines | Why |
|---|---|---|---|
| P0 | `src/lib/tauri.ts` | 1-125 | Exact IPC command names, Channel event schema, dialog/opener mocks |
| P0 | `src/App.tsx` | 1-100 | Top-level DOM landmarks and About button |
| P0 | `src/components/DropZone.tsx` | 1-81 | Exact button labels (`Add photos`, `Add folder`) |
| P0 | `src/components/SettingsBar.tsx` | 1-103 | Slider `#jpg-quality` (60–100) and `Save to` toggle buttons |
| P0 | `src/components/QueueList.tsx` | 1-104 | Queue item rendering, status labels, reveal/remove buttons |
| P0 | `src/components/ActionBar.tsx` | 1-125 | `Convert`, `Show in folder`, `Clear`, progress bar, status line |
| P0 | `src/components/AboutDialog.tsx` | 1-110 | `Version 0.2.0`, offline statement, dual `.dll`/`.dylib` LGPL notice |

## Patterns to Mirror

### TAURI_IPC_CONTRACT
// SOURCE: `src/lib/tauri.ts:74-125`
- `invoke('scan_inputs', { paths })` → `{ items: [{ sourcePath, fileName, sizeBytes, relativeDir }], skippedCount }`
- `invoke('start_conversion', { request, onEvent: Channel })` → emits `{ type: 'started' | 'itemStarted' | 'itemCompleted' | 'itemFailed' | 'itemCancelled' | 'finished', ... }`
- `invoke('plugin:dialog|open', options)` → array of paths for `Add photos` / `Add folder`
- `invoke('plugin:opener|reveal_item_in_dir', { path })` → resolves `null`
- `getCurrentWebview().onDragDropEvent(...)` → guarded by `isTauri()`; safe when `__TAURI_INTERNALS__` defines `transformCallback` and `metadata`

### HALLMARK_UI_TOKENS
// SOURCE: `src/tokens.css:1-46`
- Warm paper `--color-paper: oklch(97.6% 0.011 88)`, card `--color-paper-2: oklch(96.5% 0.02 160)`, accent `--color-accent: oklch(50% 0.13 160)`, bundled `Schibsted Grotesk Variable` & `Instrument Sans Variable`.

---

## Files to Change (ALL gitignored under `.local/`)

| File | Action | Justification |
|---|---|---|
| `.local/marketing/video-studio/tauri_mock.js` | CREATE | Exact `window.__TAURI_INTERNALS__` + `Channel` mock matching `src/lib/tauri.ts` |
| `.local/marketing/video-studio/capture_ui.py` | CREATE | Local `dist/` HTTP server, Discover/Rehearse/Record Playwright driver, smooth SVG cursor, frame-exact 30fps `avc1` `.mp4` writer |
| `.local/marketing/video-studio/verify_videos.py` | CREATE | Automated OpenCV video QA (codec/size/FPS/duration/black-frame check) + labeled contact-sheet generator (with optional safe-zone overlays) |
| `.local/marketing/video-studio/audio_gen.py` | CREATE | Procedural 48kHz stereo `.wav` generator (subtle UI click, slider tick, completion chime, minimal warm ambient pulse) |

## NOT Building
- Editing `src/`, `src-tauri/`, `package.json`, or any tracked repo file.
- Installing `ffmpeg` or any npm/pip packages.

---

## Step-by-Step Tasks

### Task 1: Create `tauri_mock.js`
- **ACTION**: Write `.local/marketing/video-studio/tauri_mock.js`
- **IMPLEMENT**: Mock `window.__TAURI_INTERNALS__` (`invoke`, `transformCallback`, `unregisterCallback`, `convertFileSrc`, `metadata.currentWindow`/`currentWebview`), `window.__TAURI_EVENT_PLUGIN_INTERNALS__` (`unregisterListener`), 6 realistic iPhone `.HEIC` items across nested folders (`Vacation 2026`, `Family Dinner`, `Portraits`), `skippedCount: 4` (`.MOV` Live Photos & `.AAE`), staggered conversion timeline hookable by `window.__DEMO_CONTROL__` (deterministic frame-by-frame progress ticks when triggered so every animation renders cleanly at 30fps).
- **GOTCHA**: `@tauri-apps/api/core` `Channel` passes an object `{ __TAURI_CHANNEL_MARKER__: ... }` or serialized `__CHANNEL__:<id>` string calling `window.__TAURI_INTERNALS__.transformCallback` handlers — inspect `dist/assets/index-*.js` or support both `onEvent.onmessage(ev)` and callback-registry dispatch cleanly.
- **VALIDATE**: Node/Playwright rehearsal asserts zero console errors and all UI transitions succeed.

### Task 2: Create `capture_ui.py`
- **ACTION**: Write `.local/marketing/video-studio/capture_ui.py`
- **IMPLEMENT**:
  - Serves `dist/` on `127.0.0.1` ephemeral port (no external requests).
  - Supports `--mode discover`, `--mode rehearse`, and `--mode record`.
  - Records **exact 30.00fps** PNG/JPEG viewport frames piped into `cv2.VideoWriter(..., avc1, 30.0, (w, h))` (much sharper than VP8 WebM!).
  - Smooth cubic-eased SVG cursor movement + subtle click ripple ring (`oklch(50% 0.13 160)`).
  - Captures two reusable real-UI master walkthroughs at `device_scale_factor=2` (supersampled crisp text!):
    1. `ui-desktop-walkthrough.mp4` (`1600×1000` at 2x? Keep final video dimensions crisp e.g. `1280×800` logical → `1280×800` or `1600×900` logical) — actually let's capture at exact `960×640` with `device_scale_factor=2` → `1920×1280` cropped/framed cleanly, or exact `800×600` (`device_scale_factor=2` = `1600×1200`) and `640×720` (`device_scale_factor=1.5` = `960×1080`) so UI text is large and legible inside `9:16`, `16:9`, and `4:5` stages!
  - Full interactive flow recorded (~18s of pure UI action so Phases 2–3 can slice tight beats with zero dead air):
    - Idle home (`Drop iPhone or iPad photos here`)
    - Cursor clicks `Add folder` → scanning flash → 6 photos queued + `Skipped 4 non-HEIC files` notice
    - Cursor drags Quality slider `85% → 92%`
    - Cursor clicks `Convert` → smooth progress bar + row-by-row `Converting` → `Saved` checkmarks
    - `6 photos saved as JPG` + hover `Show in folder`
    - Cursor clicks `About` → real `Version 0.2.0` + offline + dual `.dll`/`.dylib` LGPL modal → pause → close
- **VALIDATE**: `python3 .local/marketing/video-studio/capture_ui.py --mode rehearse` exits `0`, then `--mode record` creates valid `avc1` `.mp4` clips + exact event timestamp JSON (`ui-events.json`).

### Task 3: Create `verify_videos.py`
- **ACTION**: Write `.local/marketing/video-studio/verify_videos.py`
- **IMPLEMENT**: Inspects `.mp4` files with OpenCV (`width`, `height`, `fps`, `frame_count`, `duration_s`, `file_mb`, black/blank frame luminance check) and writes a labeled contact-sheet PNG (with optional TikTok/IG Reels safe-zone red dashed overlay when `--safe-zone 9x16` is passed).
- **VALIDATE**: Run against recorded UI clips and inspect contact sheet PNG with `read_file`.

### Task 4: Create `audio_gen.py`
- **ACTION**: Write `.local/marketing/video-studio/audio_gen.py`
- **IMPLEMENT**: Pure stdlib Python (`wave`, `struct`, `math`) generating clean `48kHz` 16-bit stereo `.wav` soundtrack matching exact event timestamps from `ui-events.json`: subtle warm minimal ambient pad (low-volume, fade-in/out, clean harmonic chord progression in Cmaj9/Fmaj7), soft tactile UI clicks on button presses, subtle tick on slider step, and gentle airy completion chord when `6 photos saved as JPG` hits. Peak-normalized to `-3 dBFS`, RMS tasteful (~`-18 dBFS`) so it sounds refined and never clips or fights voice/music.
- **VALIDATE**: Generates `.wav` files, verifies non-silent RMS & zero clipping.

---

## Acceptance Criteria
- [ ] Rehearsal passes with zero console/page errors and all DOM states verified.
- [ ] `ui-desktop-walkthrough.mp4` (`1600×1200` or `1920×1080`) & `ui-compact-walkthrough.mp4` (`960×1080` or `640×...`) exist in `.local/marketing/video-studio/raw/` at exact 30fps `avc1`.
- [ ] Contact sheets generated and visually inspected via `read_file`.
- [ ] `audio_gen.py` creates clean, normalized 48kHz stereo `.wav` tracks.
- [ ] `git status` shows zero changes to `src/`, `src-tauri/`, or `package.json`.
