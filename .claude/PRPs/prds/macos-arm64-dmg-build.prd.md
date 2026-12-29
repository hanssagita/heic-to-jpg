# HEIC to JPG — macOS Apple Silicon (ARM64) `.dmg` Build & Release

## Problem Statement

Mac and iPhone users who need to share photos with friends, colleagues, or portals outside the Apple ecosystem (Windows PCs, Android phones, web forms) frequently hit friction converting `.heic`/`.heif` photos into `.jpg` in bulk. Built-in macOS tools either lack batch quality and folder controls (Finder Quick Actions dumps JPGs directly into original folders with fixed presets), hang on large batches (Preview loads every image into RAM), or require Terminal commands (`sips`), while third-party macOS batch converters are commonly paid, freemium, slow, or closed-source. Because `heic-to-jpg` is already built on cross-platform **Tauri v2 + React 19 + Rust** with zero Windows-only core logic, shipping a native **Apple Silicon (M1–M6 / `aarch64-apple-darwin`) `.dmg`** extends our free, tiny, 100% offline batch converter to macOS users at near-zero ongoing maintenance cost.

## Evidence

- **User pain confirmed (owner discovery)**: Mac + iPhone users struggle to share `.heic` photos with Windows and Android recipients, find one-by-one conversion painful and time-consuming, and avoid existing Mac converters because they are paid or slow.
- **Native macOS tool gaps (market research)**:
  - **Finder Quick Actions → Convert Image**: No granular JPEG quality slider (Apple default compression only), no recursive nested folder mirroring, and outputs converted JPGs directly beside original HEIC files (cluttering source folders).
  - **Preview (Export Selected Images)**: Loads all selected high-res HEICs into memory simultaneously, causing stuttering or hangs on dozens/hundreds of photos, with no folder-tree preservation or collision-safe batch queue.
  - **Terminal `sips`**: Fast and free, but CLI-only — inaccessible to non-technical Mac users.
  - **Third-party macOS apps**: Paid/freemium utilities (e.g., Smol `$29`, BatchPhoto, Permute, Mac App Store converters) paywall batch workflows; free alternatives like iMazing HEIC Converter are closed-source without verifiable offline manifests or CI-generated checksums.
- **High codebase readiness verified in repo**:
  - `src-tauri/src/` contains zero Windows-only conversion logic (`src-tauri/src/main.rs:2` only has `#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]`, which is a no-op on macOS).
  - `src-tauri/src/commands/health.rs:16` already exposes `targetOs: std::env::consts::OS`.
  - `tauri-plugin-dialog` and `tauri-plugin-opener` (`reveal_item_in_dir`) natively open macOS dialogs and reveal saved files in Finder.
  - `src-tauri/icons/icon.icns` already exists and is configured in `src-tauri/tauri.conf.json:31-37`.
- **Critical LGPL/GPL licensing trap discovered locally (`otool -L`)**: Running `otool -L /opt/homebrew/opt/libheif/lib/libheif.dylib` on macOS ARM64 shows Homebrew's default `libheif` dynamically links `/opt/homebrew/opt/x265/lib/libx265.224.dylib` (**GPL**), `libaom.3.dylib`, and `libsharpyuv.0.dylib`. Shipping Homebrew's `libheif` would violate this repo's LGPL-3.0-only / zero-`x265` policy and bloat the `.dmg`.
- **Distribution constraint confirmed by owner**: Releases are published directly on GitHub Releases as `.dmg` files only (no Mac App Store, no `$99/yr` Apple Developer ID notarization). Per Tauri v2 documentation, Apple Silicon requires **ad-hoc code signing (`"signingIdentity": "-"`)** so macOS does not report downloaded bundles as damaged, paired with clear Gatekeeper instructions (*Privacy & Security → Open Anyway* or `xattr -cr`) and `SHA256SUMS.txt` verification.
- *Assumption — needs validation post-launch*: Mac users on Apple Silicon (M1–M6) will adopt an ad-hoc signed, open-source `.dmg` when paired with transparent SHA-256 checksums, zero-network verification, and clear 2-step Gatekeeper instructions.

## Proposed Solution

Extend `heic-to-jpg` to produce, verify, and publish a standalone **Apple Silicon (`aarch64-apple-darwin`) `.dmg`** installer alongside the existing Windows NSIS `.exe` installer—preserving every core product guarantee (100% free, 100% offline, tiny footprint, dynamically linked LGPL-3.0 `libheif` + `libde265` with zero GPL `x265`). Specifically:

