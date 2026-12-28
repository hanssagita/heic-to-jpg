# Plan: Visual Assets & Screenshot Hygiene

## Summary

Clean, crop, rename, and organize the four live Windows screenshots currently sitting untracked in `screenshoot/` into `docs/screenshots/`, removing the private desktop/avatar/name sliver visible above the titlebar in `21.32.46.jpeg` and stray border edges in `21.31.50.jpeg` and `21.32.26.jpeg`. Delete the misspelled `screenshoot/` folder, and generate a Hallmark `Dose`-matched `1280×640` GitHub Social Preview banner (`docs/social-preview.png`) using bundled Fontsource variable fonts (`Schibsted Grotesk Variable` / `Instrument Sans Variable`) rendered locally via headless Google Chrome—zero new dependencies, zero remote assets, zero privacy leaks.

## User Story

As a **non-technical Windows user or open-source browser visiting `hanssagita/heic-to-jpg`**,
I want to **see crisp, clean, privacy-safe product screenshots and a polished social preview card**,
So that **I immediately recognize the app looks real, modern, tiny (`4.6 MB`), and trustworthy before clicking Download**.

## Problem → Solution

Untracked raw WhatsApp screenshots in misspelled `screenshoot/` with personal desktop/name slivers at the top edge and no social share banner → Clean, cropped, semantically named images in `docs/screenshots/` plus a `1280×640` Hallmark `Dose` `docs/social-preview.png`, with `screenshoot/` completely removed and every image visually verified clean.

## Metadata

- **Complexity**: Small
- **Source PRD**: `.claude/PRPs/prds/oss-growth-and-adoption.prd.md`
- **PRD Phase**: Phase 1 — Visual Assets & Screenshot Hygiene (parallel with Phases 2, 3)
- **Estimated Files**: 5 created (`docs/screenshots/*.jpg`, `docs/social-preview.png`), 4 deleted (`screenshoot/*.jpeg`)

---

## UX Design

### Before

```text
screenshoot/
├── WhatsApp Image 2026-12-28 at 21.31.50.jpeg  (1198×942, 4px orange left border, 2px top dark edge)
├── WhatsApp Image 2026-12-28 at 21.32.26.jpeg  (1192×939, 5px desktop sliver at top)
├── WhatsApp Image 2026-12-28 at 21.32.46.jpeg  (1195×954, 14px top sliver exposing user avatar & name!)
└── WhatsApp Image 2026-12-28 at 21.42.40.jpeg  (1585×103, clean installer size proof: 4,703 KB)
(no docs/social-preview.png — GitHub shares show a blank generic card)
```

### After

```text
docs/
├── architecture.md                              (existing, untouched)
├── social-preview.png                           (1280×640 Hallmark Dose banner with app-home.jpg mockup)
└── screenshots/
    ├── app-home.jpg                             (clean cropped home/empty state)
    ├── batch-queue.jpg                          (clean cropped active .heic queue)
    ├── about-offline-lgpl.jpg                   (top 16px cropped — zero avatar/name sliver)
    └── installer-size-4-6mb.jpg                 (clean installer size proof: 4,703 KB)
(screenshoot/ deleted)
```

### Interaction Changes

| Touchpoint | Before | After | Notes |
| --- | --- | --- | --- |
| Repo image paths | Raw `screenshoot/WhatsApp Image...` (untracked) | Semantic `docs/screenshots/*.jpg` | Ready for Phase 4 `README.md` embeds |
| Privacy hygiene | `21.32.46.jpeg` leaks top sliver with avatar & name | Cropped to pure titlebar (`top=16px`) | Zero personal info in any committed image |
| Link previews (X/Reddit/Discord/Slack) | Default blank GitHub repo card | `1280×640` Hallmark `Dose` banner (`docs/social-preview.png`) | Uploaded to GitHub Settings in Phase 5 |

---

## Mandatory Reading

Files that MUST be read before implementing:

