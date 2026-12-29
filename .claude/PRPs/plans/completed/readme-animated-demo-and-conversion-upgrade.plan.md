# Plan: README Animated Demo GIFs & High-Conversion Upgrade

## Summary
Convert the finished `HEIC to JPG v0.2.0` marketing video (`launch-demo-16x9.mp4`) and real UI capture (`ui-desktop-walkthrough.mp4`) into two lightweight, razor-sharp, auto-playing animated GIFs committed under `docs/screenshots/`, and upgrade `README.md` with an animated hero demo, quick-jump navigation, a visual 3-step How-To guide, real-world use cases, collapsible screenshot gallery, and updated `v0.2.0` release facts to maximize visitor clarity, trust, and downloads.

## User Story
As a first-time visitor landing on `github.com/hanssagita/heic-to-jpg`, I want to immediately watch a fast, crisp auto-playing demo of `HEIC to JPG` working end-to-end and see clear 3-step instructions and download links, so that I trust the app in under 10 seconds and install it on Windows or Apple Silicon Mac.

## Problem → Solution
GitHub README strips `<video>` tags and refuses relative `.mp4` playback, leaving the current README relying solely on static screenshots (`v0-2-0-app-home.jpg`, `app-home.jpg`, `batch-queue.jpg`) that don't show drag-drop → slider → batch conversion speed in motion → Convert our verified `v0.2.0` video assets into frame-collapsed, palette-optimized animated GIFs (`<= 3.5 MB` hero promo + `<= 1.8 MB` 3-step UI loop) using Python OpenCV + Pillow `12.0.0`, embed them natively in `README.md`, and restructure the page for higher scannability and conversion without modifying production app code.

## Metadata
- **Complexity**: Medium
- **Source PRD**: N/A (follow-up to completed `.claude/PRPs/prds/marketing-video-campaign.prd.md`)
- **PRD Phase**: Standalone
- **Estimated Files**: 4 (1 local gitignored script + 2 committed GIF assets + `README.md` update)

---

## UX Design

### Before
```text
┌───────────────────────────────────────────────────────────┐
│  HEIC to JPG  +  Download Win / Mac buttons  +  Badges    │
│  [Static v0-2-0-app-home.jpg]  [Static app-home.jpg]      │
├───────────────────────────────────────────────────────────┤
│  Why People Switch (6-column table)                       │
│  What You Actually Get (static batch-queue.jpg, size jpg, │
│    static about-lgpl.jpg)                                 │
│  Install in 30 Seconds  →  FAQ  →  Dev Details  →  License│
└───────────────────────────────────────────────────────────┘
```

### After
```text
┌───────────────────────────────────────────────────────────┐
│  HEIC to JPG  +  Download Win (4.6 MB) / Mac (4.1 MB)     │
│  Badges  +  1-line Quick Jump Nav                         │
│  ┌─────────────────────────────────────────────────────┐  │
│  │  ▶ AUTO-PLAYING HERO GIF (docs/screenshots/         │  │
│  │    demo-promo.gif — Pain Hook → Win/Mac Sizes →     │  │
│  │    3-Step Live App → Offline/LGPL Proof → CTA)      │  │
│  └─────────────────────────────────────────────────────┘  │
├───────────────────────────────────────────────────────────┤
│  Real-World Use Cases (4 crisp bullets)                   │
│  How to Use in 3 Steps + AUTO-PLAYING UI WALKTHROUGH GIF  │
│    (docs/screenshots/howto-walkthrough.gif)               │
│  Why People Switch (6-column table)                       │
│  What You Actually Get (exact v0.2.0 sizes + offline      │
│    About modal + collapsible static screenshot gallery)   │
│  Install in 30 Seconds (Win x64 + Mac Apple Silicon)      │
│  FAQ  →  For Developers (<details>)  →  License + ⭐ CTA  │
└───────────────────────────────────────────────────────────┘
```