1. **Minimal LGPL-only macOS `libheif` + `libde265` build pipeline**: Add a reproducible CMake build script that compiles pinned upstream `libde265` + `libheif` release tarballs for `arm64` (`MACOSX_DEPLOYMENT_TARGET=12.0`, `CMAKE_INSTALL_NAME_DIR=@rpath`, `-DWITH_DE265=ON`, `-DWITH_X265=OFF`, and all unrelated encoders/decoders disabled), verified via `otool -L` to ensure zero GPL `x265` and zero `/opt/homebrew` absolute paths.
2. **Tauri v2 macOS `.dmg` bundling & ad-hoc signing**: Add `src-tauri/tauri.macos.conf.json` to bundle `libheif` and `libde265` `.dylib`s into `HEIC to JPG.app/Contents/Frameworks/`, target macOS `12.0+` (covering all M1–M6 Apple Silicon Macs), apply ad-hoc signing (`"-"`), and enforce automated `otool -L` + `codesign --verify --deep --strict` verification.
3. **Cross-platform CI & unified multi-OS GitHub Release workflow**: Add an Apple Silicon `backend-macos` job to `.github/workflows/ci.yml`, and upgrade the release workflow to run `build-windows` (`windows-latest`) and `build-macos-arm64` (`macos-latest`) in parallel before a single `publish-release` job merges both checksums into one `SHA256SUMS.txt` and publishes both installers atomically on `v*` tags (eliminating release race conditions and checksum overwrites).
4. **OS-accurate UI copy, LGPL notices & macOS documentation**: Update Windows-specific strings (`"this PC"`, `heif.dll`-only notices) in the UI and `LICENSES.md` so both Windows and macOS users see accurate copy, and update `README.md` and `SECURITY.md` with a macOS Apple Silicon download CTA, `shasum -a 256` verification, and clear Gatekeeper first-launch instructions.
5. **Local Apple Silicon smoke test & `v0.2.0` public release**: Smoke-test the built `.dmg` end-to-end on real Apple Silicon hardware and publish `v0.2.0` with both Windows x64 `.exe` and macOS ARM64 `.dmg`.

## Key Hypothesis

We believe **shipping a tiny, 100% offline, zero-GPL Apple Silicon `.dmg` built and verified automatically in GitHub Actions alongside our Windows installer** will **eliminate slow, paid, or clunky batch HEIC-to-JPG conversion** for **Mac + iPhone users sharing photos with Windows and Android recipients**.
We'll know we're right when **the ARM64 `.dmg` builds cleanly in CI with verified dynamic LGPL linkage, runs bug-free across M-series Apple Silicon Macs (M1–M6) on single photos and nested folders, and achieves steady macOS `.dmg` downloads alongside Windows on GitHub Releases (`v0.2.0+`) with zero platform-specific crash/linkage bugs reported**.

## What We're NOT Building

- **Intel Mac (`x86_64-apple-darwin`) or Universal binaries** — Explicitly excluded by owner; focusing on Apple Silicon (`aarch64-apple-darwin`, M1–M6) keeps build times fast, `.dmg` size tiny, and QA focused.
- **Mac App Store distribution or `$99/yr` Apple Developer ID signing & notarization** — Explicitly out of scope; distribution is direct via GitHub Releases with ad-hoc signing (`"-"`), `SHA256SUMS.txt`, and transparent Gatekeeper instructions (mirroring Windows SmartScreen).
- **Homebrew Cask / `brew install --cask` tap** — Deferred until after `v0.2.0` `.dmg` adoption and URL stability are validated.
- **Custom styled DMG background artwork** — Deferred as nice-to-have; Tauri's standard clean `.dmg` drag-to-Applications layout is sufficient for MVP.
- **Linux packages (`.AppImage` / `.deb` / `.rpm`)** — Out of scope for this PRD.
- **New image processing features (PNG/WebP, resizing, watermarking, metadata stripping)** — Out of scope; macOS ships feature parity with the existing Windows converter.

## Success Metrics

