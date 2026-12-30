# Privacy Policy — HEIC to JPG Lite (Offline)

**Effective date:** December 30, 2026
**Product:** HEIC to JPG Lite (Offline) (`hanssoe.HEICtoJPGLiteOffline`, Microsoft Store ID `9PJT0XDXLMNV`)
**Publisher:** hanssoe

## Summary

**HEIC to JPG Lite (Offline)** collects **no personal data** and makes **no network requests**. Every photo conversion runs 100% locally on your Windows PC.

## Data We Collect

**None.** The app does **not** collect, store, transmit, sell, or share:

- Photos, image contents, or converted `.jpg` files
- File names, folder paths, or EXIF/ICC metadata
- Usage analytics, telemetry, diagnostics, or crash reports
- Personal identifiers, accounts, IP addresses, or location data

## Local Storage

Only your UI conversion preferences (selected JPEG quality `60%–100%` and last output folder path) are saved locally inside your device's app storage (`localStorage`). This data never leaves your computer and is deleted if you uninstall or reset the app.

## Network & Permissions

- **Zero network capability:** The MSIX package manifest (`AppxManifest.xml`) omits `internetClient` and all other network capabilities. The Tauri capability manifest ([`src-tauri/capabilities/default.json`](src-tauri/capabilities/default.json)) grants only `core:default`, `dialog:allow-open`, and `opener:allow-reveal-item-in-dir`.
- **No third-party SDKs or ads:** No analytics, advertising, or update-checker libraries are included.
- **File access:** The app accesses only the files and folders you explicitly select or drag into the window.

## Children's Privacy

Because the app collects no personal information from anyone, it complies with children's privacy expectations by design.

## Changes to This Policy

Any update to this policy will be published in this file at the public repository before taking effect.

## Contact

Questions or privacy inquiries: https://github.com/hanssagita/heic-to-jpg/issues