### Interaction Changes
| Touchpoint | Before | After | Notes |
|---|---|---|---|
| Above-the-fold hero visual | Two static home screenshots side-by-side | Single `860px` crisp auto-playing `demo-promo.gif` (`16:9`) | Instant motion hook; works zero-click on GitHub desktop & mobile |
| Section navigation | Scroll linearly through 243 lines | 1-line anchor nav (`Demo · How to Use · Compare · Install · Offline · FAQ`) | Lets impatient visitors jump straight to Install or Demo |
| How-to onboarding | Prose paragraph + static `batch-queue.jpg` | Numbered 3-step guide + auto-playing `howto-walkthrough.gif` | Visually proves folder intake, `.MOV` skipping, quality slider, batch progress, `Show in folder` |
| Static screenshots (`v0-2-0-app-home.jpg`, `app-home.jpg`, `batch-queue.jpg`) | Inline cluttering vertical height | Preserved inside collapsible `<details>` gallery | Zero broken/orphaned assets; cleaner main scroll |
| Optional HD MP4 audio demo | Not documented | Optional comment/placeholder guide for owner if they later upload `launch-demo-16x9.mp4` to GitHub issue attachments | Keeps README 100% self-contained today without external dependencies |

---

## Mandatory Reading

| Priority | File | Lines | Why |
|---|---|---|---|
| P0 | `README.md` | 1-243 | Current structure, badges, links, truthfulness claims, formatting style |
| P0 | `scripts/verify.mjs` | 14-88 | Confirms `.md` files and binary `.gif` files are exempt from `diff-budget` (`0/200`) |
| P0 | `.local/marketing/video-studio/verify_videos.py` | 1-115 | Existing OpenCV + PIL inspection & contact-sheet pattern |
| P1 | `.local/marketing/videos/posting-kit.md` | 1-165 | Exact verified `v0.2.0` Release sizes (`4.59 MB` Win, `4.15 MB` Mac) and truthfulness guardrails |
| P2 | `.gitignore` | 1-30 | Confirms `.local/` stays untracked while `docs/screenshots/*.gif` is tracked |

## External Documentation

| Topic | Source | Key Takeaway |
|---|---|---|
| GitHub README `<video>` / `.mp4` support | GitHub Markdown sanitizer (2025–2026) | Relative `.mp4` paths and `<video>` tags are stripped/non-playable in `README.md`; inline auto-play requires `.gif` or `.webp` committed in repo. |
| GitHub Camo proxy & size limits | GitHub Docs / Camo proxy behavior | Hard upload cap `10 MB`; keep committed README animations **under `3.5–5 MB`** for fast loading on desktop & mobile. Animated `.gif` has 100% zero-fallback compatibility across all browsers/proxies (no frozen first-frame Camo bug). |
| Pillow `12.0.0` local capabilities | Local verification (`PIL 12.0.0`) | Supports `save_all=True`, `format="GIF"`, `optimize=True`, `disposal=2`, `Quantize.MEDIANCUT` / `FASTOCTREE` with `dither=Image.Dither.NONE` (clean flat UI edges without noisy grain!) and per-frame `duration` lists (enables static-hold frame collapsing!). |

---

## Patterns to Mirror

### README_IMAGE_HTML
// SOURCE: `README.md:31-37`, `README.md:64-66`, `README.md:86-88`
```html
<p align="center">
  <img src="docs/screenshots/demo-promo.gif" alt="HEIC to JPG v0.2.0 animated demo showing Windows and macOS ARM64 support, drag-and-drop batch conversion, and offline proof" width="860" />
</p>
<p align="center"><sub><strong>30-second overview:</strong> Drop single photos or nested folders &nbsp;·&nbsp; 4.6 MB Windows &amp; 4.1 MB macOS Apple Silicon &nbsp;·&nbsp; 100% offline</sub></p>
```

### PYTHON_MEDIA_SCRIPT_CONVENTION
// SOURCE: `.local/marketing/video-studio/verify_videos.py:1-40`
```python
#!/usr/bin/env python3
"""Docstring explaining purpose."""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
```