| Metric | Target | How Measured |
| --- | --- | --- |
| Apple Silicon compatibility | Runs cleanly on macOS 12+ Apple Silicon (M1–M6 / `aarch64`) | Local M-series smoke test + GitHub `macos-latest` ARM64 CI build |
| LGPL-3.0 / zero-GPL compliance | `0` references to `x265`, `aom`, or `/opt/homebrew` in app binary or bundled `.dylib`s; dynamic `@rpath` linkage to `libheif` + `libde265` | Automated `scripts/verify-macos-bundle.sh` (`otool -L`) in CI |
| Code signature integrity | Ad-hoc signature passes strict deep verification on `.app` + nested `.dylib`s | Automated `codesign --verify --deep --strict` in CI |
| Installer footprint | Tiny standalone `.dmg` target `< 10 MB` (aiming ~5–7 MB) | Measured on final `v0.2.0` GitHub Release `.dmg` asset |
| Feature parity & zero regressions | 100% pass on `npm run verify`, Windows CI, macOS CI, and all core conversion scenarios (single, nested folder, EXIF/orientation/Display P3 ICC, collision rename, Cancel/Retry, Finder reveal) | CI pass status + manual Apple Silicon smoke-test checklist |
| Release pipeline atomicity | Single `v0.2.0` GitHub Release contains `.exe`, `.dmg`, and combined `SHA256SUMS.txt` with both hashes | Verified on live GitHub Release page & `shasum -a 256 -c` |

## Open Questions

- [ ] **macOS screenshots in `README.md`**: Keep existing Windows screenshots for `v0.2.0` (UI is identical Hallmark `Dose`) or capture a macOS screenshot later? *(Default: keep existing screenshots for `v0.2.0`; optional macOS screenshot follow-up.)*
- [ ] **Pinned `libde265` & `libheif` tarball versions**: Confirm exact latest stable upstream release tags + SHA-256 hashes (e.g., `libde265 v1.0.15` / `v1.0.16` and `libheif v1.19.x` compatible with `libheif-rs = "3"` `features = ["v1_17"]`) during Phase 2 planning.
- [ ] **Workflow filename stability**: Keeping `.github/workflows/build-windows.yml` vs renaming to `.github/workflows/release.yml` — check whether any external links or badges point to `build-windows.yml` (`SECURITY.md:14` and `README.md` reference `ci.yml` / `build-windows.yml`; update all references atomically in Phase 3/4).
- [ ] **Human approval gates (`AGENTS.md`)**: Phases 2, 3, and 5 touch protected files (`src-tauri/tauri.conf.json` / `src-tauri/tauri.macos.conf.json`, `.github/workflows/`, and git commit/push/tag). Explicit owner confirmation will be requested before each protected change.

---

## Users & Context

**Primary User**
- **Who**: Everyday Mac (Apple Silicon M1–M6) + iPhone/iPad user sharing photo albums with family, coworkers, or clients on Windows/Android, or uploading photos to websites/forms that reject `.heic`.
- **Current behavior**: Either exports images one-by-one in Preview, suffers cluttered folders and uncontrollable compression in Finder Quick Actions, or avoids paid/slow Mac App Store converters and sketchy online upload sites.
- **Trigger**: Needs to send a batch of 10–500 iPhone `.heic` photos (often nested inside folders mixed with `.MOV` Live Photos) to a Windows/Android user or web portal right now.
- **Success state**: Downloads the tiny `.dmg` from GitHub Releases, drags `HEIC to JPG` to Applications, drops a folder of photos, picks quality and output folder, clicks Convert, and gets clean, upright, Display P3 `.jpg` files in seconds—100% offline and free.

**Job to Be Done**
When **I need to share batches of iPhone HEIC photos from my Mac with Windows or Android users**, I want to **drag-and-drop entire folders into a fast, free, offline macOS app with quality and destination controls**, so I can **deliver compatible JPGs in seconds without paying, uploading private photos, or cluttering my originals**.

**Non-Users**
- **Intel Mac (`x86_64`) users** — Explicitly out of scope; Apple Silicon ARM64 only.
- **CLI/power users happy with `sips`, `heif-convert`, or ImageMagick** — They already have fast terminal scripts and don't need a GUI.
- **Professional photographers needing RAW conversion, pixel resizing, watermarking, or batch renaming** — Out of scope; `heic-to-jpg` stays laser-focused on simple, lossless-metadata HEIC-to-JPG conversion.

---

## Solution Detail

### Core Capabilities (MoSCoW)

