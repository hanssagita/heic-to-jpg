# HEIC to JPG

Free, 100% offline **Windows HEIC to JPG** desktop converter built with **Tauri v2** (React 19 + TypeScript + Tailwind CSS v4 + Rust + `libheif`).

No cloud uploads, no paywalls, no "Go Pro" locks, no daily limits. Everything runs locally on your PC, including machines without Microsoft's paid HEVC extension.

## Features

- **Single photos & nested folders** — drag and drop files or folders onto the window, or use native Windows pickers (`Add photos` / `Add folder`).
- **Smart folder scanning** — recursively finds `.heic` / `.heif` photos (case-insensitive), skips `.MOV` (Live Photos), `.AAE`, `.JPG`, and duplicates, and mirrors subfolder structure when saving to a custom folder.
- **Adjustable JPG quality** — slider from `60%` to `100%` (default `92%`), remembered locally.
- **Safe, non-destructive saves** — never overwrites existing files (auto-renames `photo (1).jpg`, `photo (2).jpg`) and writes atomically via temp file + rename.
- **Accurate photos** — preserves EXIF metadata (including `Date Taken`) with orientation normalized to prevent sideways portraits, and preserves embedded ICC color profiles (such as iPhone Display P3).
- **Responsive batch conversion** — multi-threaded `rayon` pool capped at `max(1, cores - 1)` with live per-file progress, mid-batch `Cancel`, `Retry failed` / `Retry cancelled`, `Remove`, `Clear`, and one-click `Show in folder`.
- **Offline `About` dialog** — displays version, offline guarantee, and LGPL 3.0 notices with zero external web links.

## Download & Install (Windows 10/11 64-bit)

1. Download the `heic-to-jpg-windows-nsis` artifact (`*-setup.exe`) from GitHub **Actions** (or **Releases** once tagged).
2. Run the installer (current-user mode, no administrator prompt required).
3. **SmartScreen note:** Unsigned dev builds trigger a Windows SmartScreen prompt — click **More info → Run anyway** until code signing is added.
4. Keep `heif.dll`, `libde265.dll`, and `LICENSES.md` alongside `heic-to-jpg.exe` (installed there automatically for LGPL-3.0 compliance).

## Development Prerequisites

- **Node.js** 20+ (LTS) and `npm`
- **Rust** stable toolchain via [`rustup`](https://rustup.rs/) (`rust-version = "1.94"`)
- **Native `libheif` (dynamic):**
  - **macOS (dev):** `brew install libheif` (uses `pkg-config` automatically)
  - **Windows:** Visual Studio Build Tools (C++ workload) + WebView2 + `vcpkg install "libheif[core,libde265]:x64-windows"` with `VCPKGRS_DYNAMIC=1` and `VCPKG_ROOT` set (avoid default features to exclude GPL `x265`)

> **macOS note:** If Homebrew `rust` shadows `~/.cargo/bin`, prefix cargo commands with `PATH="$HOME/.cargo/bin:$PATH"`.

## Quick Start

```bash
# Install frontend dependencies
npm install

# Run the desktop app in development mode
npm run tauri dev
```

## Verification & Quality Checks

```bash
# Full gate (build, typecheck, lint, format, Hallmark design lint, Vitest, rustfmt, clippy, cargo test, diff budget)
npm run verify

# CI frontend checks only
npm run check

# Individual Rust checks
PATH="$HOME/.cargo/bin:$PATH" cargo fmt --manifest-path src-tauri/Cargo.toml --check
PATH="$HOME/.cargo/bin:$PATH" cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings
PATH="$HOME/.cargo/bin:$PATH" cargo test --manifest-path src-tauri/Cargo.toml
```

UI work follows `design.md` (Hallmark theme "Dose"). `npm run verify` and `npm run check` enforce `src/tokens.css` colors, typography, and `sloplint` rules.

## Building the Windows Installer (NSIS `.exe`)

### Via GitHub Actions (recommended from macOS)

1. Open a PR or push to `main` (runs `ci.yml` on `ubuntu-latest` and `windows-latest`).
2. Trigger **Build Windows Installer** (`build-windows.yml`) manually in GitHub **Actions** (or push to `main` / tag `v*`).
3. Download the `heic-to-jpg-windows-nsis` artifact (`*-setup.exe`). The workflow stages `heif.dll` + `libde265.dll`, blocks any `*x265*.dll`, and verifies dynamic linkage via `dumpbin /DEPENDENTS`.

### Locally on Windows

```powershell
$env:VCPKGRS_DYNAMIC = "1"
$env:VCPKG_ROOT = "C:\vcpkg"
& "$env:VCPKG_ROOT\vcpkg.exe" install "libheif[core,libde265]:x64-windows"
Copy-Item "$env:VCPKG_ROOT\installed\x64-windows\bin\*.dll" "src-tauri\resources\" -Force
npm run tauri build -- --bundles nsis
```

Output is written to `src-tauri/target/release/bundle/nsis/`.

## Project Structure

```text
heic-to-jpg/
├── .github/workflows/       # CI checks & Windows NSIS build (vcpkg + dumpbin)
├── src/                     # React 19 + TypeScript + Tailwind v4 (Hallmark Dose)
│   ├── components/          # DropZone, SettingsBar, QueueList, ActionBar, AboutDialog
│   ├── hooks/               # converterState.ts (pure helpers), useConverter.ts
│   ├── lib/tauri.ts         # Sole typed @tauri-apps/* IPC & plugin boundary
│   ├── tokens.css, base.css # Locked Hallmark Dose tokens & Floor rules
│   ├── App.tsx, App.test.tsx
├── src-tauri/               # Tauri v2 Rust backend
│   ├── capabilities/        # Least-privilege dialog:allow-open + opener reveal
│   ├── resources/           # LICENSES.md (+ CI-staged Windows DLLs, gitignored)
│   ├── src/commands/        # Thin async adapters (health.rs, convert.rs)
│   ├── src/core/            # Pure Rust engine (scanner, paths, decoder, exif, encoder, batch, libheif_decoder)
│   ├── tests/fixtures/      # Real 17x13 odd-width sample.heic integration fixture
│   └── tauri.conf.json      # Window & NSIS installer bundle config
├── design.md                # Locked design system rules
├── THIRD_PARTY_LICENSES.md  # Active licenses & LGPL-3.0 compliance checklist
└── scripts/verify.mjs       # Unified pass/fail gate
```

## License & Compliance

See [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md) and [src-tauri/resources/LICENSES.md](src-tauri/resources/LICENSES.md). `libheif` (`heif.dll`) and `libde265` (`libde265.dll`) are dynamically linked under **LGPL-3.0-or-later** without GPL `x265`.
