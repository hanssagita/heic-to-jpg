# Third-Party Licenses & Compliance Notes

## Current Dependencies

All active dependencies use permissive open-source licenses except `libheif` and `libde265`, which are dynamically linked under `LGPL-3.0-or-later`:

| Component                                                               | License                               | Role                                                      |
| ----------------------------------------------------------------------- | ------------------------------------- | --------------------------------------------------------- |
| Tauri v2 (`tauri`, `tauri-build`, `@tauri-apps/api`, `@tauri-apps/cli`) | MIT / Apache-2.0                      | Desktop runtime & installer bundler                       |
| Tauri v2 plugins (`dialog`, `opener`)                                   | MIT / Apache-2.0                      | Native file/folder pickers and Explorer reveal            |
| React / React DOM                                                       | MIT                                   | UI library                                                |
| `lucide-react`                                                          | ISC                                   | Stroke UI icons                                           |
| Vite / Vitest                                                           | MIT                                   | Build tool & unit test runner                             |
| Tailwind CSS v4                                                         | MIT                                   | Styling                                                   |
| Schibsted Grotesk, Instrument Sans (Fontsource)                         | OFL-1.1                               | Bundled UI fonts                                          |
| Hallmark linter (`scripts/vendor/hallmark/`)                            | MIT                                   | Build-time design check, not shipped                      |
| `serde` / `serde_json`                                                  | MIT / Apache-2.0                      | IPC serialization                                         |
| `libheif-rs`                                                            | MIT                                   | Safe Rust wrapper for dynamic `libheif`                   |
| `libheif` (dynamically linked)                                          | LGPL-3.0-or-later                     | HEIF container decoder (`heif.dll` / `libheif.*.dylib`)   |
| `libde265` (dynamically linked)                                         | LGPL-3.0-or-later                     | HEVC decoder plugin (`libde265.dll` / `libde265.*.dylib`) |
| `img-parts`                                                             | MIT / Apache-2.0                      | JPEG EXIF (APP1) and ICC (APP2) segment embedding         |
| `jpeg-encoder`                                                          | (MIT OR Apache-2.0) AND IJG           | Pure-Rust JPEG encoding                                   |
| `rayon` / `rayon-core`                                                  | MIT / Apache-2.0                      | Capped parallel batch execution                           |
| `walkdir`                                                               | MIT / Unlicense                       | Recursive folder scanning (HEIC/HEIF discovery)           |
| `tempfile` (dev-only)                                                   | MIT / Apache-2.0                      | Isolated temporary directories in unit tests              |
| WebView2 Bootstrapper (Windows NSIS)                                    | Microsoft Proprietary Redistributable | Embedded installer bootstrapper for Windows 10/11         |

## LGPL-3.0 Compliance Notes (`libheif` / `libde265`)

`libheif` and `libde265` are shipped dynamically without GPL `x265`:

- **Windows (x64 NSIS & Microsoft Store MSIX):** Installed via `vcpkg install "libheif[core,libde265]:x64-windows"` and shipped in `src-tauri/resources/` (NSIS) or MSIX package root next to `heic-to-jpg.exe`. Full MIT app source and CI build scripts are published at `https://github.com/hanssagita/heic-to-jpg`.
- **macOS (Apple Silicon ARM64):** Built from pinned upstream source tarballs via `scripts/build-macos-libheif.sh` (`-DWITH_DE265=ON -DWITH_X265=OFF`, `@rpath`) and bundled into `HEIC to JPG.app/Contents/Frameworks/`.

### LGPL-3.0 Checklist (Required Before Shipping `libheif`)

- [x] Stage `heif.dll` and `libde265.dll` as replaceable dynamic libraries next to the app binary (`tauri.conf.json` `bundle.resources`).
- [x] Add automated `dumpbin /DEPENDENTS` CI check asserting dynamic `heif.dll` import and blocking `x265*.dll`.
- [x] Bundle LGPL-3.0 attribution notice & written source offer in installer (`src-tauri/resources/LICENSES.md`).
- [x] Show the same LGPL-3.0 attribution notice in the app About dialog (Phase 9).
- [ ] Verify green Windows CI build & downloaded installer DLLs on Windows laptop (Phase 10).
- [x] Bundle minimal ARM64 `libheif.*.dylib` and `libde265.*.dylib` in `Contents/Frameworks/` with `@rpath` and zero GPL `x265` (macOS Phase 2).
- [x] Add automated `otool -L` and `codesign --verify --deep --strict` CI verification (`scripts/verify-macos-bundle.sh` in `.github/workflows/build-windows.yml`).

### Patent Review Checkpoint (Pre-Launch)

- [ ] HEIC uses HEVC (H.265) compression, which is subject to patent pools outside the scope of open-source software licenses. Review commercial patent compliance posture (e.g., bundling `libheif`/`libde265` vs Windows WIC codec fallback) prior to scaled commercial distribution.