| Priority | Capability | Rationale |
| --- | --- | --- |
| Must | Minimal LGPL-only `libde265` + `libheif` ARM64 CMake build script (zero `x265`) | Homebrew `libheif` links GPL `x265` and `libaom`; clean source build guarantees LGPL-3.0 compliance and tiny `.dmg` size |
| Must | Tauri v2 macOS ARM64 `.dmg` bundling with `@rpath` `.dylib`s & ad-hoc signing (`"-"`) | Required for standalone execution on any Apple Silicon Mac without Homebrew installed |
| Must | Automated `otool -L` + `codesign --verify --deep --strict` verification script | Mirrors Windows `dumpbin /DEPENDENTS` gate; prevents broken `/opt/homebrew` paths or accidental GPL linkage |
| Must | Unified GitHub Actions release pipeline (Windows NSIS + macOS ARM64 DMG + single `SHA256SUMS.txt`) | Eliminates release creation races and publishes both platforms atomically on `v*` tags |
| Must | `backend-macos` job in `.github/workflows/ci.yml` | Catches macOS compilation, Clippy, or real-HEIC decoding regressions on every PR |
| Must | OS-accurate UI copy (`DropZone`, `AboutDialog`) + dual-OS `LICENSES.md` / `THIRD_PARTY_LICENSES.md` | Mac users should not see `"this PC"` or Windows-only `.dll` notices |
| Must | Updated `README.md` & `SECURITY.md` with macOS Download CTA, Gatekeeper guide, and `shasum -a 256` | Prevents Gatekeeper drop-off for unsigned GitHub `.dmg` downloads |
| Should | Dynamic app version display in `AboutDialog.tsx` (matching `Cargo.toml`/`tauri.conf.json`) | Prevents version string drift during `v0.2.0` and future releases |
| Could | macOS-native app screenshot in `README.md` | Nice visual confirmation for Mac visitors, not blocking `v0.2.0` |
| Won't | Intel `x86_64` build, Apple Developer ID notarization, Mac App Store, Homebrew Cask | Explicitly deferred / out of scope per owner constraints |

### MVP Scope

The minimum release that validates macOS Apple Silicon support:
- Standalone `HEIC.to.JPG_0.2.0_aarch64.dmg` built in GitHub Actions on `macos-latest` with minimal dynamically linked `libheif` + `libde265` (zero `x265`), ad-hoc signed, verified by `otool -L` and `codesign`.
- Published in the `v0.2.0` GitHub Release alongside `HEIC.to.JPG_0.2.0_x64-setup.exe` and a combined `SHA256SUMS.txt`.
- Verified end-to-end on real Apple Silicon hardware (drag-drop single/folder, EXIF + orientation + Display P3 ICC, collision rename, Cancel/Retry, Finder reveal, offline mode, About dialog).
- Documented in `README.md` and `SECURITY.md` with clear Gatekeeper and SHA-256 steps.

### User Flow

1. Mac user lands on `github.com/hanssagita/heic-to-jpg` and clicks **Download for macOS (Apple Silicon)** → lands on Latest Release.
2. Downloads `HEIC.to.JPG_0.2.0_aarch64.dmg` (optional: verifies with `shasum -a 256`).
3. Opens `.dmg`, drags **HEIC to JPG** into **Applications**.
4. First launch: macOS Gatekeeper prompts for unsigned open-source app → user opens **System Settings → Privacy & Security → Open Anyway** (or runs `xattr -cr "/Applications/HEIC to JPG.app"`).
5. Drops HEIC photos or nested iPhone folders → adjusts quality (`60–100%`) / output folder → clicks **Convert** → clicks **Show in folder** to open Finder directly at saved `.jpg`s.

---

## Technical Approach

**Feasibility**: **HIGH**

**Architecture Notes**
- **Rust core (`src-tauri/src/`)**: Zero platform-specific code changes required. `LibHeifDecoder` uses `libheif-rs = { version = "3", default-features = false, features = ["v1_17"] }` which discovers `libheif` via `pkg-config` on macOS (`PKG_CONFIG_PATH`).
- **Platform-specific Tauri config**: Tauri v2 natively merges `src-tauri/tauri.macos.conf.json` on macOS builds while ignoring it on Windows. This isolates:
  - `bundle.targets`: `["dmg"]`
  - `bundle.macOS.minimumSystemVersion`: `"12.0"` (covers all M1–M6 Macs and aligns with Tauri v2 ARM64 recommendation)
  - `bundle.macOS.signingIdentity`: `"-"` (ad-hoc signing required on Apple Silicon)
  - `bundle.macOS.frameworks`: staged `libheif.*.dylib` and `libde265.*.dylib` copied into `Contents/Frameworks/`
