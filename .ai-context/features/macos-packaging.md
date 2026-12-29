# Feature: macOS Apple Silicon packaging

<!-- Last updated: 2026-12-29 -->

## Where it lives

- Overlay config: `src-tauri/tauri.macos.conf.json` (`targets: ["dmg"]`, `minimumSystemVersion: "12.0"`, `signingIdentity: "-"`, `frameworks`)
- Minimal LGPL build: `scripts/build-macos-libheif.sh` → stages into gitignored `src-tauri/macos-deps/`
- Verifier: `scripts/verify-macos-bundle.sh` (accepts `.dmg` or `.app`)
- Workflows: `.github/workflows/ci.yml` (`backend-macos`), `.github/workflows/build-windows.yml` (`build-macos-arm64` → `publish-release`)

## Key flows

- `bash scripts/build-macos-libheif.sh` → downloads pinned SHA-256-verified `libde265 1.1.3` + `libheif 1.23.7` → builds ARM64 `@rpath` `.dylib`s with zero `x265`/`aom`/Homebrew.
- `PKG_CONFIG_LIBDIR="$PWD/src-tauri/macos-deps/lib/pkgconfig" PKG_CONFIG_PATH="" npm run tauri build -- --target aarch64-apple-darwin --bundles dmg` → produces ~4.14 MiB ad-hoc signed `.dmg`.
- `bash scripts/verify-macos-bundle.sh "<path>.dmg"` → mounts read-only, checks `LC_RPATH`, `lipo -archs`, `otool -L`, `LICENSES.md`, `codesign --verify --deep --strict`, and `Signature=adhoc`.

## Conventions / gotchas

- Do **not** add `-Wl,-rpath,@executable_path/../Frameworks` in `src-tauri/build.rs`; `tauri-build` already emits it on macOS when `bundle.macOS.frameworks` is set (adding it causes a duplicate `-rpath` linker warning).
- macOS SIP strips `DYLD_LIBRARY_PATH` across `/bin/sh` wrappers (including `npm run verify`). To run `cargo test` against minimal `macos-deps`, pass `RUSTFLAGS="-C link-arg=-Wl,-rpath,$PWD/src-tauri/macos-deps/lib"` directly to `cargo test`.
- `tauri build --bundles dmg` removes the intermediate `.app` folder after packing `.dmg`, so verify the `.dmg` directly.
- Ad-hoc signed `.dmg` downloads from GitHub receive `com.apple.quarantine` and require **Privacy & Security → Open Anyway** or `xattr -cr`.
- Keep `"hardenedRuntime": false` in `tauri.macos.conf.json` for ad-hoc builds; otherwise macOS rejects loading ad-hoc `@rpath/libheif.1.dylib` at launch with `different Team IDs`.

## Related decisions

- [[006-macos-arm64-dmg-minimal-libheif]]
- [[002-libheif-dynamic-linking]]