| Priority | File | Lines | Why |
| --- | --- | --- | --- |
| P0 (critical) | `src/tokens.css` | 1–42 | Exact Hallmark `Dose` OKLCH colors, fonts, radii, and shadows for `social-preview.png` |
| P0 (critical) | `design.md` | all | Ensure `social-preview.png` respects locked aesthetic (light warm paper + forest green accent, zero AI purple gradients) |
| P1 (important) | `scripts/verify.mjs` | 14–16, 52–60 | Confirm binary images count as 0 lines in diff budget and `prettier --check .` ignores images |
| P2 (reference) | `.claude/PRPs/prds/oss-growth-and-adoption.prd.md` | 135–160, 195–210 | Phase 1 exact naming & tagline requirements |

## External Documentation

No external research needed — uses already-installed local tools:

- Python 3 + Pillow `12.0.0` (`/Users/hans.soegiarto/.pyenv/shims/python3`)
- Google Chrome headless (`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`) for exact CSS/OKLCH + variable `.woff2` rendering
- Bundled local fonts in `node_modules/@fontsource-variable/schibsted-grotesk/files/` and `node_modules/@fontsource-variable/instrument-sans/files/`

---

## Patterns to Mirror

### NAMING_CONVENTION

```text
// SOURCE: .claude/PRPs/prds/oss-growth-and-adoption.prd.md (Phase 1 Scope)
// Semantic kebab-case filenames under docs/screenshots/ and docs/
docs/screenshots/app-home.jpg
docs/screenshots/batch-queue.jpg
docs/screenshots/about-offline-lgpl.jpg
docs/screenshots/installer-size-4-6mb.jpg
docs/social-preview.png
```

### DESIGN_TOKENS

```css
/* SOURCE: src/tokens.css:17-37 */
--color-paper: oklch(97.6% 0.011 88);
--color-paper-2: oklch(96.5% 0.02 160);
--color-paper-3: oklch(93% 0.036 160);
--color-ink: oklch(21% 0.025 170);
--color-ink-2: oklch(31% 0.02 170);
--color-muted: oklch(49% 0.024 165);
--color-rule: oklch(86.5% 0.022 140);
--color-accent: oklch(50% 0.13 160);
--color-accent-deep: oklch(42% 0.11 162);
--color-accent-soft: oklch(88% 0.08 160);
--color-accent-ink: oklch(99% 0.006 160);
--font-display: 'Schibsted Grotesk Variable', ui-sans-serif, sans-serif;
--font-body: 'Instrument Sans Variable', ui-sans-serif, sans-serif;
--radius-card: 14px;
--radius-pill: 999px;
--shadow-lift:
  0 1px 1px oklch(30% 0.03 165 / 0.1), 8px 18px 28px -14px oklch(36% 0.06 165 / 0.32),
  18px 40px 60px -30px oklch(40% 0.08 165 / 0.3);
--tracking-display: -0.03em;
```

### DIFF_BUDGET_RULE

```js
// SOURCE: scripts/verify.mjs:14-15, 62-66
export const MAX_CHANGED_LINES = 200;
const BUDGET_EXEMPT = [/(^|\/)(package-lock\.json|Cargo\.lock)$/, /\.md$/];
// Binary files (containing NUL byte) count as 0 lines in countNewFileLines().
```

### TEST_STRUCTURE

N/A — visual asset phase with zero application code changes. Verification uses automated pixel/dimension checks, visual inspection via `read_file`, and `npm run verify`.

---

## Files to Change

| File | Action | Justification |
| --- | --- | --- |
| `docs/screenshots/app-home.jpg` | CREATE | Cropped clean empty-state screenshot from `21.31.50.jpeg` |
| `docs/screenshots/batch-queue.jpg` | CREATE | Cropped clean active-queue screenshot from `21.32.26.jpeg` |
| `docs/screenshots/about-offline-lgpl.jpg` | CREATE | Privacy-cropped About modal screenshot from `21.32.46.jpeg` |
| `docs/screenshots/installer-size-4-6mb.jpg` | CREATE | Clean installer size proof (`4,703 KB`) from `21.42.40.jpeg` |
| `docs/social-preview.png` | CREATE | `1280×640` Hallmark `Dose` GitHub Social Preview banner |
| `screenshoot/WhatsApp Image 2026-12-28 at 21.31.50.jpeg` | DELETE | Replaced by `docs/screenshots/app-home.jpg` |
| `screenshoot/WhatsApp Image 2026-12-28 at 21.32.26.jpeg` | DELETE | Replaced by `docs/screenshots/batch-queue.jpg` |
| `screenshoot/WhatsApp Image 2026-12-28 at 21.32.46.jpeg` | DELETE | Replaced by `docs/screenshots/about-offline-lgpl.jpg` |
| `screenshoot/WhatsApp Image 2026-12-28 at 21.42.40.jpeg` | DELETE | Replaced by `docs/screenshots/installer-size-4-6mb.jpg` |

