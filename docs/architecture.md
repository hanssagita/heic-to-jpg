# Architecture Overview

## Goals

- **Low-spec Windows friendly:** Tauri v2 uses Windows' native WebView2 runtime (~5–15 MB NSIS installer, ~40–80 MB idle RAM, fast startup).
- **100% offline privacy:** No photo data ever leaves the user's machine.
- **Maintainable & testable:** Clean separation between UI, IPC boundary, and pure Rust domain logic.

## Current Layer Map

```text
React UI (src/App.tsx)
    │ calls typed wrapper
    ▼
IPC Client (src/lib/tauri.ts)         ← sole frontend importer of @tauri-apps/api/core
    │ invoke('health_check')
    ▼
Tauri Command (src-tauri/src/commands/health.rs)   ← thin adapter, camelCase DTOs
    │ delegates to pure functions
    ▼
Core Domain (src-tauri/src/core/)     ← pure Rust, zero Tauri runtime dependency
```

## Naming & Error Conventions

- **Frontend:** PascalCase components (`src/App.tsx`), camelCase helpers (`src/lib/tauri.ts`), co-located tests (`*.test.tsx`).
- **Backend:** snake_case modules/commands (`commands/health.rs`), `#[serde(rename_all = "camelCase")]` on IPC DTOs, inline `#[cfg(test)] mod tests`.
- **Errors:** Backend returns structured `Result<T, String>` (never `.unwrap()` on runtime/user input). Frontend wraps IPC errors in `src/lib/tauri.ts` and surfaces accessible `role="alert"` banners in the UI.

## Windows & macOS Packaging Decisions

- **Windows installer:** NSIS (`-setup.exe`), `installMode: "currentUser"` (no admin UAC prompt), embedded WebView2 bootstrapper (~1.8 MB overhead).
- **macOS installer (Apple Silicon only):** `.dmg` configured via `src-tauri/tauri.macos.conf.json` (`minimumSystemVersion: "12.0"`, ad-hoc `signingIdentity: "-"`). Minimal LGPL-only `libheif.1.dylib` + `libde265.0.dylib` (compiled via `scripts/build-macos-libheif.sh`, zero GPL `x265`) are bundled into `Contents/Frameworks/` and verified by `scripts/verify-macos-bundle.sh`.
- **Unified CI:** `.github/workflows/build-windows.yml` runs `windows-latest` and `macos-latest` in parallel, then publishes both installers and a combined `SHA256SUMS.txt` from `publish-release` on `v*` tags.

## Planned HEIC → JPG Engine (Next Phase — Not Yet Implemented)

- **Decoder trait:** Define `HeicDecoder` inside `src-tauri/src/core/` so the backend can swap implementations if needed (e.g., `libheif-rs` vs Windows WIC fallback).
- **Primary decoder:** `libheif-rs` dynamically linked to `libheif.dll` + `libde265.dll` via `vcpkg` (`libheif:x64-windows`), distributed via Tauri `bundle.resources` for LGPL-3.0 compliance.
- **Encoder & metadata:** `jpeg-encoder` or `image` (high quality default, user-configurable) + `kamadak-exif`/`img-parts` for optional EXIF preservation.
- **Concurrency:** `rayon` thread pool capped at `max(1, num_cpus - 1)` so low-spec laptops stay responsive during folder batch conversions.