- **Dynamic library linkage (`@rpath`)**:
  - Build `libde265` and `libheif` with `-DCMAKE_OSX_ARCHITECTURES=arm64 -DCMAKE_OSX_DEPLOYMENT_TARGET=12.0 -DCMAKE_INSTALL_NAME_DIR=@rpath` and all non-LGPL/unused codecs disabled (`-DWITH_DE265=ON -DWITH_X265=OFF -DWITH_AOM_DECODER=OFF -DWITH_AOM_ENCODER=OFF -DWITH_RAV1E=OFF -DWITH_DAV1D=OFF -DWITH_SvtEnc=OFF -DWITH_LIBSHARPYUV=OFF -DWITH_JPEG_DECODER=OFF -DWITH_JPEG_ENCODER=OFF -DWITH_OpenJPEG_DECODER=OFF -DWITH_OpenJPEG_ENCODER=OFF -DWITH_EXAMPLES=OFF`).
  - Ensure Rust final executable has `@executable_path/../Frameworks` in its `LC_RPATH` (via `RUSTFLAGS="-C link-arg=-Wl,-rpath,@executable_path/../Frameworks"` or `src-tauri/build.rs` `#[cfg(target_os = "macos")]` emitting `cargo:rustc-link-arg=-Wl,-rpath,@executable_path/../Frameworks` — putting it in `build.rs` works automatically for both local builds and CI!).
  - Tauri bundles files listed in `bundle.macOS.frameworks` into `Contents/Frameworks/` and re-signs the `.app` with `signingIdentity: "-"`. `scripts/verify-macos-bundle.sh` asserts exact `otool -L` paths (only `@rpath/libheif*.dylib`, `@rpath/libde265*.dylib`, and `/usr/lib/*` or `/System/Library/*`), zero `x265`/`aom`/Homebrew paths, `LICENSES.md` in `Contents/Resources/`, and `codesign --verify --deep --strict`.
- **Unified multi-OS release pipeline**:
  - Replace single-OS release publishing inside `build-windows.yml` with a 3-job workflow (`build-windows` + `build-macos-arm64` → `publish-release` on `refs/tags/v*`).
  - Each build job uploads its installer and per-OS checksum fragment (`SHA256SUMS-windows.txt`, `SHA256SUMS-macos.txt`); `publish-release` concatenates them (sorted, LF-terminated ASCII) into a single `SHA256SUMS.txt` and calls `gh release create` / `gh release upload --clobber` once, using normalized GitHub asset names (`space → dot`).

**Technical Risks**

| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Accidental linking against system Homebrew `libheif` (which pulls GPL `x265` and hardcodes `/opt/homebrew`) | High | Force `PKG_CONFIG_LIBDIR` (not just `PKG_CONFIG_PATH`) to our minimal CMake prefix during macOS build; fail CI immediately in `verify-macos-bundle.sh` if `otool -L` shows `/opt/homebrew`, `/usr/local`, `x265`, or `aom` |
| Missing `LC_RPATH` or broken `.dylib` install name causing crash on launch on a Mac without Homebrew | Medium | Set `CMAKE_INSTALL_NAME_DIR=@rpath` at CMake build time, add `-Wl,-rpath,@executable_path/../Frameworks` via `src-tauri/build.rs`, verify via `otool -l` & `otool -L`, and smoke-test app with Homebrew temporarily shadowed/unreferenced |
| macOS Sequoia/Tahoe Gatekeeper blocking ad-hoc signed `.dmg` ("App cannot be opened" or "damaged") | High | Enable Tauri ad-hoc `signingIdentity: "-"` (prevents "damaged" error on Apple Silicon), verify `codesign --verify --deep --strict` in CI, and provide crystal-clear 2-step Privacy & Security + `xattr -cr` instructions in `README.md`, `SECURITY.md`, and Release notes |
| Windows build breakage from macOS `tauri.conf.json` edits | Medium | Isolate all macOS bundle/framework config inside `src-tauri/tauri.macos.conf.json`; keep `src-tauri/tauri.conf.json` Windows-safe and verify both `windows-latest` and `macos-latest` in CI |
| Concurrent Windows + macOS release jobs racing on `gh release` or clobbering `SHA256SUMS.txt` | High (if split) | Use a single unified release workflow where `publish-release` runs once with `needs: [build-windows, build-macos-arm64]` |
| Tauri `.dmg` creation flake on headless macOS CI (`hdiutil` busy resource error) | Medium | Known macOS CI quirk; add retry logic or `CI=true` / Tauri bundler flags if `hdiutil` hits transient resource busy errors |

