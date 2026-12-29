# Plan: Minimal LGPL `libheif` Build & macOS ARM64 `.dmg` Bundling

## Summary
Build minimal, dynamically linked, LGPL-3.0-only ARM64 `libde265` (`v1.1.3`) and `libheif` (`v1.23.7`) `.dylib`s (zero GPL `x265`, zero `aom`, zero `/opt/homebrew` paths), configure Tauri v2's macOS overlay (`src-tauri/tauri.macos.conf.json`) with ad-hoc signing (`"-"`), emit `@executable_path/../Frameworks` `LC_RPATH` from `src-tauri/build.rs`, and verify the produced `.app` / `.dmg` with `scripts/verify-macos-bundle.sh` (`otool -L`, `otool -l`, `codesign --verify --deep --strict`).

## User Story
As a macOS Apple Silicon user (M1–M6), I want a standalone, tiny, ad-hoc signed `.dmg` that runs without Homebrew installed, so that I can convert HEIC photos offline without installing extra codecs or libraries.

## Problem → Solution
Homebrew `libheif` dynamically links GPL `libx265.224.dylib`, `libaom.3.dylib`, and `libsharpyuv.0.dylib` from `/opt/homebrew/` → Compile pinned upstream `libde265` + `libheif` tarballs with CMake (`@rpath`, `arm64`, macOS `12.0+`, all non-`libde265` codecs OFF), bundle the resulting SONAME `.dylib`s into `Contents/Frameworks/`, ad-hoc sign, and enforce linkage/signature checks automatically.

## Metadata
- **Complexity**: Medium
- **Source PRD**: `.claude/PRPs/prds/macos-arm64-dmg-build.prd.md`
- **PRD Phase**: Phase 2 — Minimal LGPL `libheif` Build & macOS ARM64 `.dmg` Bundling
- **Estimated Files**: 5

---

## UX Design
N/A — build, packaging, and verification pipeline (produces standard Tauri drag-to-Applications `.dmg`).

---

## Mandatory Reading

| Priority | File | Lines | Why |
| --- | --- | --- | --- |
| P0 | `src-tauri/tauri.conf.json` | all | Base config merged with `tauri.macos.conf.json` |
| P0 | `src-tauri/build.rs` | all | Add macOS-only `@executable_path/../Frameworks` rpath |
| P0 | `src-tauri/Cargo.toml` | all | Confirm `libheif-rs = { version = "3", default-features = false, features = ["v1_17"] }` |
| P1 | `.gitignore` | all | Ignore `src-tauri/macos-deps/` staging directory |
| P1 | `.github/workflows/build-windows.yml` | 50-66 | Mirror Windows `dumpbin /DEPENDENTS` invariant on macOS with `otool -L` |

## External Documentation

| Topic | Source | Key Takeaway |
| --- | --- | --- |
| Platform config merge | Context7 `/tauri-apps/tauri-docs` (`configuration-files.mdx`) | `tauri.macos.conf.json` auto-merges on macOS via RFC 7396 |
| macOS `frameworks` | Context7 `/tauri-apps/tauri-docs` (`macos-application-bundle.mdx`) | Relative paths from `src-tauri/` copied to `Contents/Frameworks/` |
| `minimumSystemVersion` | Context7 `/tauri-apps/tauri-docs` (`app-store.mdx`) | `"12.0"` recommended for Apple Silicon-only builds |
| Ad-hoc signing | Context7 `/tauri-apps/tauri-docs` (`Sign/macos.mdx`) | `"signingIdentity": "-"` required on Apple Silicon without Developer ID |
| `libheif 1.23.7` CMake | Inspected tarball `CMakeLists.txt` | Uses `WITH_LIBDE265=ON`, `WITH_LIBDE265_PLUGIN=OFF`, `WITH_X265=OFF`, `WITH_X264=OFF`, `WITH_OpenH264_DECODER=OFF`, `WITH_AOM_DECODER=OFF`, `WITH_AOM_ENCODER=OFF`, `WITH_LIBSHARPYUV=OFF`, `WITH_GDK_PIXBUF=OFF`, `ENABLE_PLUGIN_LOADING=OFF` |
| `libde265 1.1.3` CMake | Inspected tarball `CMakeLists.txt` | Uses `ENABLE_SDL=OFF`, `ENABLE_ENCODER=OFF`, `ENABLE_DECODER=ON`, `BUILD_SHARED_LIBS=ON` |