*(No temporary HTML/script files left in the repo! Generate `social-preview.png` from the conversation scratch directory `<artifactDir>/scratch/social-preview.html`.)*

## NOT Building

- No changes to `src/`, `src-tauri/`, `README.md`, `LICENSE`, or `.github/workflows/` (those belong to Phases 2–4).
- No new npm/pip/Cargo packages installed.
- No remote image/font fetches or web fonts in `social-preview.html`.
- No animated GIF/WebP capture (optional future enhancement noted in PRD).
- No committing or pushing without explicit human approval per `AGENTS.md`.

---

## Step-by-Step Tasks

### Task 1: Crop, optimize, and rename screenshots into `docs/screenshots/`

- **ACTION**: Create `docs/screenshots/` and write clean RGB JPEGs (`quality=90`, `optimize=True`, stripping all EXIF metadata) using Pillow 12 with the exact measured border crops:
  - `WhatsApp Image 2026-12-28 at 21.31.50.jpeg` (`1198×942`) → crop `(6, 4, 1198, 942)` → `1192×938` → `docs/screenshots/app-home.jpg` (removes 4 px orange/brown left edge + 2 px top dark bar + JPEG ringing)
  - `WhatsApp Image 2026-12-28 at 21.32.26.jpeg` (`1192×939`) → crop `(0, 6, 1192, 939)` → `1192×933` → `docs/screenshots/batch-queue.jpg` (removes 5 px top desktop sliver + 1 px shadow)
  - `WhatsApp Image 2026-12-28 at 21.32.46.jpeg` (`1195×954`) → crop `(0, 16, 1195, 954)` → `1195×938` → `docs/screenshots/about-offline-lgpl.jpg` (removes 14 px desktop sliver exposing avatar/name + 2 px ringing; pure titlebar starts at `y=14`)
  - `WhatsApp Image 2026-12-28 at 21.42.40.jpeg` (`1585×103`) → no crop `(0, 0, 1585, 103)` → re-save cleanly without metadata → `docs/screenshots/installer-size-4-6mb.jpg`
- **IMPLEMENT**: Run a single Python script via `run_command` to crop, strip metadata (creating fresh RGB `Image` without passing `exif`/`icc_profile` info), and save all 4 JPEGs.
- **MIRROR**: Naming convention `docs/screenshots/{kebab-case}.jpg`.
- **IMPORTS**: `os`, `PIL.Image`.
- **GOTCHA**:
  - Do NOT pass original `info`/`exif` metadata when saving (privacy hygiene — WhatsApp strips most EXIF, saving fresh `RGB` ensures zero metadata survives).
  - Double-check top pixel rows of `about-offline-lgpl.jpg`, `batch-queue.jpg`, and left column of `app-home.jpg` after cropping so zero dark/orange slivers or partial name pixels survive.
- **VALIDATE**: Inspect all 4 output JPEGs visually with `read_file` (`MediaResolution="high"` for `about-offline-lgpl.jpg`, `"medium"` for the other 3) AND print exact pixel dimensions + file sizes.

### Task 2: Render `1280×640` Hallmark `Dose` GitHub Social Preview (`docs/social-preview.png`)

- **ACTION**: Create a self-contained HTML template in the conversation scratch directory (`<artifactDir>/scratch/social-preview.html`) that references local `file://` URLs for:
  - `node_modules/@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2`
  - `node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2`
  - `docs/screenshots/app-home.jpg`