---

## Implementation Phases

<!--
  STATUS: pending | in-progress | complete
  PARALLEL: phases that can run concurrently (e.g., "with 2" or "-")
  DEPENDS: phases that must complete first (e.g., "1, 2" or "-")
  PRP: link to generated plan file once created
-->

| # | Phase | Description | Status | Parallel | Depends | PRP Plan |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Cross-Platform UI Copy & LGPL Notices | Remove Windows-only UI wording (`this PC`, `heif.dll`-only) and update bundled `LICENSES.md` + `THIRD_PARTY_LICENSES.md` for Windows + macOS | complete | with 2 | - | `.claude/PRPs/reports/cross-platform-ui-copy-and-lgpl-notices-report.md` |
| 2 | Minimal LGPL `libheif` Build & macOS ARM64 `.dmg` Bundling | Add pinned zero-`x265` CMake build script, `build.rs` `@rpath`, `tauri.macos.conf.json`, and `otool`/`codesign` bundle verifier; build & verify `.dmg` locally | complete | with 1 | - | `.claude/PRPs/reports/minimal-lgpl-libheif-and-macos-dmg-report.md` |
| 3 | macOS CI & Unified Multi-OS GitHub Release Workflow | Add `backend-macos` to `ci.yml` and upgrade release workflow to parallel Windows + macOS ARM64 builds + single `publish-release` with combined `SHA256SUMS.txt` | complete | - | 1, 2 | `.claude/PRPs/reports/macos-ci-and-unified-release-workflow-report.md` |
| 4 | README, Security & Developer Docs Update | Add macOS Apple Silicon Download CTA, Gatekeeper + `shasum -a 256` guide, updated FAQ, `SECURITY.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, and `.ai-context/` | complete | - | 3 | `.claude/PRPs/reports/readme-security-and-developer-docs-update-report.md` |
| 5 | `v0.2.0` Bump, Apple Silicon Smoke Test & Public Release | Bump version to `0.2.0`, smoke-test `.dmg` end-to-end on Apple Silicon Mac, push `main` + `v0.2.0` tag, and verify live dual-OS GitHub Release | complete | - | 4 | `.claude/PRPs/reports/v0-2-0-bump-and-apple-silicon-verification-report.md` |

### Phase Details

**Phase 1: Cross-Platform UI Copy & LGPL Notices**
- **Goal**: Make all in-app copy and bundled license notices accurate on both Windows and macOS without changing design tokens or breaking existing behavior.
- **Scope**:
  - Update `src/components/DropZone.tsx:67` (`"Everything stays on your computer."`) and `src/components/AboutDialog.tsx:80,86` (computer-neutral offline statement + Windows `.dll` / macOS `.dylib` LGPL notice; optionally wire version from `health_check` or keep cleanly synced).
  - Update `src/App.test.tsx` assertions to cover updated copy.
  - Update `src-tauri/resources/LICENSES.md` and `THIRD_PARTY_LICENSES.md` to document both Windows (`heif.dll`, `libde265.dll`) and macOS (`libheif.*.dylib`, `libde265.*.dylib` inside `Contents/Frameworks/`).
- **Success signal**: `npm run verify` exits `0` with all frontend + backend tests green.

**Phase 2: Minimal LGPL `libheif` Build & macOS ARM64 `.dmg` Bundling**
- **Goal**: Produce a self-contained, zero-GPL, ad-hoc signed Apple Silicon `.dmg` locally that runs without Homebrew.
- **Scope**:
  - Add `scripts/build-macos-libheif.sh` to fetch SHA-256-verified pinned `libde265` and `libheif` tarballs and compile minimal ARM64 dynamic `.dylib`s (`MACOSX_DEPLOYMENT_TARGET=12.0`, `@rpath`, `-DWITH_DE265=ON -DWITH_X265=OFF`, other codecs OFF) into a gitignored staging directory (`src-tauri/macos-deps/`).
  - Update `src-tauri/build.rs` (macOS-only `#[cfg(target_os = "macos")]`) to emit `cargo:rustc-link-arg=-Wl,-rpath,@executable_path/../Frameworks`.
  - Add `src-tauri/tauri.macos.conf.json` (`targets: ["dmg"]`, `minimumSystemVersion: "12.0"`, `signingIdentity: "-"`, `frameworks` referencing staged `.dylib`s) and gitignore staged `.dylib`s (with human approval per `AGENTS.md`).
  - Add `scripts/verify-macos-bundle.sh` enforcing `otool -L` (only `@rpath` + macOS system libs, zero `x265`/`aom`/Homebrew), `LICENSES.md` presence in `Contents/Resources/`, and `codesign --verify --deep --strict`.
