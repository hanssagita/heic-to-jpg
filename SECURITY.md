# Security & Privacy Policy

## Offline-First Privacy Guarantee

**HEIC to JPG** processes every photo strictly on your local computer. No photos, filenames, metadata, analytics, or crash reports ever leave your device.

You do not have to take our word for it — verify it yourself in under a minute:

- **Zero network permissions:** [`src-tauri/capabilities/default.json`](src-tauri/capabilities/default.json) grants only `core:default`, `dialog:allow-open`, and `opener:allow-reveal-item-in-dir` (no HTTP, fetch, shell, or external URL permissions).
- **No network or telemetry dependencies:** Inspect [`src-tauri/Cargo.toml`](src-tauri/Cargo.toml) and [`package.json`](package.json) — no analytics SDKs, update checkers, or HTTP clients are bundled.
- **No remote assets:** All UI fonts (`Schibsted Grotesk`, `Instrument Sans`) are bundled offline via Fontsource.
- **Automated LGPL & binary audit:** Every release build in [`.github/workflows/build-windows.yml`](.github/workflows/build-windows.yml) verifies dynamic linkage and zero GPL `x265` using `dumpbin /DEPENDENTS` on Windows and [`scripts/verify-macos-bundle.sh`](scripts/verify-macos-bundle.sh) (`otool -L`, `LC_RPATH`, `codesign --verify --deep --strict`) on macOS ARM64.

## Verifying Downloads

Each public GitHub Release includes a single `SHA256SUMS.txt` generated directly by GitHub Actions with normalized filenames matching the Release downloads.

**Windows (PowerShell):**

```powershell
Get-FileHash ".\HEIC.to.JPG_0.2.0_x64-setup.exe" -Algorithm SHA256
```

**macOS Apple Silicon (Terminal):**

```bash
shasum -a 256 "HEIC.to.JPG_0.2.0_aarch64.dmg"
```

Compare the output hash against the matching line in `SHA256SUMS.txt` from the same Release page.

### Why Windows SmartScreen & macOS Gatekeeper Appear

Current open-source releases are **not code-signed** with paid EV (Windows) or Apple Developer ID (macOS) certificates:

- **Windows:** SmartScreen warns on unsigned installers from new publishers. After verifying SHA-256, click **More info → Run anyway**.
- **macOS (Apple Silicon):** Bundles are **ad-hoc signed** (`signingIdentity: "-"`) so Apple Silicon does not report them as damaged, but Gatekeeper still quarantines direct GitHub downloads. After verifying SHA-256, open **System Settings → Privacy & Security → Open Anyway**, or run `xattr -cr "/Applications/HEIC to JPG.app"`.

## Third-Party Dynamic Libraries

`libheif` (`heif.dll` / `libheif.1.dylib`) and `libde265` (`libde265.dll` / `libde265.0.dylib`) are shipped as separate replaceable LGPL-3.0-or-later libraries. See [`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md) and [`src-tauri/resources/LICENSES.md`](src-tauri/resources/LICENSES.md) for license terms and replacement details.

## Reporting a Vulnerability

Please **do not** open a public issue for security vulnerabilities (such as memory-safety issues when decoding crafted `.heic` files, path traversal, or installer integrity issues).

- Use GitHub **Private Vulnerability Reporting** under the repository's **Security → Advisories → Report a vulnerability** tab.
- Include the app version, OS version, minimal reproduction steps, and (if relevant) a non-sensitive sample file.
- Do not include personal or private photos in bug or security reports.

## Supported Versions

| Version | Supported |
| ------- | --------- |
| `0.2.x` | Yes       |
| `0.1.x` | Previous  |
