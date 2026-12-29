# Contributing

Thanks for helping make free, offline HEIC conversion better for everyone!

## Principles

1. **100% free & offline:** Never add network calls, telemetry, remote assets, web fonts, or paywalls.
2. **LGPL-3.0 clean:** Keep `libheif` and `libde265` dynamically linked. Do **not** enable `embedded-libheif` or GPL `x265`.
3. **Locked design system:** Follow [`design.md`](design.md) and `src/tokens.css`. Never use literal colors or default Tailwind palette classes.
4. **Thin IPC boundary:** `src/lib/tauri.ts` is the sole `@tauri-apps/*` importer; conversion logic stays in pure Rust under `src-tauri/src/core/`.

Read [`AGENTS.md`](AGENTS.md) and [`docs/architecture.md`](docs/architecture.md) for full codebase conventions.

## Local Setup

- **Node.js** 20+ and `npm`
- **Rust** stable toolchain (`rust-version = "1.94"`) via `rustup`
- **Dynamic `libheif`:**
  - macOS (dev): `brew install libheif`
  - macOS (release `.dmg`, zero GPL `x265`): `bash scripts/build-macos-libheif.sh` → build with `PKG_CONFIG_LIBDIR="$PWD/src-tauri/macos-deps/lib/pkgconfig" PKG_CONFIG_PATH="" npm run tauri build -- --target aarch64-apple-darwin --bundles dmg` → verify with `bash scripts/verify-macos-bundle.sh "<path>.dmg"`
  - Windows: `vcpkg install "libheif[core,libde265]:x64-windows"` with `VCPKGRS_DYNAMIC=1`

```bash
npm install
npm run tauri dev
```

## Before Opening a Pull Request

Run the unified verification gate and ensure exit code `0`:

```bash
npm run verify
```

This runs `vite build`, `tsc --noEmit`, `eslint`, `prettier --check`, Hallmark `sloplint`, `vitest`, `rustfmt`, `clippy -D warnings`, `cargo test`, and the diff-budget check.

- Keep PRs small and focused (one clear change per PR).
- Add unit tests next to changed frontend files (`*.test.tsx`) and inline `#[cfg(test)]` modules in Rust.
- Use [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `chore:`, `test:`).
- Update [`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md) if proposing any dependency (ask in an issue before adding dependencies).