- **Success signal**: Local `scripts/build-macos-libheif.sh` + `PKG_CONFIG_LIBDIR=... npm run tauri build -- --target aarch64-apple-darwin --bundles dmg` produces `*.dmg` (`< 10 MB`) and `scripts/verify-macos-bundle.sh` exits `0`.

**Phase 3: macOS CI & Unified Multi-OS GitHub Release Workflow**
- **Goal**: Automate macOS PR testing and atomic dual-platform (Windows x64 + macOS ARM64) GitHub Releases with a single combined `SHA256SUMS.txt`.
- **Scope** *(requires human approval per `AGENTS.md`)*:
  - Add `backend-macos` (`macos-latest`) job to `.github/workflows/ci.yml` with cached minimal LGPL `libheif`/`libde265` running `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings`, and `cargo test`.
  - Evolve `.github/workflows/build-windows.yml` (or unify into `.github/workflows/build-release.yml` while updating doc links) with parallel `build-windows` + `build-macos-arm64` jobs and a tag-gated `publish-release` job (`needs: [build-windows, build-macos-arm64]`) that merges `SHA256SUMS.txt` and publishes both installers + Windows SmartScreen & macOS Gatekeeper notes.
- **Success signal**: YAML lints cleanly; on push/workflow_dispatch, both Windows and macOS jobs succeed and upload verified installer + checksum artifacts.

**Phase 4: README, Security & Developer Docs Update**
- **Goal**: Give macOS users the same high-trust, low-friction 30-second download and verification experience as Windows users.
- **Scope**:
  - Update `README.md` with dual Download CTAs (Windows x64 + macOS Apple Silicon), updated platform badges, 30-second macOS install + Gatekeeper (*Privacy & Security → Open Anyway* + `xattr -cr`) + `shasum -a 256` verification guide, updated comparison/FAQ.
  - Update `SECURITY.md` with macOS `shasum -a 256`, ad-hoc signing/Gatekeeper explanation, and `otool -L` + `codesign` CI verification notes.
  - Update `CONTRIBUTING.md`, `CHANGELOG.md`, `docs/architecture.md`, and `.ai-context/` notes.
- **Success signal**: All relative links resolve cleanly, Prettier + `npm run verify` pass, and a non-technical Mac user can follow the install steps without ambiguity.

**Phase 5: `v0.2.0` Bump, Apple Silicon Smoke Test & Public Release**
- **Goal**: Confirm real-device Apple Silicon quality and launch public `v0.2.0` with both Windows and macOS ARM64 installers.
- **Scope**:
  - Bump version `0.1.0` → `0.2.0` in `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock`, and `AboutDialog.tsx` (if hardcoded).
  - Run manual Apple Silicon smoke-test checklist from mounted `.dmg` copied to `/Applications`: single `.heic`, nested folder with `.MOV`/`.AAE`, EXIF `Date Taken` + upright portrait + Display P3 ICC verification, collision rename, Cancel/Retry, Finder reveal, About dialog, Wi-Fi-off offline run, and simulated `com.apple.quarantine` Gatekeeper test.
  - With human approval: commit, push `main`, verify green CI, create & push annotated tag `v0.2.0`, verify live public GitHub Release (`HEIC.to.JPG_0.2.0_x64-setup.exe`, `HEIC.to.JPG_0.2.0_aarch64.dmg`, combined `SHA256SUMS.txt`), and checklist for updating GitHub About description + topics (`macos`, `apple-silicon`, `dmg`).
- **Success signal**: Public `v0.2.0` Release is live with both verified installers and combined `SHA256SUMS.txt`, and Apple Silicon smoke test passes with zero bugs.

### Parallelism Notes

- **Phase 1** (frontend copy + `LICENSES.md`) and **Phase 2** (macOS CMake build script + Tauri macOS bundle config + verifier) touch completely disjoint files and can run in parallel if desired.
- **Phase 3** depends on Phases 1 and 2 so CI tests the finalized macOS build script, bundle config, and verifier.
- **Phase 4** follows Phase 3 so `README.md` and `SECURITY.md` reference the exact final workflow filenames, `.dmg` asset names, and checksum commands.
- **Phase 5** is the final release gate after all code, CI, and documentation are verified green.

