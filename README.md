<div align="center">

# HEIC to JPG

### **Stop paying to open or batch-convert iPhone photos on Windows & macOS.**

A tiny **4.6 MB** (Windows) / **4.1 MB** (macOS ARM64), **100% free**, **100% offline** HEIC-to-JPG converter built with **Rust & Tauri v2**.<br />
No paywalls. No "Go Pro" traps. No cloud uploads. Just drag, drop, done.

<p>
  <a href="https://github.com/hanssagita/heic-to-jpg/releases/latest">
    <img src="https://img.shields.io/badge/Download%20for%20Windows-4.6%20MB%20%C2%B7%20Free%20Forever-1f8a5b?style=for-the-badge&logo=windows&logoColor=white" alt="Download for Windows — 4.6 MB Free Forever" />
  </a>
  &nbsp;
  <a href="https://github.com/hanssagita/heic-to-jpg/releases/latest">
    <img src="https://img.shields.io/badge/Download%20for%20macOS%20ARM64-4.1%20MB%20%C2%B7%20Apple%20Silicon-0f172a?style=for-the-badge&logo=apple&logoColor=white" alt="Download for macOS Apple Silicon — 4.1 MB Free Forever" />
  </a>
</p>

<p>
  <a href="https://github.com/hanssagita/heic-to-jpg/releases/latest"><img src="https://img.shields.io/github/v/release/hanssagita/heic-to-jpg?label=release&color=1f8a5b" alt="Latest release" /></a>
  <a href="https://github.com/hanssagita/heic-to-jpg/releases"><img src="https://img.shields.io/github/downloads/hanssagita/heic-to-jpg/total?color=1f8a5b" alt="Total downloads" /></a>
  <img src="https://img.shields.io/badge/privacy-100%25%20offline-0f172a" alt="100% offline" />
  <img src="https://img.shields.io/badge/Windows-10%2F11%20x64%20(4.6%20MB)-0078d4" alt="Windows 10/11 x64" />
  <img src="https://img.shields.io/badge/macOS-Apple%20Silicon%20M1%E2%80%93M6%20(4.1%20MB)-0f172a" alt="macOS Apple Silicon M1–M6" />
  <a href="LICENSE"><img src="https://img.shields.io/github/license/hanssagita/heic-to-jpg?color=1f8a5b" alt="MIT License" /></a>
  <a href="https://github.com/hanssagita/heic-to-jpg/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/hanssagita/heic-to-jpg/ci.yml?branch=main&label=CI" alt="CI status" /></a>
</p>

<p>
  <a href="#how-to-use-in-3-steps">How to Use</a> &nbsp;·&nbsp;
  <a href="#why-people-switch">Compare</a> &nbsp;·&nbsp;
  <a href="#what-you-actually-get">Features</a> &nbsp;·&nbsp;
  <a href="#install-in-30-seconds">Install</a> &nbsp;·&nbsp;
  <a href="#verifiably-offline--zero-uploads-zero-tracking">Offline Proof</a> &nbsp;·&nbsp;
  <a href="#faq">FAQ</a>
</p>

<br />

<p align="center">
  <img src="docs/screenshots/demo-promo.gif" alt="HEIC to JPG v0.2.0 animated demo showing Windows and macOS ARM64 support, drag-and-drop batch conversion, and offline proof" width="860" />
</p>
<p align="center"><sub><strong>28-second overview:</strong> Drop single photos or nested folders &nbsp;·&nbsp; 4.6 MB Windows &amp; 4.1 MB macOS Apple Silicon &nbsp;·&nbsp; 100% offline &amp; free forever</sub></p>

</div>

---

## Built for Everyday iPhone → PC & Mac Moments

- **Job, school, or government upload rejected `.HEIC`?** Drop the photo in, convert to clean `.JPG`, upload right away.
- **Dumping a whole vacation folder from your iPhone?** It scans subfolders recursively and skips `.MOV` Live Photos, `.AAE` sidecars, `.JPG` files, and duplicates automatically.
- **Sharing photos from Mac to Windows or Android friends?** Convert batches with a real quality slider (`60%–100%`) instead of fighting Finder Quick Actions or watching Preview stall on large sets.
- **Converting private family photos or ID scans?** Turn Wi-Fi completely off — nothing ever leaves your computer.

---

## How to Use in 3 Steps

<p align="center">
  <img src="docs/screenshots/howto-walkthrough.gif" alt="Real v0.2.0 app walkthrough: clicking Add folder, adjusting Quality slider from 82% to 92%, clicking Convert, and revealing 6 saved JPG files" width="760" />
