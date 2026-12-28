# Third-Party Licenses & Compliance Notes

## Current Dependencies (Setup Phase)

All dependencies currently included in the setup shell use permissive open-source licenses suitable for commercial desktop software:

| Component                                                               | License                               | Role                                              |
| ----------------------------------------------------------------------- | ------------------------------------- | ------------------------------------------------- |
| Tauri v2 (`tauri`, `tauri-build`, `@tauri-apps/api`, `@tauri-apps/cli`) | MIT / Apache-2.0                      | Desktop runtime & installer bundler               |
| React / React DOM                                                       | MIT                                   | UI library                                        |
| Vite / Vitest                                                           | MIT                                   | Build tool & unit test runner                     |
| Tailwind CSS v4                                                         | MIT                                   | Styling                                           |
| Schibsted Grotesk, Instrument Sans (Fontsource)                         | OFL-1.1                               | Bundled UI fonts                                  |
| Hallmark linter (`scripts/vendor/hallmark/`)                            | MIT                                   | Build-time design check, not shipped              |
| `serde` / `serde_json`                                                  | MIT / Apache-2.0                      | IPC serialization                                 |
| `libheif-rs`                                                            | MIT                                   | Safe Rust wrapper for dynamic `libheif`           |
| `libheif` (dynamically linked)                                          | LGPL-3.0                              | HEIF container decoder (`heif.dll` on Windows)    |
| `libde265` (dynamically linked)                                         | LGPL-3.0                              | HEVC decoder plugin (`libde265.dll` on Windows)   |
| `img-parts`                                                             | MIT / Apache-2.0                      | JPEG EXIF (APP1) and ICC (APP2) segment embedding |
| `jpeg-encoder`                                                          | (MIT OR Apache-2.0) AND IJG           | Pure-Rust JPEG encoding                           |
| `rayon`                                                                 | MIT / Apache-2.0                      | Capped parallel batch execution                   |
| `walkdir`                                                               | MIT / Unlicense                       | Recursive folder scanning (HEIC/HEIF discovery)   |
| `tempfile` (dev-only)                                                   | MIT / Apache-2.0                      | Isolated temporary directories in unit tests      |
| WebView2 Bootstrapper (Windows NSIS)                                    | Microsoft Proprietary Redistributable | Embedded installer bootstrapper for Windows 10/11 |

## Planned Dependencies (Conversion Implementation Phase)

The following libraries are planned for the offline HEIC-to-JPG feature phase and are **not yet bundled**:

| Component                    | License                         | Commercial Compliance Requirement                                                                                                   |
| ---------------------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `libheif-rs`                 | MIT                             | Permissive Rust binding wrapper                                                                                                     |
| `libheif`                    | LGPL-3.0                        | **Must dynamically link (`libheif.dll`)** side-by-side in Tauri `bundle.resources` — do not statically link in closed-source builds |
| `libde265`                   | LGPL-3.0                        | **Must dynamically link (`libde265.dll`)** side-by-side with `libheif.dll`                                                          |
| `image` / `jpeg-encoder`     | MIT / Apache-2.0                | JPEG encoding                                                                                                                       |
| `kamadak-exif` / `img-parts` | BSD-2-Clause / MIT / Apache-2.0 | Optional EXIF metadata preservation                                                                                                 |

### LGPL-3.0 Checklist (Required Before Shipping `libheif`)

- [ ] Distribute `libheif.dll` and `libde265.dll` as replaceable dynamic libraries next to the app binary.
- [ ] Verify with `dumpbin /dependents` (or Dependencies) that the `.exe` does not statically embed LGPL object code.
- [ ] Bundle full LGPL-3.0 license text and attribution notices in the installer and app About view.
- [ ] Provide corresponding unmodified library source (or written offer) per LGPL-3.0 terms.

### Patent Review Checkpoint (Pre-Launch)

- [ ] HEIC uses HEVC (H.265) compression, which is subject to patent pools outside the scope of open-source software licenses. Review commercial patent compliance posture (e.g., bundling `libheif`/`libde265` vs Windows WIC codec fallback) prior to scaled commercial distribution.