### TRUTHFULNESS_GUARDRAILS
// SOURCE: `README.md:77`, `README.md:94-126`, `README.md:226-237`
- Windows 10/11 (x64): `4.6 MB` (`4.59 MB` on live `v0.2.0` Release) NSIS installer.
- macOS Apple Silicon (M1–M6, macOS 12+): `4.1 MB` (`4.15 MB` on live `v0.2.0` Release) `.dmg`; explicitly state **Intel Macs (`x86_64`) are not built**.
- Unsigned (Windows) / ad-hoc signed (macOS) with `SHA256SUMS.txt` on every release — never claim Apple notarization or EV code signing.
- MIT application source + dynamically linked LGPL-3.0-or-later `libheif` + `libde265` (**zero GPL `x265`**).
- Zero fabricated speed benchmarks (never claim "10x faster" or "fastest in the world").
- Zero external third-party image hosts for our own screenshots/GIFs (all visuals local relative paths under `docs/screenshots/`; only existing `img.shields.io` badges remain).

---

## Files to Change

| File | Action | Justification |
|---|---|---|
| `.local/marketing/video-studio/export_readme_gifs.py` | CREATE (gitignored) | Converts `launch-demo-16x9.mp4` & `ui-desktop-walkthrough.mp4` into optimized, frame-collapsed animated GIFs with automated size/frame/contact-sheet QA |
| `docs/screenshots/demo-promo.gif` | CREATE (tracked) | Crisp `16:9` auto-playing hero promo GIF (`~880–960px` wide, `<= 3.5 MB`) for top of `README.md` |
| `docs/screenshots/howto-walkthrough.gif` | CREATE (tracked) | Crisp real-UI 3-step loop GIF (`~780–840px` wide, `<= 1.8 MB`) for "How to Use in 3 Steps" section |
| `README.md` | UPDATE (tracked) | Embed both GIFs, add quick-jump nav, 3-step How-To section, real-world use cases, collapsible static gallery, and align `v0.2.0` size text |

## NOT Building
- Editing `src/`, `src-tauri/`, `package.json`, `.github/workflows/`, or any test/gate file.
- Committing raw `.mp4` files or anything under `.local/` to git.
- Installing `ffmpeg`, `gifsicle`, `imagemagick`, or any npm/pip packages.
- Deleting existing `docs/screenshots/*.jpg` files (keep all existing screenshots intact and referenced in the gallery so no external links break).
- Automatically committing or pushing to `main` (per `AGENTS.md`, ask human before commit/push).

---

## Step-by-Step Tasks

### Task 1: Create `.local/marketing/video-studio/export_readme_gifs.py`
- **ACTION**: Create deterministic MP4 → optimized animated GIF converter using OpenCV (`cv2`) + Pillow (`PIL 12.0.0`).
- **IMPLEMENT**:
  - Read frames from source `.mp4` at configurable `start_s`, `end_s`, `target_fps`, and `target_width` (Lanczos resize).
  - **Smart static-frame collapsing:** Compare each sampled RGB frame against the previous retained frame (`mean_abs_diff < threshold` AND `max_pixel_diff < max_thresh`); if visually identical, fold its frame time into the previous frame's `duration` (ms) instead of storing redundant duplicate frames! This dramatically cuts file size on Hallmark `Dose` UI holds while keeping exact real-time pacing!
  - **Shared global 256-color palette (or fast-octree per-frame with `dither=Image.Dither.NONE`):** Build an optimal 256-color adaptive palette from a representative montage of keyframes across the clip (`Image.Palette.ADAPTIVE` / `Quantize.FASTOCTREE`), quantize every frame to that shared palette with `dither=Image.Dither.NONE` (zero speckling on warm-paper `#f7f5ee` backgrounds and crisp `Schibsted Grotesk` text!), and save with `save_all=True, append_images=..., duration=durations_ms, loop=0, optimize=True`.
  - **Automatic size guardrail:** Enforce target max size (`<= 3.5 MB` for `demo-promo.gif`, `<= 1.8 MB` for `howto-walkthrough.gif`); print exact width, height, retained frame count, total duration (s), file size (MB), and generate a 6-frame verification contact sheet PNG in `.local/marketing/video-studio/sheets/`.
