# Plan: Real/Verified macOS Screenshots & Dual-OS Social Preview (`1280×640`)

## Summary
Produce clean, privacy-safe `v0.2.0` UI captures for macOS Apple Silicon documentation (`docs/screenshots/macos-app-home.jpg`, `docs/screenshots/macos-about-v0-2-0.jpg`) and regenerate `docs/social-preview.png` (`1280×640`, `< 1 MB`) using exact Hallmark `Dose` OKLCH tokens + local Fontsource `.woff2` fonts featuring **both Windows (`4.6 MB`) and macOS Apple Silicon (`4.1 MB`)**.

## Capture Method Note
- Attempted native `screencapture -x -o -l <wid>` on the running `0.2.0` `.app`: macOS TCC blocked window image creation (`could not create image from window`, Screen Recording permission not granted to agent shell).
- Rather than bypassing TCC or adding fake traffic-light OS chrome, capture clean **frameless UI screenshots of the real compiled `v0.2.0` frontend (`dist/`)** via headless Google Chrome (zero EXIF, zero private desktop slivers, exact `Version 0.2.0`, `"your computer"`, `.dll` / `.dylib`), and leave an optional 10-second `Cmd+Shift+4 → Space → Click` swap note for native macOS window chrome if desired later.

## Files to Create / Update
- `docs/screenshots/macos-app-home.jpg` (NEW) — real built `v0.2.0` Home screen (`"Everything stays on your computer."`)
- `docs/screenshots/macos-about-v0-2-0.jpg` (NEW) — real built `v0.2.0` About dialog (`Version 0.2.0`, `.dll` / `.dylib`, LGPL 3.0)
- `docs/social-preview.png` (UPDATE) — `1280×640` Hallmark `Dose` dual-OS banner (`Windows 4.6 MB · macOS ARM64 4.1 MB`)

## Acceptance Criteria
- [ ] `docs/screenshots/macos-app-home.jpg` and `macos-about-v0-2-0.jpg` have `0` EXIF tags, clean RGB JPEG, visually verified via `read_file`
- [ ] `docs/social-preview.png` is exact `1280×640`, `< 1 MB`, crisp layout, zero clipping, visually verified via `read_file`
- [ ] `npm run verify` exits `0`