---

## Patterns to Mirror

### LGPL_LINKAGE_INVARIANT
// SOURCE: `.github/workflows/build-windows.yml:50-66`
Fail loudly if any GPL (`x265`) or unexpected library appears in either the main executable or `libheif`.

### MINIMAL_BUILD_RS
// SOURCE: `src-tauri/build.rs:1-3`
Keep `build.rs` tiny; gate macOS linker arg strictly under `#[cfg(target_os = "macos")]` so Windows builds are untouched.

---

## Files to Change

| File | Action | Justification |
| --- | --- | --- |
| `.gitignore` | UPDATE | Ignore `src-tauri/macos-deps/` staged `.dylib`s & headers |
| `src-tauri/build.rs` | UPDATE | Emit `-Wl,-rpath,@executable_path/../Frameworks` on macOS only |
| `src-tauri/tauri.macos.conf.json` | CREATE | macOS-only `targets: ["dmg"]`, `minimumSystemVersion: "12.0"`, `signingIdentity: "-"`, `frameworks` |
| `scripts/build-macos-libheif.sh` | CREATE | Reproducible SHA-256-verified minimal ARM64 CMake build for `libde265` + `libheif` |
| `scripts/verify-macos-bundle.sh` | CREATE | Automated `otool -L`, `otool -l`, `LICENSES.md`, and `codesign --verify --deep --strict` checker |

## NOT Building
- Editing base `src-tauri/tauri.conf.json` (Windows config stays 100% untouched).
- Editing `.github/workflows/` (Phase 3).
- Intel `x86_64` or Universal slices.
- Custom DMG background art.

---

## Step-by-Step Tasks

### Task 1: Add `src-tauri/macos-deps/` to `.gitignore` and rpath to `src-tauri/build.rs`
- **ACTION**: Ignore `src-tauri/macos-deps/` and emit macOS-only `cargo:rustc-link-arg=-Wl,-rpath,@executable_path/../Frameworks`.
- **MIRROR**: `src-tauri/build.rs:1-3`.
- **GOTCHA**: Keep `#[cfg(target_os = "macos")]` so Windows MSVC build receives zero extra linker flags.
- **VALIDATE**: `npm run verify -- backend` passes.

### Task 2: Create `scripts/build-macos-libheif.sh`
- **ACTION**: Download `libde265-1.1.3.tar.gz` (`554228bd17788c99a7e63b37ab5634722190e6e2bf60c1dcb01cef328e133905`) and `libheif-1.23.7.tar.gz` (`f7483e818503ea6224c8863e4a56ac02c7089021a98472c811c12aa19faf2475`), verify SHA-256 via `shasum -a 256 -c`, build with CMake for `arm64` / macOS `12.0` / `@rpath` into `src-tauri/macos-deps`, and verify `otool -L` has zero `x265`/`aom`/Homebrew refs.
- **GOTCHA**: Force `PKG_CONFIG_LIBDIR="${PREFIX}/lib/pkgconfig"` and `PKG_CONFIG_PATH=""` during `libheif` configure so Homebrew's packages are never discovered. Copy/stage real SONAME `.dylib`s (not broken symlinks) if needed.
- **VALIDATE**: Run `bash scripts/build-macos-libheif.sh` and inspect `ls -la src-tauri/macos-deps/lib` + `otool -L`.

### Task 3: Create `src-tauri/tauri.macos.conf.json`
- **ACTION**: Configure `bundle.targets: ["dmg"]`, `bundle.macOS.minimumSystemVersion: "12.0"`, `bundle.macOS.signingIdentity: "-"`, and `bundle.macOS.frameworks` pointing to the exact SONAME `.dylib`s produced in Task 2.
- **GOTCHA**: Use the exact SONAME filenames (e.g. `macos-deps/lib/libheif.1.dylib`, `macos-deps/lib/libde265.0.dylib`) confirmed from Task 2 output — verify `otool -D` on both libraries. Also check whether `libheif` embeds `libde265` or links dynamically.
- **VALIDATE**: Build `.dmg` with `PKG_CONFIG_LIBDIR="$PWD/src-tauri/macos-deps/lib/pkgconfig" PKG_CONFIG_PATH="" npm run tauri build -- --target aarch64-apple-darwin --bundles dmg`.

