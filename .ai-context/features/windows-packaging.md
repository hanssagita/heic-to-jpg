# Feature: Windows packaging

<!-- Last updated: 2026-12-30 -->

## Where it lives

- Installer config: `src-tauri/tauri.conf.json` (`bundle.resources: { "resources/": "" }`, version `1.0.0`)
- MSIX manifest generator & test: `scripts/msix-manifest.mjs`, `scripts/msix-manifest.test.mjs`
- Bundled notices & privacy: `src-tauri/resources/LICENSES.md` (`*.dll` gitignored), `PRIVACY.md`
- Workflows: `.github/workflows/build-windows.yml`, `.github/workflows/ci.yml`

## Key flows

- Push to `main`, push a `v*` tag, or start the workflow by hand → `windows-latest` (`VCPKGRS_DYNAMIC=1`, `vcpkg install "libheif[core,libde265]:x64-windows"`) → copies `*.dll` into `src-tauri/resources/` → builds NSIS → checks `dumpbin /DEPENDENTS` on `heic-to-jpg.exe` (`heif.dll` imported, no `x265`) and `heif.dll` (no `x265`) → emits `SHA256SUMS-windows.txt` → artifact `heic-to-jpg-windows-nsis`.
- Same `build-windows` job stages `heic-to-jpg.exe`, `*.dll`, `LICENSES.md`, 5 Store PNG icons, and generated `AppxManifest.xml` (`hanssoe.HEICtoJPGLiteOffline`, `HEIC to JPG Lite (Offline)`, `1.0.0.0`, `runFullTrust`, zero `internetClient`) → packs with Windows SDK `makeappx.exe` → verifies ZIP entries & zero `x265` → emits `SHA256SUMS-msix.txt` → artifact `heic-to-jpg-windows-msix` (not attached to GitHub Releases; uploaded to Microsoft Partner Center `9PJT0XDXLMNV`).

## Conventions / gotchas

- `npm run verify` on macOS does not prove the Windows build. The CI backend job on `windows-latest` does.
- vcpkg `libheif` default features include GPL `x265` (`libx265.dll`). Always install `libheif[core,libde265]:x64-windows` and filter `*x265*.dll`.
- Rust code does not compile without `dist/`, because `generate_context!` reads it. The gate builds it before the Rust checks.
- Direct GitHub NSIS installer is unsigned, so SmartScreen shows a warning. Microsoft Store re-signs the MSIX package automatically upon ingestion.
- The version number is in `package.json`, `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json`, and `src/components/AboutDialog.tsx`. `scripts/msix-manifest.test.mjs` asserts all four match and satisfy Microsoft Store `Major >= 1` (4th part `0`).

## Related decisions

- [[003-nsis-installer-built-in-ci]] — why NSIS and why CI
- [[002-libheif-dynamic-linking]] — DLLs the installer will have to ship
- [[007-microsoft-store-msix-packaging]] — why `makeappx.exe` MSIX + `1.0.0` bump for Store