---

## Decisions Log

| Decision | Choice | Alternatives | Rationale |
| --- | --- | --- | --- |
| macOS architecture scope | Apple Silicon ARM64 (`aarch64-apple-darwin`) only | Universal (`aarch64` + `x86_64`), Intel-only | Explicitly requested by owner; covers M1–M6 Macs, halves CI time & `.dmg` size |
| macOS bundle format | `.dmg` only | `.dmg` + `.app.tar.gz`, `.pkg`, Mac App Store | Explicitly requested by owner; standard drag-to-Applications Mac UX on GitHub Releases |
| Code signing & distribution | Ad-hoc signing (`"signingIdentity": "-"`) via GitHub Releases + Gatekeeper/SHA-256 docs | `$99/yr` Apple Developer ID + notarization; unsigned | `$0` budget & no App Store plan; ad-hoc signing is required on Apple Silicon to prevent "damaged app" errors |
| `libheif` / `libde265` sourcing on macOS | Minimal CMake source build (`-DWITH_DE265=ON -DWITH_X265=OFF`, `@rpath`) | Homebrew `libheif`, `vcpkg` | Homebrew `libheif` pulls GPL `libx265` + `libaom` (verified via `otool -L`); minimal CMake build guarantees LGPL-3.0-only compliance, zero `/opt/homebrew` leaks, and tiny `.dmg` size |
| macOS Tauri config isolation | `src-tauri/tauri.macos.conf.json` | Putting macOS `frameworks` directly in `tauri.conf.json` | Keeps Windows builds 100% isolated from macOS `.dylib` paths |
| Multi-OS release orchestration | Unified 3-job workflow (`build-windows` + `build-macos-arm64` → `publish-release`) | Separate `build-macos.yml` uploading to same release | Prevents `gh release create` race conditions and merges both platforms into one `SHA256SUMS.txt` |
| macOS CI PR coverage | Add `backend-macos` job to `ci.yml` | Only build macOS on tags | Catches macOS build/decoder regressions on every PR using free `macos-latest` runners |
| Release version | `v0.2.0` | Mutating `v0.1.0` | Clean semver minor bump for new platform support while keeping `v0.1.0` immutable |

---

## Research Summary

**Market Context**
- Mac + iPhone users sharing photos with Windows/Android users hit friction with built-in macOS tools: Finder Quick Actions lacks a JPEG quality slider and clutters original folders; Preview hangs on large batches; `sips` is Terminal-only.
- Commercial macOS batch converters charge `$9–$30+` or gate batch features; free GUI alternatives like iMazing HEIC Converter are closed-source without verifiable offline manifests or CI checksums.
- Unsigned macOS `.dmg` downloads receive `com.apple.quarantine` and trigger Gatekeeper; Apple Silicon specifically requires at least ad-hoc signing (`codesign --sign -`) on the `.app` and nested `.dylib`s plus clear *Privacy & Security → Open Anyway* / `xattr -cr` guidance.

**Technical Context**
- Verified locally on Apple Silicon macOS (`arm64`): `cmake`, `pkg-config`, `otool`, `install_name_tool`, `codesign`, `hdiutil` are all standard macOS / GitHub `macos-latest` tools.
- Verified locally via `otool -L /opt/homebrew/opt/libheif/lib/libheif.dylib`: Homebrew links `libx265.224.dylib` (GPL), `libaom.3.dylib`, and `libsharpyuv.0.dylib` — proving a minimal LGPL-only CMake build is mandatory to uphold the repo's zero-`x265` license invariant.
- Verified via Tauri v2 docs (Context7 `/tauri-apps/tauri-docs`): `bundle.macOS.frameworks` bundles relative `.dylib` paths into `Contents/Frameworks/`, `minimumSystemVersion: "12.0"` is recommended for Apple Silicon-only builds, and `signingIdentity: "-"` configures ad-hoc signing for Apple Silicon GitHub Release distribution.
- Audited codebase (`src/`, `src-tauri/`): Rust core is 100% cross-platform; `icon.icns` already exists; only minor Windows-hardcoded UI strings (`DropZone.tsx:67`, `AboutDialog.tsx:80,86`), `LICENSES.md`, CI/release workflows, and docs need macOS updates.

---

*Generated: 2026-12-29T16:39:00+07:00*
*Status: READY FOR PLANNING*
