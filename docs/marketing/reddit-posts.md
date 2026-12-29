# Reddit Launch Posts (Rule-Friendly & Community-Specific)

> **Important:** Check each subreddit's sidebar rules before posting (self-promo days, flair requirements, minimum karma). Never cross-post identical text or post to multiple subs on the same day.

---

## 1. `r/macapps` — Apple Silicon Focus (Problem → Simple Native Solution)

**Title:**

```text
Built a tiny (4.1 MB) free, open-source HEIC → JPG batch converter for Apple Silicon — no uploads, no cluttering originals
```

**Body:**

```text
I kept running into small annoyances when converting batches of iPhone HEIC photos on my Mac to share with Windows/Android folks:

- Finder Quick Actions has no JPEG quality slider, no nested folder mirroring, and dumps JPGs directly next to originals.
- Preview works for a few files, but hangs/eats RAM on big batches.
- sips is great and free, just not what non-technical family members want to touch.
- Third-party batch converters are often paid or closed-source.

So I ported my open-source Rust + Tauri v2 converter (originally built for Windows) to Apple Silicon Macs:

- 4.1 MB standalone .dmg (macOS 12+, Apple Silicon M1–M6 only — Intel Macs aren't built)
- Drag-and-drop single photos or nested folders (automatically skips .MOV Live Photos, .AAE, and .JPG)
- Quality slider (60–100%, remembered locally) and clean output folder mirroring
- Keeps EXIF Date Taken, normalizes orientation, and preserves Display P3 ICC profiles
- Never overwrites originals (auto-renames photo (1).jpg) with atomic writes
- 100% offline — zero telemetry, zero network permissions (inspect src-tauri/capabilities/default.json)
- MIT license for the app + dynamically linked LGPL-3.0 libheif/libde265 (no GPL x265, no Homebrew required)

Transparency note: Because this is a $0 free project with no paid Apple Developer ID yet, the .dmg is ad-hoc signed. First launch requires System Settings → Privacy & Security → Open Anyway (or `xattr -cr "/Applications/HEIC to JPG.app"`). CI generates SHA256SUMS.txt on every release so you can verify downloads.

GitHub: https://github.com/hanssagita/heic-to-jpg
Latest Release: https://github.com/hanssagita/heic-to-jpg/releases/latest

Feedback or bug reports from other Apple Silicon users are really appreciated!
```

---

## 2. `r/opensource` — Architecture, Privacy & Licensing Focus

**Title:**

```text
HEIC to JPG v0.2.0 (MIT + dynamic LGPL-3.0): 4.6 MB Windows & 4.1 MB macOS ARM64 offline converter in Rust + Tauri v2
```

**Body:**

```text
I've been building a simple, zero-telemetry desktop utility to convert iPhone .heic/.heif photos to .jpg without paywalls or uploading family photos to random web converters. With v0.2.0, it now ships for both Windows 10/11 (x64, 4.6 MB NSIS) and macOS Apple Silicon (M1–M6, 4.1 MB .dmg).

A few design choices I'm proud of (and would love critique on):

- Zero network permissions enforced at the Tauri capability level (`core:default`, `dialog:allow-open`, `opener:allow-reveal-item-in-dir` only) + bundled local Fontsource fonts.
- Pure Rust core (`src-tauri/src/core/`) completely decoupled from Tauri, tested with real HEIC decoding fixtures.
- Clean LGPL-3.0 dynamic linking without GPL x265:
  - Windows uses vcpkg `libheif[core,libde265]:x64-windows` + `dumpbin /DEPENDENTS` CI check.
  - macOS avoids Homebrew's libheif (which pulls GPL libx265, plus extra codecs like libaom and libsharpyuv) and compiles pinned SHA-256-verified libde265 + libheif via CMake (`@rpath`), checked in CI with `otool -L` + `codesign --verify --deep --strict`.
- Atomic unified GitHub Releases: parallel Windows + macOS ARM64 jobs feed one `publish-release` job that merges and dot-normalizes `SHA256SUMS.txt`.

Current trade-offs: Intel Macs (`x86_64`) and Linux packaging aren't built yet, and releases aren't EV/Developer-ID signed (SmartScreen / Gatekeeper notes + SHA-256 hashes included).

Repo: https://github.com/hanssagita/heic-to-jpg

Contributions, PRs, and issues welcome!
```

---

## 3. `r/windows` / `r/software` — Escaping Paywalls & Upload Sites

> Check `r/windows` self-promo rules (typically limited to specific days/threads); `r/software` welcomes free, clean, open-source tool posts.

**Title:**

```text
Got tired of "$0.99 HEVC extension" and "Go Pro" traps just to open iPhone photos on Windows — built a free 4.6 MB offline converter (also on Apple Silicon Mac)
```

**Body:**

```text
If you have an iPhone and a Windows PC, you probably know the drill: transfer vacation photos, get .heic files that won't open without paying $0.99 for Microsoft's HEVC extension, try a "free" converter that locks batch folders behind a Pro upsell, or nervously upload private photos to ad-filled websites.

I built a free, open-source alternative with Rust + Tauri v2:

- Tiny: 4.6 MB Windows 10/11 installer (no admin prompt, no Microsoft HEVC extension needed) — also 4.1 MB on Apple Silicon Mac (M1–M6)
- 100% offline: zero uploads, zero ads, zero telemetry, zero "Go Pro" popups
- Drag-and-drop single photos or whole nested folders (auto-skips Live Photo .MOV, .AAE, and .JPG files)
- Preserves Date Taken (EXIF), keeps portrait photos upright, and keeps iPhone Display P3 colors
- Adjustable quality slider (60–100%), Cancel/Retry, never overwrites originals

Note: Since this is a free open-source build without an expensive EV signing cert, Windows SmartScreen shows an "unknown publisher" prompt on first install (click More info → Run anyway). Every release ships SHA256SUMS.txt generated by GitHub Actions so you can verify the download.

Download free (no GitHub login needed):
https://github.com/hanssagita/heic-to-jpg/releases/latest
Source code (MIT):
https://github.com/hanssagita/heic-to-jpg
```
