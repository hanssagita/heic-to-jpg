# Third-Party Licenses & Notices

This offline desktop application uses the following open-source libraries.

## Dynamic LGPL-3.0 Libraries (Windows & macOS)

The following libraries are dynamically linked as separate, replaceable shared libraries:

- **Windows (NSIS & Microsoft Store MSIX):** `heif.dll` and `libde265.dll` alongside `heic-to-jpg.exe`
- **macOS (Apple Silicon):** `libheif.*.dylib` and `libde265.*.dylib` inside `HEIC to JPG.app/Contents/Frameworks/`

Upstream sources:

- **libheif** — LGPL-3.0-or-later — https://github.com/strukturag/libheif
- **libde265** — LGPL-3.0-or-later — https://github.com/strukturag/libde265

You may replace these libraries with ABI-compatible modified versions built under the LGPL-3.0. Corresponding unmodified source archives are available from the upstream repositories listed above, or via written request through the project repository (`https://github.com/hanssagita/heic-to-jpg`) for three years following distribution.

## Permissive Libraries

- **Tauri v2** (`tauri`, `tauri-plugin-dialog`, `tauri-plugin-opener`, `@tauri-apps/*`) — MIT OR Apache-2.0
- **React / React DOM** — MIT
- **lucide-react** — ISC
- **libheif-rs** — MIT
- **jpeg-encoder** — (MIT OR Apache-2.0) AND IJG
- **img-parts** — MIT OR Apache-2.0
- **rayon / rayon-core** — MIT OR Apache-2.0
- **walkdir** — MIT OR Unlicense
- **serde / serde_json** — MIT OR Apache-2.0
- **Schibsted Grotesk / Instrument Sans** (Fontsource) — OFL-1.1
- **Microsoft Edge WebView2 Bootstrapper** — Microsoft Redistributable