</p>
<p align="center"><sub>Real <strong>v0.2.0</strong> compiled UI walkthrough &nbsp;·&nbsp; Zero cloud calls &nbsp;·&nbsp; Originals never overwritten</sub></p>

1. **Add photos or a folder:** Drag and drop `.heic` / `.heif` files or click **Add folder** — nested folders work automatically, and non-HEIC files (`.MOV`, `.AAE`, `.JPG`) are skipped cleanly.
2. **Pick quality & destination:** Slide **Quality** (`60%–100%`, default `92%`, remembered locally) and save either next to the originals or inside a custom folder (preserving subfolder structure).
3. **Click Convert:** Watch live progress row by row, cancel or retry failed items anytime, then click **Show in folder** to open your clean `.jpg` files.

---

## Why People Switch

Tired of hitting a paywall just to view photos from your own iPhone? Or fighting clunky built-in Mac tools and ad-filled upload websites?

| Feature             | **HEIC to JPG (This App)** | Paid Desktop Apps  | macOS Preview / Quick Actions | Free Online Websites | Microsoft HEVC Codec |
| ------------------- | :------------------------: | :----------------: | :---------------------------: | :------------------: | :------------------: |
| **Price**           |      **Free forever**      |  `$9 – $30` / Pro  |             Free              |  Free (ads / caps)   | `$0.99` (per store)  |
| **Platform**        |  **Win x64 + Mac M1–M6**   |  Win / Mac varies  |          macOS only           |       Browser        |     Windows only     |
| **100% Offline**    | **Yes (0 network perms)**  |       Varies       |              Yes              |  **No (uploads!)**   |         Yes          |
| **Installer Size**  |    **4.6 MB / 4.1 MB**     |    50 – 200+ MB    |           Built-in            |         N/A          |   Store dependency   |
| **Quality Slider**  |  **Yes (60%–100% saved)**  |        Yes         |    **No** in Quick Actions    |        Rarely        |         N/A          |
| **Nested Folders**  |     **Unlimited free**     | Often locked (Pro) |  **No** (clutters originals)  |     Strict caps      |    Manual Save As    |
| **Large Batch RAM** | **Parallel capped engine** |       Varies       |   Preview hangs on big sets   |    Upload limits     |         N/A          |
| **Open Source**     |    **Yes (MIT + LGPL)**    |         No         |              No               |          No          |          No          |

---

## What You Actually Get

### Smooth batch conversion for single photos or entire folders

- **Fast multi-core engine:** Parallel Rust processing capped at `max(1, cores - 1)` so your computer stays responsive while converting big folders.
- **Photos look right the first time:** Preserves EXIF metadata (including `Date Taken`), normalizes orientation so portraits never turn sideways, and keeps embedded ICC color profiles (such as iPhone Display P3).
- **Safe, non-destructive saves:** Never overwrites originals (auto-renames `photo (1).jpg`, `photo (2).jpg`) and writes atomically via temp file + rename.
- **Full control:** Adjustable JPG quality slider (`60%–100%`, default `92%`, remembered locally), live progress, mid-batch `Cancel`, `Retry failed` / `Retry cancelled`, `Remove`, `Clear`, and one-click `Show in folder`.

### Ridiculously tiny — 4.6 MB on Windows, 4.1 MB on macOS, zero bloat

Built with native **Rust + Tauri v2** (using the OS WebView instead of shipping a second Chrome browser like Electron). On live `v0.2.0` GitHub Releases, the Windows installer is **4.59 MB (~4.6 MB)** and the macOS Apple Silicon `.dmg` is **4.15 MB (~4.1 MB)** — roughly 11–48× smaller than typical desktop converters.

### Verifiably offline — zero uploads, zero tracking

Turn your Wi-Fi off and it works identically. Even the built-in `About` dialog contains zero external links, and the Tauri capability manifest ([`src-tauri/capabilities/default.json`](src-tauri/capabilities/default.json)) grants **zero network permissions**. Read the full breakdown in [`SECURITY.md`](SECURITY.md).

<p align="center">
  <img src="docs/screenshots/v0-2-0-about-lgpl.jpg" alt="Offline v0.2.0 About dialog displaying version 0.2.0, offline guarantee, and dual Windows/macOS LGPL 3.0 open-source license notices" width="660" />
</p>

<details>
<summary><strong>View static screenshots (Windows &amp; cross-platform UI)</strong></summary>

<br />