- **IMPLEMENT**: Layout at exactly `1280×640` px (zero scrollbars, `overflow: hidden`):
  - **Background**: warm paper `--color-paper` (`oklch(97.6% 0.011 88)`) with a subtle right-side tinted panel `--color-paper-2` (`oklch(96.5% 0.02 160)`), separated cleanly — no dark-purple/neon AI gradients, matching `design.md`.
  - **Left column (~54%)**:
    - Small pill badge (`background: --color-accent-soft`, `color: --color-accent-deep`): `OPEN SOURCE · MIT · WINDOWS 10/11`
    - Bold Display H1 (`Schibsted Grotesk Variable`, `700`, `-0.03em`, `--color-ink`): `HEIC to JPG`
    - Punchy honest hook (`Schibsted Grotesk Variable` / `Instrument Sans Variable`, `--color-ink-2`): `Stop paying to open iPhone photos on Windows.`
    - 3 crisp inline stat pills / proof chips (avoiding clutter, generous breathing room): `4.6 MB installer`, `100% offline`, `Free forever`
    - Subtle bottom caption (`--color-muted`): `github.com/hanssagita/heic-to-jpg`
  - **Right column (~46%)**:
    - Clean framed preview of `docs/screenshots/app-home.jpg` with `border-radius: 14px`, `1px solid oklch(86.5% 0.022 140)`, and `box-shadow: var(--shadow-lift)` slightly inset so it reads as an authentic crisp desktop window mockup.
  - Render via headless Chrome:
    `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --window-size=1280,640 --hide-scrollbars --virtual-time-budget=3000 --screenshot="<repo>/docs/social-preview.png" "file://<scratch>/social-preview.html"`
  - Verify exact PNG dimensions are `1280×640` (if Chrome HiDPI doubles to `2560×1280`, pass `--force-device-scale-factor=1` or downsample cleanly with Pillow `Image.LANCZOS`).
- **MIRROR**: Exact colors, radii, fonts, and `--shadow-lift` from `src/tokens.css:17-37`.
- **GOTCHA**:
  - Do NOT write `social-preview.html` inside the repo (avoid polluting diff budget / Prettier checks). Put it strictly in `<artifactDir>/scratch/`.
  - Keep typography crisp and legible even when GitHub/X/Discord scales the card down to `320×160` thumbnail width.
  - Confirm `Schibsted Grotesk Variable` actually loaded (not fallback system font) by visually inspecting the rendered PNG via `read_file`.
- **VALIDATE**: Verify `sips -g pixelWidth -g pixelHeight docs/social-preview.png` returns `1280 × 640`, file size is well under GitHub's 1 MB Social Preview limit, and visually inspect via `read_file` (`MediaResolution="high"`).

### Task 3: Remove `screenshoot/` directory

- **ACTION**: Delete `screenshoot/` and all 4 raw WhatsApp JPEG files inside it once Task 1 visual inspection confirms every replacement in `docs/screenshots/` is clean and complete.
- **IMPLEMENT**: `rm -rf screenshoot` (only after verifying all 4 files exist in `docs/screenshots/` and look clean).
- **GOTCHA**: Never delete raw source images before visually inspecting the cropped outputs.
- **VALIDATE**: Confirm `screenshoot/` no longer exists and `docs/screenshots/` contains exactly 4 `.jpg` files.

### Task 4: Run verification gate & visual checklist

- **ACTION**: Run `npm run verify` and confirm `exit 0` with `0/200` non-exempt changed lines (binary assets count as 0 lines). Verify zero stray scratch files were placed inside the repo (`rtk git status`).
- **VALIDATE**: `npm run verify` exits `0`; `rtk git status` shows only `docs/screenshots/*.jpg` and `docs/social-preview.png` (plus the updated `.claude/PRPs/` docs).

---

## Testing Strategy

### Verification Matrix

| Check | Input | Expected Output | Edge Case? |
| --- | --- | --- | --- |
| Exact crop privacy check | `docs/screenshots/about-offline-lgpl.jpg` | Top edge starts inside clean titlebar; zero avatar/name pixels | Yes (privacy leak) |
| Border hygiene check | `docs/screenshots/app-home.jpg`, `batch-queue.jpg` | Zero orange/brown left edge or desktop top sliver | Yes |
| Installer proof legibility | `docs/screenshots/installer-size-4-6mb.jpg` | `HEIC to JPG_0.1.0_x64-setup.exe` and `4,703 KB` crisp & readable | No |
| Social preview spec | `docs/social-preview.png` | Exactly `1280×640` PNG, `< 1 MB` (GitHub limit), readable at thumbnail size | Yes (HiDPI scaling) |
| Font & palette fidelity | `docs/social-preview.png` | Matches `src/tokens.css` Hallmark `Dose` palette + `Schibsted Grotesk` | No |
| Metadata hygiene | All 4 `docs/screenshots/*.jpg` | Zero EXIF/GPS metadata retained | Yes (privacy) |
| Gate pass | `npm run verify` | Exit code `0`, `diff-budget` well within `200` lines | No |

