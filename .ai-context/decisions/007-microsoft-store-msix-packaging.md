# ADR 007: Microsoft Store MSIX packaging via `makeappx.exe` in CI

- Date: 2026-12-30
- Status: Accepted
- Source: `.claude/PRPs/plans/microsoft-store-msix-publish.plan.md`

## Context

Windows users downloading the unsigned NSIS `.exe` from GitHub Releases hit SmartScreen warnings and must update manually. The Microsoft Store developer account is free, automatically signs uploaded `.msix` packages (no paid EV cert), and delivers clean auto-updates — even when developing solely on macOS.

## Decision

1. Bump the app version from `0.2.0` to `1.0.0` across `package.json`, `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json`, and `src/components/AboutDialog.tsx` because Microsoft Store rejects MSIX packages with `Major == 0` (`Revision` forced to `0` → `1.0.0.0`).
2. Generate and test `AppxManifest.xml` via zero-dependency `scripts/msix-manifest.mjs` using exact reserved Partner Center identity (`hanssoe.HEICtoJPGLiteOffline`, `HEIC to JPG Lite (Offline)`, `CN=9182CBEE-A349-4499-869C-8DB9AA14C620`, `hanssoe`), `Windows.Desktop` (`10.0.19041.0`+), `packagedClassicApp`, `mediumIL`, `runFullTrust`, and **zero** network capabilities.
3. Extend the `build-windows` job in `.github/workflows/build-windows.yml` to stage `heic-to-jpg.exe`, dynamically linked LGPL DLLs, `LICENSES.md`, and the 5 existing Store PNGs from `src-tauri/icons/`, pack with Windows SDK `makeappx.exe`, inspect the `.msix` ZIP entries (blocking `x265`), and upload `heic-to-jpg-windows-msix` separately from GitHub Releases.

## Alternatives rejected

- External npm MSIX bundlers (`@choochmeque/tauri-windows-bundle`) — adds unrequested dependency and extra abstraction.
- Tauri `offlineInstaller` EXE/MSI Store submission — adds ~127 MB WebView2 installer and requires paid code signing.
- Automated Partner Center CI upload (`StoreBroker`) — unnecessary Azure AD setup for initial launch.

## Affected files / modules

- `scripts/msix-manifest.mjs`, `scripts/msix-manifest.test.mjs`, `.github/workflows/build-windows.yml`, `PRIVACY.md`, `package.json`, `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json`, `src/components/AboutDialog.tsx`, `src-tauri/resources/LICENSES.md`, `THIRD_PARTY_LICENSES.md`
