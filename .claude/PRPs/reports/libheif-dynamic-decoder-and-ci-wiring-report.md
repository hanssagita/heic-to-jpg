# Implementation Report: Real `libheif-rs` Dynamic Decoder & CI Wiring

## Summary

Implemented Phase 4 of the offline HEIC-to-JPG converter: wired real `LibHeifDecoder` behind `HeicDecoder` (`libheif-rs` `v1_17`, dynamic LGPL-3.0 `libheif` + `libde265`, zero GPL `x265`), installed Homebrew `libheif 1.23.7` locally, committed a real `17×13` odd-width `.heic` fixture, verified real HEIC→JPG decoding locally, and configured Windows CI (`vcpkg`, `bundle.resources`, `dumpbin /DEPENDENTS` checks, bundled `LICENSES.md`). Delivered in two checker-approved commits (4A: 143/200 lines; 4B: 56/200 lines).

## Assessment vs Reality

| Metric | Predicted (Plan) | Actual |
|---|---|---|
| Complexity | Medium-Large (2 commits) | Medium-Large (4A: 143/200 lines; 4B: 56/200 lines) |
| Confidence | 9/10 | 9/10 (checker caught `libx265.dll` glob & `heif.dll` transitive `dumpbin` gap) |
| Files Changed | 7 code/config + fixture/docs | All matched |

## Tasks Completed

| # | Task | Status | Notes |
|---|---|---|---|
| 1 | `brew install libheif` + `Cargo.toml` (`libheif-rs`, MSRV `1.82`) + `sample.heic` | [done] Complete | Human-approved; `libheif 1.23.7` + 698B `17×13` odd-width HEVC fixture |
| 2 | Implement `src-tauri/src/core/libheif_decoder.rs` | [done] Complete | Unicode-safe `fs::read` + `read_from_bytes`, stride unpack, post-`irot` dims, EXIF/ICC |
| 3 | Independent audit & Commit 4A | [done] Complete | `29d6566` (`VERDICT: APPROVE`) |
| 4 | Windows CI `vcpkg` dynamic DLL bundling + `dumpbin` + `LICENSES.md` | [done] Complete | Checker caught `*x265*.dll`, `heif.dll` `dumpbin`, `$LASTEXITCODE`, `THIRD_PARTY_LICENSES.md` heading → fixed → `VERDICT: APPROVE` |
| 5 | Promote context, report & archive plan | [done] Complete | Updated `conversion-core.md`, `windows-packaging.md`, PRD Phase 4, archived plan |

## Validation Results

| Level | Status | Notes |
|---|---|---|
| Local Gate (`npm run verify`) | [done] Pass | 4A: 143/200 lines; 4B: 56/200 lines; all FE + BE lanes green |
| Real HEIC Decode | [done] Pass | `sample.heic` (`17×13`) decoded via `libheif 1.23.7` → valid JPEG (`0xFF 0xD8`) |
| Windows CI (`ci.yml` / `build-windows.yml`) | Pending push | Verified statically & by independent checker; executes on GitHub `windows-latest` once pushed |

## Deviations / Checker Fixes

1. Changed `-Filter "x265*.dll"` → `-Filter "*x265*.dll"` to catch `libx265.dll`.
2. Added `dumpbin /DEPENDENTS` check on `src-tauri\resources\heif.dll` (not just `heic-to-jpg.exe`) and `-requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64` to `vswhere.exe`.
3. Added explicit `if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }` after `vcpkg.exe install` in both workflows.
4. Cleaned up `THIRD_PARTY_LICENSES.md` heading/intro and aligned `LGPL-3.0-or-later` + `rayon / rayon-core`.

## Next Steps

- [ ] Run `/ecc-prp-plan .claude/PRPs/prds/heic-to-jpg-converter.prd.md` for **Phase 5: Tauri Plugins, Capabilities & IPC Commands** *(Human checkpoint: `tauri-plugin-dialog`, `tauri-plugin-opener`, `capabilities/default.json`)*.
- [ ] On first push to GitHub, verify `windows-latest` CI runs green and `dumpbin /DEPENDENTS` confirms dynamic `heif.dll` linkage with zero `x265`.
