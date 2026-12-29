# Implementation Report: Minimal LGPL `libheif` Build & macOS ARM64 `.dmg` Bundling

## Summary
Added a reproducible, SHA-256-verified minimal ARM64 CMake build script for `libde265` (`v1.1.3`) and `libheif` (`v1.23.7`) with zero GPL `x265`/Homebrew deps, isolated macOS `.dmg` bundling & ad-hoc signing in `src-tauri/tauri.macos.conf.json`, and created `scripts/verify-macos-bundle.sh` to inspect the final shipped `.dmg` (`LC_RPATH`, `lipo`, `otool -L`, `LICENSES.md`, `codesign --verify --deep --strict`, `Signature=adhoc`).

## Assessment vs Reality

| Metric | Predicted (Plan) | Actual |
| --- | --- | --- |
| Complexity | Medium | Medium |
| Files Changed | 5 | 4 (+ `build.rs` stayed clean) |
| `.dmg` Size | `< 10 MB` (aim 5–7 MB) | **4.14 MiB (`4.1 MB`)** |

## Tasks Completed

| # | Task | Status | Notes |
| --- | --- | --- | --- |
| 1 | `.gitignore` + `build.rs` rpath check | [done] Complete | Reverted `build.rs` after proving `tauri-build` emits `@executable_path/../Frameworks` automatically |
| 2 | `scripts/build-macos-libheif.sh` | [done] Complete | Built `libde265 1.1.3` + `libheif 1.23.7` (`@rpath`, zero GPL/Homebrew) |
| 3 | `src-tauri/tauri.macos.conf.json` | [done] Complete | `targets: ["dmg"]`, `minimumSystemVersion: "12.0"`, `signingIdentity: "-"`, `frameworks` |
| 4 | `scripts/verify-macos-bundle.sh` | [done] Complete | Hardened to accept `.dmg` directly, avoid `grep -q` SIGPIPE, check exact `LC_RPATH`, force-detach fallback |
| 5 | Build `.dmg`, test minimal `libheif`, verify | [done] Complete | 4.14 MiB `.dmg`, zero warnings, all checks pass |

## Validation Results

| Level | Status | Notes |
| --- | --- | --- |
| Minimal `libheif` `cargo test` | [done] Pass | Real `sample.heic` decode via test-only `RUSTFLAGS` rpath |
| `tauri build` ARM64 `.dmg` | [done] Pass | **4.14 MiB**, ad-hoc signed, zero linker warnings |
| `scripts/verify-macos-bundle.sh` | [done] Pass | Validated inside mounted `.dmg` |
| `npm run verify` | [done] Pass | Diff budget well under 200 lines |
| Independent Checker | [done] APPROVED | Hardening notes applied before commit |

## Files Changed

| File | Action | Notes |
| --- | --- | --- |
| `.gitignore` | UPDATED | Added `src-tauri/macos-deps/` |
| `src-tauri/tauri.macos.conf.json` | CREATED | macOS overlay config |
| `scripts/build-macos-libheif.sh` | CREATED | Pinned minimal LGPL-only ARM64 build |
| `scripts/verify-macos-bundle.sh` | CREATED | `.dmg`/`.app` linkage & signature verifier |
| `THIRD_PARTY_LICENSES.md` | UPDATED | Checked off Phase 2 macOS LGPL items |

## Deviations from Plan
- **Kept `src-tauri/build.rs` untouched**: `tauri-build` already emits `-Wl,-rpath,@executable_path/../Frameworks` on macOS when `bundle.macOS.frameworks` is configured. Keeping `build.rs` clean eliminated a duplicate `-rpath` linker warning.
- **`scripts/verify-macos-bundle.sh` mounts `.dmg` directly**: Tauri deletes the intermediate `.app` folder after packing `.dmg`, so direct `.dmg` verification validates the exact artifact shipped to users.
- **Used test-only `RUSTFLAGS` rpath for `cargo test`**: macOS SIP strips `DYLD_LIBRARY_PATH` across `/bin/sh` wrappers.

## Issues Encountered
- Duplicate `-rpath` warning → fixed by reverting `src-tauri/build.rs`.
- `DYLD_LIBRARY_PATH` stripped by SIP in `npm run verify` → documented in `.ai-context/features/macos-packaging.md`.

## Next Steps
- [ ] Phase 3: Wire `backend-macos` in `ci.yml` and unify Windows + macOS ARM64 release workflow with combined `SHA256SUMS.txt`