### Edge Cases Checklist

- [ ] No personal name, avatar, or OS wallpaper visible on any edge of any image
- [ ] Chrome headless outputs exact `1280×640` (not `2560×1280` or cropped bottom bar on macOS)
- [ ] File size of `docs/social-preview.png` is `< 1 MB` (GitHub Social Preview requirement)
- [ ] All 4 JPEGs reasonable size for fast GitHub README loading (total `< 500 KB`)
- [ ] `screenshoot/` fully deleted so no duplicate or uncropped copy remains

---

## Validation Commands

### Asset Dimension, Size & Metadata Check

```bash
python3 -c "
import os
from PIL import Image
for rel in [
    'docs/screenshots/app-home.jpg',
    'docs/screenshots/batch-queue.jpg',
    'docs/screenshots/about-offline-lgpl.jpg',
    'docs/screenshots/installer-size-4-6mb.jpg',
    'docs/social-preview.png',
]:
    im = Image.open(rel)
    kb = os.path.getsize(rel) / 1024
    exif = len(im.getexif())
    print(f'{rel}: {im.size[0]}x{im.size[1]}, {kb:.1f} KB, exif_tags={exif}')
"
```

EXPECT: Exact dimensions, `docs/social-preview.png` = `1280x640` and `< 1024 KB`, `exif_tags=0` for all 4 JPEGs.

### Full Project Gate

```bash
npm run verify
```

EXPECT: Exit code `0` (all frontend/backend lanes pass + diff budget `<= 200`).

### Manual Validation

- [ ] Visually inspect all 5 images via `read_file` at medium/high resolution.
- [ ] Confirm `rtk git status` shows no stray `.html` or temp files in the repo and `screenshoot/` is gone.
- [ ] Check off thumbnail readability of `docs/social-preview.png` (title `HEIC to JPG` + `4.6 MB` + `100% offline` legible at small scale).

---

## Acceptance Criteria

- [ ] All 4 cropped, metadata-stripped screenshots exist in `docs/screenshots/` with exact PRD names.
- [ ] Zero personal desktop/avatar/name slivers visible in any image (especially `about-offline-lgpl.jpg`).
- [ ] `docs/social-preview.png` exists at exactly `1280×640`, `< 1 MB`, matches Hallmark `Dose` tokens (`src/tokens.css`), and renders crisp typography + `app-home.jpg` mockup.
- [ ] `screenshoot/` directory is completely removed.
- [ ] `npm run verify` exits `0`.
- [ ] Zero new dependencies and zero temp files left in the repo.

## Completion Checklist

- [ ] Asset names match PRD Phase 1 & Phase 4 references verbatim
- [ ] Privacy check passed via visual inspection on all 4 screenshots
- [ ] No hardcoded unrelated changes outside `docs/` and removing `screenshoot/`
- [ ] Self-contained — no questions needed during implementation

## Risks

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Headless Chrome writes `2560×1280` or adds extra bottom padding | Medium | Low | Pass `--force-device-scale-factor=1`, verify `1280×640` with Pillow, resize/crop cleanly if needed |
| Cropping `about-offline-lgpl.jpg` top 16px clips top of window icon | Low | Low | Measured titlebar starts at `y=14` and icon sits lower (~`y=24+`); visually inspect result before deleting `screenshoot/` |
| Residual border artifact on `app-home.jpg` left edge | Low | Low | Measured `x=0..4` had orange/brown tint; cropping `left=6` clears it cleanly — verify visually |

## Notes

- **Next phases in PRD** (`oss-growth-and-adoption.prd.md`): Phases 2 (OSS Governance & Trust Files) and 3 (Automated GitHub Releases & SHA-256 CI — requires human approval before editing `.github/workflows/build-windows.yml`) can run independently in parallel before Phase 4 (`README.md` overhaul).
- Notice `screenshoot/` is currently untracked in git, so deleting it after generating `docs/screenshots/` leaves git history completely free of the raw uncropped WhatsApp images!
