# Social Posts (X / Twitter, LinkedIn) & 20-Second Short Video Script

---

## X / Twitter Launch Thread

**Tweet 1 (Hook — attach `docs/social-preview.png` or 20s demo clip):**

```text
Stop paying to convert iPhone photos on Windows & Mac.

I built a free, 100% offline HEIC → JPG converter in Rust + Tauri v2:
- Windows 10/11 (x64): 4.6 MB
- macOS Apple Silicon (M1–M6 only): 4.1 MB

No "Go Pro" paywalls. No cloud uploads. MIT open source.

Download free: https://github.com/hanssagita/heic-to-jpg/releases/latest
```

**Tweet 2 (The Problem):**

```text
On Windows: $0.99 HEVC extension nags, "free" apps that lock folders behind Pro, or sketchy sites wanting your family photos.

On Mac: Finder Quick Actions dumps JPGs next to originals with no quality slider, and Preview hangs on large batches.

You just wanted clean JPGs.
```

**Tweet 3 (What It Actually Does — attach `docs/screenshots/batch-queue.jpg`):**

```text
Drop single .heic photos or an entire nested iPhone backup folder:
- Skips .MOV Live Photos, .AAE & existing .JPGs
- Quality slider (60–100%, saved locally)
- Keeps EXIF Date Taken, upright orientation & Display P3 colors
- Never overwrites originals (photo (1).jpg)
- Parallel Rust engine + Cancel/Retry
```

**Tweet 4 (Privacy & Engineering Flex — attach `docs/screenshots/v0-2-0-about-lgpl.jpg`):**

```text
Verifiably offline — turn Wi-Fi off and it works identically:
- Zero network permissions in Tauri capabilities
- Zero telemetry, zero remote fonts
- Dynamic LGPL-3.0 libheif + libde265 (NO GPL x265)
- Checked in CI via dumpbin (Win) & otool -L + codesign (Mac)
- Unsigned/ad-hoc builds + SHA256SUMS.txt on every release

Repo: https://github.com/hanssagita/heic-to-jpg
```

---

## LinkedIn Builder Post

```text
A tiny problem shouldn't need a 150 MB Electron app, a subscription, or uploading private family photos to a stranger's server.

So I built and open-sourced HEIC to JPG — a free, 100% offline converter for both Windows 10/11 (4.6 MB installer) and Apple Silicon Macs (4.1 MB .dmg).

Tech takeaways from shipping v0.2.0 with Rust + Tauri v2:
1. Binary size matters: Using the OS WebView instead of bundling Chromium keeps Windows at 4.6 MB and macOS ARM64 at 4.1 MB.
2. Licensing traps are real: Homebrew's default libheif pulls GPL libx265. Our macOS CI compiles pinned, SHA-256-verified libde265 + libheif via CMake (@rpath, -DWITH_X265=OFF) and enforces an otool -L allowlist on every build.
3. Smoke-test the actual shipped artifact: Tauri's default hardenedRuntime blocked our ad-hoc binary from loading its own bundled @rpath/libheif.1.dylib ("different Team IDs"). Turning hardenedRuntime off for ad-hoc builds fixed it — and a CI check now prevents regressions.
4. Security through simplicity: Zero HTTP/fetch/shell permissions in Tauri's capability manifest.

MIT licensed, completely free forever:
https://github.com/hanssagita/heic-to-jpg

(Note: Apple Silicon M1–M6 only on Mac; Intel Macs are not built. Builds are unsigned/ad-hoc signed with CI-generated SHA256SUMS.txt.)

#OpenSource #Rust #Tauri #macOS #Windows #BuildInPublic
```

---

## 20-Second Short-Form Video Script (TikTok / Reels / YouTube Shorts)

**Format:** 9:16 vertical screen recording + big high-contrast captions (works completely muted).

| Time        | On Screen                                                                            | Caption Text                                         |
| ----------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| `0:00–0:03` | Show a folder of `.heic` photos refusing to upload / "Go Pro" paywall meme           | **"Stop paying to convert iPhone photos."**          |
| `0:03–0:06` | Flash installer sizes side by side (`4.6 MB` `.exe`, `4.1 MB` `.dmg`)                | **"4.6 MB Windows · 4.1 MB Mac · 100% FREE"**        |
| `0:06–0:11` | Turn Wi-Fi OFF, drag a nested folder of `.heic` + `.mov` photos into **HEIC to JPG** | **"Wi-Fi OFF. Drop an entire folder."**              |
| `0:11–0:15` | Adjust Quality slider to `92%`, click **Convert**, watch progress bar finish fast    | **"Keeps Date Taken, upright & Display P3 colors."** |
| `0:15–0:18` | Click **Show in folder** → show clean `.jpg` files (originals untouched)             | **"Originals safe. Zero uploads. Zero ads."**        |
| `0:18–0:20` | Show GitHub URL (`github.com/hanssagita/heic-to-jpg`) + Windows & Mac badges         | **"Free forever on GitHub — link in bio"**           |

**Caption / Description:**

```text
Stop paying for HEIC converters or uploading private iPhone photos to random websites.
Free, 100% offline, open-source HEIC → JPG converter:
• Windows 10/11 (4.6 MB)
• macOS Apple Silicon M1–M6 (4.1 MB)
• Zero ads, zero uploads, zero "Go Pro" traps
Search GitHub: hanssagita/heic-to-jpg
#iphone #windows #macos #tech #opensource #photography
```