<p align="center">
  <img src="docs/screenshots/v0-2-0-app-home.jpg" alt="HEIC to JPG v0.2.0 cross-platform home screen showing drag-and-drop area, quality slider, and destination controls" width="52%" />
  &nbsp;
  <img src="docs/screenshots/app-home.jpg" alt="HEIC to JPG running natively on Windows 10/11" width="44%" />
</p>
<p align="center"><sub>Left: <strong>v0.2.0</strong> cross-platform UI (rendered from built frontend) &nbsp;·&nbsp; Right: Live on <strong>Windows 10/11</strong></sub></p>

<p align="center">
  <img src="docs/screenshots/batch-queue.jpg" alt="HEIC to JPG active batch queue with multiple iPhone HEIC photos ready to convert" width="680" />
</p>

<p align="center">
  <img src="docs/screenshots/installer-size-4-6mb.jpg" alt="Windows installer file HEIC to JPG_0.1.0_x64-setup.exe showing 4,703 KB size (v0.1.0 reference)" width="760" />
</p>
<p align="center"><sub>Reference Windows Explorer screenshot from <code>v0.1.0</code> (<code>4,703 KB</code>). Live <code>v0.2.0</code> release sizes: Windows <strong>4.59 MB</strong> · macOS ARM64 <strong>4.15 MB</strong>.</sub></p>

</details>

---

## Install in 30 Seconds

### Windows 10/11 (64-bit)

