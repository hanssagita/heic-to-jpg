# Feature: Windows packaging

<!-- Last updated: 2026-12-29 -->

## Where it lives

- Installer config: `src-tauri/tauri.conf.json` (`bundle.resources: { "resources/": "" }`)
- Bundled notices: `src-tauri/resources/LICENSES.md` (`*.dll` gitignored)
- Workflows: `.github/workflows/build-windows.yml`, `.github/workflows/ci.yml`

## Key flows

- Push to `main`, push a `v*` tag, or start the workflow by hand → `windows-latest` (`VCPKGRS_DYNAMIC=1`, `vcpkg install "libheif[core,libde265]:x64-windows"`) → copies `*.dll` into `src-tauri/resources/` → builds NSIS → checks `dumpbin /DEPENDENTS` on `heic-to-jpg.exe` (`heif.dll` imported, no `x265`) and `heif.dll` (no `x265`) → emits `SHA256SUMS-windows.txt` → artifact `heic-to-jpg-windows-nsis` (merged with `build-macos-arm64` in `publish-release` on `v*` tags).

## Conventions / gotchas

- `npm run verify` on macOS does not prove the Windows build. The CI backend job on `windows-latest` does.
- vcpkg `libheif` default features include GPL `x265` (`libx265.dll`). Always install `libheif[core,libde265]:x64-windows` and filter `*x265*.dll`.
- Rust code does not compile without `dist/`, because `generate_context!` reads it. The gate builds it before the Rust checks.
- The installer is unsigned, so SmartScreen shows a warning.
- The version number is in `package.json`, `src-tauri/Cargo.toml`, and `src-tauri/tauri.conf.json`. Change all three together.

## Related decisions

- [[003-nsis-installer-built-in-ci]] — why NSIS and why CI
- [[002-libheif-dynamic-linking]] — DLLs the installer will have to ship
