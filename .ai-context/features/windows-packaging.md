# Feature: Windows packaging

<!-- Last updated: 2026-12-28 -->

## Where it lives

- Installer config: `src-tauri/tauri.conf.json`
- Workflows: `.github/workflows/build-windows.yml`, `.github/workflows/ci.yml`

## Key flows

- Push to `main`, push a `v*` tag, or start the workflow by hand → `windows-latest` → artifact `heic-to-jpg-windows-nsis`.

## Conventions / gotchas

- `npm run verify` on macOS does not prove the Windows build. The CI backend job on `windows-latest` does.
- Rust code does not compile without `dist/`, because `generate_context!` reads it. The gate builds it before the Rust checks.
- The installer is unsigned, so SmartScreen shows a warning.
- The version number is in `package.json`, `src-tauri/Cargo.toml`, and `src-tauri/tauri.conf.json`. Change all three together.

## Related decisions

- [[003-nsis-installer-built-in-ci]] — why NSIS and why CI
- [[002-libheif-dynamic-linking]] — DLLs the installer will have to ship