1. Click **[Download Latest Release](https://github.com/hanssagita/heic-to-jpg/releases/latest)** and download `HEIC.to.JPG_0.2.0_x64-setup.exe` (**no GitHub account required**).
2. Run the installer. It installs in current-user mode with **no administrator prompt**.
3. If Windows SmartScreen appears, click **More info → Run anyway** (why? see below).

Verify integrity in PowerShell (optional):

```powershell
Get-FileHash ".\HEIC.to.JPG_0.2.0_x64-setup.exe" -Algorithm SHA256
```

> **Important:** Keep `heif.dll`, `libde265.dll`, and `LICENSES.md` in the same folder as `heic-to-jpg.exe` (the installer places them there automatically for LGPL-3.0 compliance).

### macOS Apple Silicon (M1–M6, macOS 12+)

1. Click **[Download Latest Release](https://github.com/hanssagita/heic-to-jpg/releases/latest)** and download `HEIC.to.JPG_0.2.0_aarch64.dmg` (**Apple Silicon only — Intel Macs are not supported**).
2. Open the `.dmg` and drag **HEIC to JPG** into **Applications**.
3. First launch (ad-hoc signed open-source app): if macOS Gatekeeper blocks opening, open **System Settings → Privacy & Security → Open Anyway**, **or** clear the download quarantine flag in Terminal:

```bash
xattr -cr "/Applications/HEIC to JPG.app"
```

Verify integrity in Terminal (optional):

```bash
shasum -a 256 "HEIC.to.JPG_0.2.0_aarch64.dmg"
```

Match either output hash against `SHA256SUMS.txt` on the same Release page.

---

## FAQ

**Why is it completely free?**
Opening photos from your own phone shouldn't cost a subscription. This is an open-source MIT project built to stay free, clean, and ad-free.

**Do I need to buy Microsoft's `$0.99` HEVC Video Extension?**
No. It bundles dynamically linked open-source `libheif` and `libde265` decoders, so it works out of the box on clean Windows 10/11 PCs.

**Why do Windows SmartScreen or macOS Gatekeeper show a warning?**
Paid Windows EV certificates (`$200–$500/yr`) and Apple Developer ID certificates (`$99/yr`) aren't used yet on this free open-source project. Both OSes warn on unsigned/ad-hoc-signed apps downloaded from GitHub. You can inspect every line of code, verify `SHA256SUMS.txt`, or build it yourself via GitHub Actions.

**Does it ever upload my photos?**
Never. There are no HTTP clients, analytics SDKs, update checkers, or network permissions anywhere in the app. See [`SECURITY.md`](SECURITY.md).

**Will it overwrite or delete my original HEIC photos?**
No. Originals are never modified or deleted. Name conflicts automatically become `photo (1).jpg`, `photo (2).jpg`.

**Which Macs are supported? What about Linux?**
All **Apple Silicon Macs (M1–M6, ARM64)** running macOS 12 Monterey or later are supported via the standalone `.dmg` (no Homebrew required). **Intel Macs (`x86_64`)** are intentionally not built. Linux packaging is not planned yet, though community PRs are welcome.

---

## For Developers & Contributors

<details>
<summary><strong>Click to expand prerequisites, quick start, tests, and local Windows & macOS builds</strong></summary>

### Prerequisites

- **Node.js** 20+ (LTS) and `npm`
- **Rust** stable toolchain via [`rustup`](https://rustup.rs/) (`rust-version = "1.94"`)
- **Native `libheif` (dynamic):**
  - **macOS (dev):** `brew install libheif` (uses `pkg-config` automatically)
  - **Windows:** Visual Studio Build Tools (C++ workload) + WebView2 + `vcpkg install "libheif[core,libde265]:x64-windows"` with `VCPKGRS_DYNAMIC=1` and `VCPKG_ROOT` set (avoid default features to exclude GPL `x265`)

> **macOS note:** If Homebrew `rust` shadows `~/.cargo/bin`, prefix cargo commands with `PATH="$HOME/.cargo/bin:$PATH"`.

### Quick Start

```bash
npm install
npm run tauri dev
```

### Verification Gate

```bash
# Full gate (build, typecheck, lint, format, Hallmark design lint, Vitest, rustfmt, clippy, cargo test, diff budget)
npm run verify

# CI frontend checks only
npm run check
```

UI work follows [`design.md`](design.md) (Hallmark theme "Dose") and `src/tokens.css`.

### Build macOS Apple Silicon `.dmg` Locally

```bash
# 1. Build minimal LGPL-only libde265 + libheif (zero GPL x265, zero Homebrew leaks)
bash scripts/build-macos-libheif.sh

# 2. Bundle ad-hoc signed ARM64 .dmg
PKG_CONFIG_LIBDIR="$PWD/src-tauri/macos-deps/lib/pkgconfig" PKG_CONFIG_PATH="" \
  npm run tauri build -- --target aarch64-apple-darwin --bundles dmg

# 3. Verify LC_RPATH, otool -L, LICENSES.md, and codesign
bash scripts/verify-macos-bundle.sh "src-tauri/target/aarch64-apple-darwin/release/bundle/dmg/HEIC to JPG_0.2.0_aarch64.dmg"
```

### Build Windows NSIS Installer Locally

```powershell
$env:VCPKGRS_DYNAMIC = "1"
$env:VCPKG_ROOT = "C:\vcpkg"
& "$env:VCPKG_ROOT\vcpkg.exe" install "libheif[core,libde265]:x64-windows"
Copy-Item "$env:VCPKG_ROOT\installed\x64-windows\bin\*.dll" "src-tauri\resources\" -Force
npm run tauri build -- --bundles nsis
```

### Project Structure

```text
heic-to-jpg/
├── .github/                 # CI, Release automation, Issue & PR templates
├── docs/                    # architecture.md, screenshots/, social-preview.png
├── src/                     # React 19 + TypeScript + Tailwind v4 (Hallmark Dose)
│   ├── components/          # DropZone, SettingsBar, QueueList, ActionBar, AboutDialog
│   ├── hooks/               # converterState.ts (pure helpers), useConverter.ts
│   ├── lib/tauri.ts         # Sole typed @tauri-apps/* IPC & plugin boundary
│   └── tokens.css, base.css # Locked Hallmark Dose tokens & Floor rules
├── src-tauri/               # Tauri v2 Rust backend
│   ├── capabilities/        # Least-privilege permissions (zero network)
│   ├── resources/           # LICENSES.md (+ CI-staged Windows DLLs, gitignored)
│   ├── src/commands/        # Thin async adapters (health.rs, convert.rs)
│   ├── src/core/            # Pure Rust engine (scanner, paths, decoder, exif, encoder, batch, libheif_decoder)
│   └── tests/fixtures/      # Real 17x13 odd-width sample.heic integration fixture
└── scripts/verify.mjs       # Unified pass/fail gate
```

</details>

---

## Contributing & License

- **Contributions welcome!** See [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`CHANGELOG.md`](CHANGELOG.md).
- **Security & privacy:** See [`SECURITY.md`](SECURITY.md).
- **License:** Application source code is licensed under the **[MIT License](LICENSE)**.
- **Third-party libraries:** `libheif` (`heif.dll` / `libheif.1.dylib`) and `libde265` (`libde265.dll` / `libde265.0.dylib`) are dynamically linked under **LGPL-3.0-or-later** without GPL `x265`. See [`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md) and [`src-tauri/resources/LICENSES.md`](src-tauri/resources/LICENSES.md).

<div align="center">
  <br />
  <strong>Saved you from a paywall or a sketchy upload site? Give the repo a ⭐ so more people find it.</strong>
</div>