- **MIRROR**: `.local/marketing/video-studio/verify_videos.py:1-60`
- **IMPORTS**: `argparse`, `json`, `pathlib.Path`, `cv2`, `numpy`, `PIL.Image`, `PIL.ImageDraw`
- **GOTCHA**:
  1. GIF frame delays are stored in centiseconds (10ms units) and browsers clamp delays `< 20ms` to `100ms` — always round every frame duration to multiples of `10ms` with minimum `60ms` (`<= 16fps` effective; `100ms` = `10fps` is ideal!).
  2. Using `disposal=2` with `optimize=True` can cause flicker if PIL delta-encodes transparent pixels; omit `disposal=2` (let Pillow's `optimize=True` write delta rectangles cleanly over the previous frame!).
  3. On `howto-walkthrough.gif`, slice `ui-desktop-walkthrough.mp4` from `t=0.2s` to `t=12.0s` (stops cleanly on `6 photos saved as JPG` + `Show in folder` hold before the About modal opens, since the About modal is already featured in the Offline section below!). Hold the final saved frame for `2.2s` so viewers read the finished state comfortably before looping!
  4. On `demo-promo.gif`, use the full `launch-demo-16x9.mp4` (`0.0s` to `30.0s`), with a `2.5s` hold on the final `Free forever on GitHub` CTA frame.
- **VALIDATE**: Run `python3 .local/marketing/video-studio/export_readme_gifs.py` and verify exit `0`, both GIFs under size budgets, valid animation metadata (`is_animated=True`, `n_frames > 10`), and zero visual artifacts in generated contact sheets.

### Task 2: Inspect Rendered GIF Quality & Tune If Needed
- **ACTION**: Open the generated GIF contact sheets (`.local/marketing/video-studio/sheets/demo-promo-gif-sheet.png` and `howto-walkthrough-gif-sheet.png`) via `read_file` and verify animation timing/playback.
- **IMPLEMENT**:
  - Verify text legibility (`Schibsted Grotesk` headlines, `IMG_4821.HEIC`, `4.6 MB` / `4.1 MB`, `6 photos saved as JPG`, `github.com/hanssagita/heic-to-jpg`), color fidelity (no green/pink color shifts or banding on warm paper), and loop duration.
  - If either GIF exceeds its size budget or shows visible palette banding, tune `width` (`880px` → `800px`), `fps` (`10` → `8`), or `palette_sample_count` and re-run Task 1 until crisp and lean.
- **VALIDATE**: Contact sheets visually inspected; both GIFs verified `< 3.5 MB` and `< 1.8 MB` respectively and re-decoded cleanly via Pillow (`Image.open(...).n_frames`).

### Task 3: Upgrade `README.md` for Engagement, Clarity & Mass Adoption
- **ACTION**: Edit `README.md` cleanly while preserving every verified badge, technical claim, install command, and relative link.
- **IMPLEMENT**:
  1. **Hero Block (above the fold):**
     - Keep `# HEIC to JPG`, punchy subhead, dual Windows (`4.6 MB`) + macOS ARM64 (`4.1 MB`) Download CTA badges, and status badges.
     - Add 1-line Quick-Jump navigation bar:
       `[See It in Action](#how-to-use-in-3-steps) · [Why Switch](#why-people-switch) · [Features](#what-you-actually-get) · [Install](#install-in-30-seconds) · [Offline Proof](#verifiably-offline--zero-uploads-zero-tracking) · [FAQ](#faq)`
     - Embed **`docs/screenshots/demo-promo.gif`** (`width="860"`) as the centerpiece auto-playing hero visual with crisp subtitle caption.
  2. **New "Built for Everyday iPhone → PC/Mac Moments" Quick Value Strip:**
     - 4 scannable bullets covering the top mass-adoption triggers (job/school/gov portal `.heic` rejections, large vacation backup folders, sharing Display P3 shots from Mac to Windows/Android without Preview hangs, converting private family/ID photos with Wi-Fi off).
  3. **New "How to Use in 3 Steps" Section (`#how-to-use-in-3-steps`):**
     - Embed **`docs/screenshots/howto-walkthrough.gif`** (`width="740"`) showing the real compiled `v0.2.0` UI flow (Add folder → `.MOV`/`.AAE` skipped → Quality `92%` → Convert → `6 photos saved as JPG` + `Show in folder`).
     - Concise 3-step numbered list right alongside/below it so non-technical users understand the app in 5 seconds.
  4. **Keep "Why People Switch" 6-column comparison table** intact.
  5. **Polish "What You Actually Get":**
     - Align installer size copy to exact live `v0.2.0` Release facts (`4.59 MB` Windows `.exe` / `4.15 MB` macOS `.dmg`, keeping `installer-size-4-6mb.jpg` honestly captioned as `v0.1.0` Explorer reference or inside the collapsible gallery).
     - Keep `v0-2-0-about-lgpl.jpg` inline under the Offline Proof section (`#verifiably-offline--zero-uploads-zero-tracking`).
     - Group static screenshots (`v0-2-0-app-home.jpg`, `app-home.jpg`, `batch-queue.jpg`, `installer-size-4-6mb.jpg`) cleanly inside a `<details><summary><strong>View full static screenshots (Windows &amp; cross-platform UI)</strong></summary>...</details>` block so zero assets are orphaned and page scroll stays tight and modern.
  6. **Keep "Install in 30 Seconds", "FAQ", "For Developers & Contributors" (`<details>`), and "Contributing & License"** intact and verified.
- **MIRROR**: `README.md:1-243` (existing centered HTML image blocks, shields.io badge style, sentence-case honest voice).
- **GOTCHA**:
  - Prettier (`prettier --check .` in `npm run verify`) formats `README.md`! Run `npx prettier --write README.md` after editing so `format` lane passes `0` warnings.
  - Verify EVERY relative link and image path in `README.md` resolves to a real tracked file on disk and every `#anchor` matches its exact GitHub Markdown heading slug!
- **VALIDATE**: Run Prettier check + Python relative-link & anchor-slug validator script against `README.md`.

### Task 4: Run Full Verification Gate & Independent Loop Checker
- **ACTION**: Validate zero regressions across frontend, backend, Hallmark design lint, formatting, diff budget, and untracked `.local/` isolation.
- **IMPLEMENT**:
  - Run `RUSTFLAGS="-C link-arg=-Wl,-rpath,$PWD/src-tauri/macos-deps/lib" npm run verify`.
  - Check `git status` confirms `.local/` is completely ignored and only `README.md`, `docs/screenshots/demo-promo.gif`, `docs/screenshots/howto-walkthrough.gif` (plus `.claude/PRPs/` docs) appear.
  - Spawn independent Loop Checker subagent to verify GIF specs/visuals, README links/anchors, truthfulness guardrails, and `npm run verify` green gate.
- **VALIDATE**: `npm run verify` exits `0` (`diff-budget: 0/200`) and Loop Checker returns **APPROVED**.

---

## Testing Strategy

### Automated Checks

| Check | Input | Expected Output | Edge Case? |
|---|---|---|---|
| GIF decoding & animation check | `docs/screenshots/demo-promo.gif`, `howto-walkthrough.gif` | `is_animated=True`, `n_frames >= 15`, `loop == 0`, valid RGB decode on first/mid/last frame | Yes — verifies no single-frame freeze or corrupt palette |
| File size budget | Both GIFs | `demo-promo.gif <= 3.5 MB`, `howto-walkthrough.gif <= 1.8 MB` (well below GitHub's `10 MB` limit) | Yes — prevents slow README load / Camo timeout |
| Markdown link & anchor audit | `README.md` | `0` broken local file links, `0` broken `#anchor` links, `0` orphaned screenshots | Yes — catches GitHub slug mismatches (e.g. `--` from `—`) |
| Prettier & full repo gate | `npm run verify` | All 9 lanes PASS (`0/200` diff budget) | Yes — guarantees zero formatting or build regressions |

### Edge Cases Checklist
- [ ] GIF frame durations all `>= 60ms` and multiples of `10ms` (no browser `<20ms` slowdown quirk)
- [ ] Zero speckling/dither noise on flat Hallmark `Dose` warm-paper surfaces
- [ ] Final frame of both GIFs pauses `>= 2.0s` before looping back to frame 0
- [ ] Every existing `docs/screenshots/*.jpg` still linked (no orphaned tracked assets)
- [ ] Zero `.local/` or `/Users/` paths leaked into `README.md`
- [ ] Intel Mac non-support & unsigned/ad-hoc + `SHA256SUMS.txt` remain accurately disclosed

---

## Validation Commands

### GIF Generation & Inspection
```bash
python3 .local/marketing/video-studio/export_readme_gifs.py
```
EXPECT: Exit `0`, both GIFs under size budget, contact sheets generated.

### Markdown Link, Anchor & Asset Check
```bash
python3 -c "
import re, pathlib
text = pathlib.Path('README.md').read_text()
# Check local file refs
for m in re.findall(r'(?:src|href)=\"([^\"]+)\"|\[[^\]]+\]\(([^)]+)\)', text):
    ref = m[0] or m[1]
    if ref.startswith(('http://', 'https://', '#')): continue
    assert pathlib.Path(ref).exists(), f'Broken path: {ref}'
# Check heading anchors
def slug(h):
    s = re.sub(r'[^\w\s-]', '', h.strip().lower())
    return re.sub(r'\s+', '-', s)
headings = {slug(h) for h in re.findall(r'^#{1,6}\s+(.+)$', text, re.M)}
for a in re.findall(r'\(#([^)]+)\)', text):
    assert a in headings, f'Broken anchor: #{a} (available: {sorted(headings)})'
print('README links & anchors OK:', len(headings), 'headings verified')
"
```
EXPECT: `README links & anchors OK`

### Formatting & Full Verification Gate
```bash
npx prettier --write README.md
RUSTFLAGS="-C link-arg=-Wl,-rpath,$PWD/src-tauri/macos-deps/lib" npm run verify
```
EXPECT: All 9 lanes PASS (`diff-budget: 0/200`).

---

## Acceptance Criteria
- [ ] `docs/screenshots/demo-promo.gif` (`<= 3.5 MB`, `16:9`) and `docs/screenshots/howto-walkthrough.gif` (`<= 1.8 MB`) created, crisp, and visually verified via contact sheets.
- [ ] `README.md` upgraded with auto-playing hero promo GIF, quick-jump nav, real-world use cases, 3-step How-To section with live UI walkthrough GIF, collapsible static screenshot gallery, and exact `v0.2.0` facts.
- [ ] Zero broken links, zero broken anchors, zero orphaned screenshots, zero `.local/` leaks.
- [ ] `npm run verify` passes 9/9 (`0/200` diff budget).
- [ ] Independent Loop Checker approves.

## Risks
| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| 30s 16:9 GIF exceeds 3.5 MB at 960px | Medium | Slow README load on mobile | Static-frame duration collapsing + adaptive 256-color palette (`dither=NONE`) + tunable width (`860px`/`800px`) & `8–10fps` motion rate. |
| Palette quantization shifts Hallmark emerald or warm-paper colors | Low | Visual quality drop | Sample keyframes uniformly across all 5 scenes when building the global palette, and visually inspect contact sheet before approving. |
| GitHub heading slug mismatch on em-dash (`—`) | Medium | Broken quick-jump anchor | Validate exact GitHub slug rule (`Verifiably offline — zero uploads` → `#verifiably-offline--zero-uploads-zero-tracking`) with automated anchor checker. |

## Notes
- Keeping `export_readme_gifs.py` inside `.local/marketing/video-studio/` ensures it stays reusable for `v0.3.0+` while keeping the public repo lean and untouched.
- If the owner later wants native audio playback in addition to the inline GIFs, they can drop `.local/marketing/videos/launch-demo-16x9.mp4` into a GitHub Issue comment box to generate a `github.com/user-attachments/assets/...` link and optionally link `"Watch with sound"` beneath the hero GIF.
