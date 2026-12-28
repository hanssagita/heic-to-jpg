# Security & Privacy Policy

## Offline-First Privacy Guarantee

**HEIC to JPG** processes every photo strictly on your local computer. No photos, filenames, metadata, analytics, or crash reports ever leave your device.

You do not have to take our word for it — verify it yourself in under a minute:

- **Zero network permissions:** [`src-tauri/capabilities/default.json`](src-tauri/capabilities/default.json) grants only `core:default`, `dialog:allow-open`, and `opener:allow-reveal-item-in-dir` (no HTTP, fetch, shell, or external URL permissions).
- **No network or telemetry dependencies:** Inspect [`src-tauri/Cargo.toml`](src-tauri/Cargo.toml) and [`package.json`](package.json) — no analytics SDKs, update checkers, or HTTP clients are bundled.
- **No remote assets:** All UI fonts (`Schibsted Grotesk`, `Instrument Sans`) are bundled offline via Fontsource.
- **Automated LGPL & binary audit:** Every Windows build in [`.github/workflows/build-windows.yml`](.github/workflows/build-windows.yml) runs `dumpbin /DEPENDENTS` to verify `heic-to-jpg.exe` dynamically loads `heif.dll` and excludes GPL `x265`.

## Verifying Downloads (Windows)

Each public GitHub Release includes a `SHA256SUMS.txt` file generated directly by GitHub Actions. Verify your downloaded installer in PowerShell before running it:

```powershell
Get-FileHash ".\HEIC to JPG_0.1.0_x64-setup.exe" -Algorithm SHA256
```

Compare the output hash against the matching line in `SHA256SUMS.txt` from the same Release page.

### Why Windows SmartScreen Appears

Current open-source releases are **not code-signed** with a paid EV certificate. Windows SmartScreen displays a warning on unsigned installers from new publishers until reputation builds or code signing is added. If you downloaded directly from this repository's official Releases page and the SHA-256 hash matches, click **More info → Run anyway**.

## Third-Party Dynamic Libraries

`libheif` (`heif.dll`) and `libde265` (`libde265.dll`) are shipped as separate replaceable LGPL-3.0-or-later libraries. See [`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md) and [`src-tauri/resources/LICENSES.md`](src-tauri/resources/LICENSES.md) for license terms and replacement details.

## Reporting a Vulnerability

Please **do not** open a public issue for security vulnerabilities (such as memory-safety issues when decoding crafted `.heic` files, path traversal, or installer integrity issues).

- Use GitHub **Private Vulnerability Reporting** under the repository's **Security → Advisories → Report a vulnerability** tab.
- Include the app version, OS version, minimal reproduction steps, and (if relevant) a non-sensitive sample file.
- Do not include personal or private photos in bug or security reports.

## Supported Versions

| Version | Supported |
| ------- | --------- |
| `0.1.x` | Yes       |
