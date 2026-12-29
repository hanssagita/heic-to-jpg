# Show HN & Product Hunt Launch Pack — `v0.2.0`

---

## Hacker News — `Show HN`

**Submission URL:** `https://github.com/hanssagita/heic-to-jpg`

**Title (humble, literal, zero hype):**

```text
Show HN: HEIC to JPG – 4.1 MB offline converter for Windows and Apple Silicon Mac
```

**Alternative title (if leaning technical):**

```text
Show HN: A 4 MB offline HEIC-to-JPG app in Rust/Tauri v2 (no network perms, no x265)
```

**Maker First Comment (post immediately after submitting):**

```text
Hi HN — I built a free, offline HEIC-to-JPG desktop converter for Windows 10/11 (x64, 4.6 MB) and now Apple Silicon Macs (M1–M6, 4.1 MB) using Rust + Tauri v2.

Repo: https://github.com/hanssagita/heic-to-jpg
Downloads: https://github.com/hanssagita/heic-to-jpg/releases/latest

Why I built it:
Every time someone pulls iPhone photos onto Windows (or needs to share batches from a Mac with Windows/Android users), they hit annoying options: "$0.99 HEVC extension", "Go Pro" batch paywalls, random web uploaders wanting private family photos, Preview hanging on large selections, or Finder Quick Actions dumping JPGs alongside originals with no quality slider.

A few technical details you might find interesting:
1. Verifiably offline: Tauri's capability manifest (src-tauri/capabilities/default.json) grants only core:default, dialog:allow-open, and opener:allow-reveal-item-in-dir — no HTTP, fetch, or shell permissions. Fonts are bundled via Fontsource.
2. Zero GPL x265 trap: On macOS, Homebrew's default libheif dynamically links GPL libx265 (plus libaom and libsharpyuv from /opt/homebrew). I added scripts/build-macos-libheif.sh to compile pinned SHA-256-verified libde265 (1.1.3) + libheif (1.23.7) with CMake (-DWITH_X265=OFF, @rpath) so CI bundles only clean LGPL-3.0 dylibs.
3. CI linkage & signing gates: Windows runs dumpbin /DEPENDENTS; macOS runs scripts/verify-macos-bundle.sh (LC_RPATH, lipo arm64, otool -L allowlist, codesign --verify --deep --strict).
4. Ad-hoc signing gotcha caught by smoke testing: Tauri v2 defaults to hardenedRuntime: true, which makes macOS reject loading an ad-hoc @rpath/libheif.1.dylib with "different Team IDs". Setting hardenedRuntime: false fixes it (and also allows LGPL library replacement).
5. Image fidelity: Preserves EXIF (including Date Taken), normalizes orientation to 1 so portraits don't rotate sideways, keeps embedded ICC profiles (iPhone Display P3), writes atomically via temp file + rename, and auto-renames collisions instead of overwriting originals.

Honest limitations:
- Apple Silicon Macs only (macOS 12+). Intel x86_64 is not built.
- Unsigned Windows EV / ad-hoc macOS builds (no paid certs yet), so first launch shows SmartScreen / Gatekeeper prompts. Each release ships a CI-generated SHA256SUMS.txt.

Happy to answer questions about the Tauri packaging, libheif CMake flags, or Rust batch engine — and feedback or bug reports are very welcome.
```

---

## Product Hunt — Sunday Launch Playbook

> **Why Sunday?** Indie open-source utilities face significantly less corporate/AI launch competition on Sundays than on Tuesdays, maximizing your odds of a Top-5 badge and steady organic discovery.

**Product Name:** `HEIC to JPG`

**Tagline (<= 60 chars):**

```text
Free, 4 MB offline HEIC to JPG app for Windows & Mac
```

**Short Description (<= 260 chars):**

```text
Convert single iPhone photos or entire nested folders to JPG in seconds. 100% offline, MIT open source, zero paywalls, zero uploads. Preserves EXIF Date Taken, upright orientation, and Display P3 colors. 4.6 MB on Windows, 4.1 MB on Apple Silicon Mac.
```

**Topics:** `Open Source`, `macOS`, `Windows`, `Photography`, `Privacy`

**Link:** `https://github.com/hanssagita/heic-to-jpg/releases/latest` (direct download access without a login wall)

**Pricing:** `Free` (Open Source — MIT + dynamic LGPL-3.0)

**Gallery Slide Order & Captions:**

1. `docs/social-preview.png` — _"Stop paying to convert iPhone photos on Windows & Mac — 4.6 MB / 4.1 MB, 100% offline."_
2. `docs/screenshots/v0-2-0-app-home.jpg` _(or `app-home.jpg`)_ — _"Drag and drop single HEIC photos or entire nested folders. Zero 'Go Pro' buttons."_
3. `docs/screenshots/batch-queue.jpg` — _"Parallel Rust batching skips .MOV/.AAE/.JPG, preserves Display P3 & EXIF, and never overwrites originals."_
4. `docs/screenshots/v0-2-0-about-lgpl.jpg` — _"Verifiably offline with zero network permissions and open MIT + LGPL-3.0 licensing."_
5. `docs/screenshots/installer-size-4-6mb.jpg` — _"Built with Rust & Tauri v2 — ~11–48× smaller than bloated Electron converters."_

**Maker Comment (pin immediately at launch):**

```text
Hey Product Hunt! 👋

I built HEIC to JPG because opening or sharing photos from your own iPhone shouldn't require a subscription, a $0.99 codec extension, or uploading family photos to random ad-filled websites.

What started as a tiny 4.6 MB Windows converter (v0.1.0) now also ships as a 4.1 MB native Apple Silicon (.dmg) app for Mac users (v0.2.0) who want:
- Unlimited nested folder conversion (automatically skips Live Photo .MOV, .AAE, and existing .JPG files)
- A real JPG quality slider (60–100%, remembered locally) and clean output folders instead of cluttering originals
- EXIF Date Taken, upright portrait orientation, and iPhone Display P3 color profiles intact
- Safe, atomic saves that never overwrite your originals (auto-renames photo (1).jpg)
- 100% offline privacy — zero telemetry, zero network permissions, MIT open source

Note: Builds are currently unsigned (Windows SmartScreen / macOS Gatekeeper prompt on first open) and macOS supports Apple Silicon (M1–M6, macOS 12+). Every release includes CI-generated SHA-256 checksums.

Would love your feedback — especially if there's a small feature (like WebP/PNG export or Homebrew/winget install) you'd want next!
```