### Task 4: Create `scripts/verify-macos-bundle.sh`
- **ACTION**: Given path to `.app` bundle, verify:
  1. Main binary `Contents/MacOS/heic-to-jpg` has `@executable_path/../Frameworks` in `LC_RPATH` (`otool -l`).
  2. `otool -L` on main binary imports `@rpath/libheif*.dylib` and has zero `/opt/homebrew`, `/usr/local`, `x265`, or `aom`.
  3. Every `.dylib` in `Contents/Frameworks/` is `arm64` (`lipo -archs`), uses only `@rpath/*`, `/usr/lib/*`, or `/System/Library/*`, and has zero `x265`/`aom`/Homebrew.
  4. `Contents/Resources/LICENSES.md` exists.
  5. `codesign --verify --deep --strict` exits `0`.
  6. `codesign -dv` reports `Signature=adhoc`.
- **VALIDATE**: `bash scripts/verify-macos-bundle.sh "src-tauri/target/aarch64-apple-darwin/release/bundle/macos/HEIC to JPG.app"` exits `0`.

### Task 5: Confirm local `.dmg` size, `npm run verify`, and real HEIC decode via `cargo test`
- **ACTION**: Run `PKG_CONFIG_LIBDIR=... cargo test --manifest-path src-tauri/Cargo.toml` and `npm run verify`, measure `.dmg` size (`< 10 MB`), and confirm `heic-to-jpg` links our minimal `.dylib`s.
- **VALIDATE**: Exit code `0` on `npm run verify` and verifier script.

---

## Testing Strategy

| Check | Input | Expected Output | Edge Case? |
| --- | --- | --- | --- |
| SHA-256 verification | Tampered/corrupt tarball | Script exits non-zero before build | Yes |
| `otool -L` leak check | Built `.app` binary + `.dylib`s | Only `@rpath` + macOS system libs; 0 `x265`/`aom`/Homebrew | Yes |
| `LC_RPATH` check | Main Mach-O | Contains `@executable_path/../Frameworks` | Yes |
| Real HEIC decode | `tests/fixtures/sample.heic` | Decodes 17×13 RGB and writes valid JPEG with minimal `libheif` | No |
| Signature check | Built `.app` | `codesign --verify --deep --strict` exit 0 | Yes |

---

## Validation Commands
```bash
bash scripts/build-macos-libheif.sh
PKG_CONFIG_LIBDIR="$PWD/src-tauri/macos-deps/lib/pkgconfig" PKG_CONFIG_PATH="" \
  npm run tauri build -- --target aarch64-apple-darwin --bundles dmg
bash scripts/verify-macos-bundle.sh "src-tauri/target/aarch64-apple-darwin/release/bundle/macos/HEIC to JPG.app"
npm run verify
```
EXPECT: All commands exit `0`, `.dmg` exists and is `< 10 MB`.

---

## Acceptance Criteria
- [ ] `scripts/build-macos-libheif.sh` builds pinned, SHA-256-verified ARM64 `libde265` + `libheif` with zero `x265` / `aom` / Homebrew deps
- [ ] `src-tauri/tauri.macos.conf.json` produces an ad-hoc signed ARM64 `.dmg` (`< 10 MB`)
- [ ] `scripts/verify-macos-bundle.sh` exits `0`
- [ ] `npm run verify` exits `0` (diff budget `<= 200` lines)
- [ ] Independent checker approves diff

## Completion Checklist
- [ ] Clean modular scripts (executable bit `chmod +x`)
- [ ] Base Windows `tauri.conf.json` untouched
- [ ] Report written, plan archived, `.ai-context/` updated, committed on branch

## Risks
| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Tauri `bundle.macOS.frameworks` changes install name or misses `libde265` | Medium | High | Inspect exact `otool -L` inside built `.app/Contents/Frameworks/` and verify |
| `rust-toolchain` lacks `aarch64-apple-darwin` target (default on ARM Mac already has it) | Low | Low | Verify via `rustup target list --installed` |
| `diff-budget` exceeds 200 lines | Low | Medium | Keep shell scripts crisp (~55 lines each) |

## Notes
Remember `libheif-rs` reads `PKG_CONFIG_LIBDIR` during compilation, so run `cargo` / `tauri build` with `PKG_CONFIG_LIBDIR="$PWD/src-tauri/macos-deps/lib/pkgconfig" PKG_CONFIG_PATH=""`.
