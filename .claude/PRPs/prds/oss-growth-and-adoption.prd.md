# HEIC to JPG — Open-Source Growth, Presentation & Distribution Upgrade

## Problem Statement

`heic-to-jpg` already solves a painful real-world problem—converting iPhone/iPad `.heic`/`.heif` photos to `.jpg` on Windows 10/11 in a verified **4.6 MB** (`4,703 KB`) native offline installer—but its GitHub repository currently looks and behaves like an internal engineering workspace rather than a public open-source product. Non-technical Windows users and open-source browsers cannot download the installer without a GitHub account (builds only upload 30-day login-gated Actions artifacts), see zero screenshots or proof of quality in `README.md`, and encounter missing open-source trust signals (`LICENSE`, `SECURITY.md`, public Releases, SmartScreen guidance). Without fixing presentation, trust, and one-click distribution, the project will suffer near-zero organic adoption despite having a dramatically smaller, faster, and cleaner product than paid and web-based alternatives.

## Evidence

- **Installer footprint already verified on Windows (`screenshoot/WhatsApp Image 2026-12-28 at 21.42.40.jpeg`)**: `HEIC to JPG_0.1.0_x64-setup.exe` is `4,703 KB` (~4.6 MB) — roughly 25–40× smaller than typical Electron or bloated commercial desktop converters.
- **Live Windows UI already validated (`screenshoot/WhatsApp Image 2026-12-28 at 21.31.50.jpeg`, `21.32.26.jpeg`, `21.32.46.jpeg`)**: Hallmark `Dose` UI renders cleanly on Windows with real iPhone `.heic` photos (`3.5–4.2 MB`) queued and offline LGPL-3.0 `About` modal working; however, all four images sit untracked in a misspelled `screenshoot/` folder with raw WhatsApp timestamps, and `21.32.46.jpeg` contains a ~24 px desktop sliver above the window titlebar that exposes a user avatar and partial name.
- **Distribution gap confirmed in codebase (`.github/workflows/build-windows.yml:69-78`)**: The workflow only runs `actions/upload-artifact@v4` with `retention-days: 30`. GitHub Actions artifacts require signing into GitHub and return a `.zip` rather than a direct `.exe` download URL—an immediate drop-off wall for non-technical users.
- **Missing OSS trust & discovery files confirmed in repo root**: No `LICENSE` file (GitHub shows no license badge or OSI classification), no `SECURITY.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `.github/ISSUE_TEMPLATE/`, `.github/PULL_REQUEST_TEMPLATE.md`, or GitHub Social Preview (`1280×640`).
- **README conversion gap (`README.md:1-106`)**: Contains zero screenshots, zero status/download/size badges, zero direct above-the-fold Download button, zero comparison against paid apps / cloud converters / Microsoft's `$0.99` HEVC extension, and puts developer setup on equal footing with end-user installation.
- **Market gap (web research)**: Commercial Windows converters (iMazing, CopyTrans, Microsoft Store apps) push upsells, trial caps, or `$0.99` codec paywalls; free web converters force users to upload private family photos to third-party servers; existing GitHub OSS HEIC utilities mostly have dated WinForms/Tkinter UIs and developer-only READMEs.
- *Assumption — needs validation post-launch*: Replacing the dev-only README and CI-only artifact flow with a visual, bold-hook GitHub landing experience + public Releases will significantly increase visitor-to-download conversion and GitHub stars.

## Proposed Solution

Transform the `hanssagita/heic-to-jpg` GitHub repository into a high-converting, instantly trustworthy open-source storefront and one-click distribution hub—without changing core app behavior or compromising the 100% free, 100% offline promise. Specifically:

1. **Sanitize and organize real visual proof**: Crop the desktop privacy sliver from the `About` screenshot, move and semantically rename all four live Windows screenshots from `screenshoot/` to `docs/screenshots/`, remove `screenshoot/`, and produce a Hallmark `Dose`-matched `1280×640` GitHub Social Preview image (`docs/social-preview.png`).
2. **Add standard open-source governance & privacy trust files**: Add a root MIT `LICENSE` (preserving dynamic LGPL-3.0-or-later compliance for `libheif`/`libde265`), a privacy-focused `SECURITY.md` explaining how anyone can verify zero network calls, `CONTRIBUTING.md`, `CHANGELOG.md`, and structured GitHub Issue/PR templates.
3. **Automate one-click public GitHub Releases**: Upgrade `.github/workflows/build-windows.yml` so pushing a `v*` tag automatically publishes a public GitHub Release with direct downloads for the NSIS installer (`*-setup.exe`), a `SHA256SUMS.txt` integrity file, and clear SmartScreen guidance.
4. **Rewrite `README.md` with bold, honest viral hooks**: Lead with an unmistakable scroll-stopping headline (*"Stop paying to open iPhone photos on Windows — 4.6 MB, 0 cloud uploads, 100% free forever"*), live badges, an instant Download CTA, clean screenshot showcase, a scannable comparison table vs. paid apps and web uploaders, a reassuring 3-step install + SmartScreen guide, an honest FAQ, and a clean collapsible section for developers.
5. **Ship `v0.1.0` and optimize GitHub metadata**: Tag the first public release, verify public unauthenticated downloads, and apply SEO-tuned GitHub repository description, topics, and Social Preview metadata.

## Key Hypothesis

We believe **turning the GitHub repo into a visual, honest-viral open-source storefront backed by one-click public GitHub Releases and MIT/privacy trust signals** will **eliminate the download, trust, and discoverability friction** for **Windows users with iPhone/iPad photos and open-source community browsers**.
We'll know we're right when **a first-time visitor with no GitHub account can go from landing on the repo to running the 4.6 MB installer in under 60 seconds, CI publishes signed-hash public Releases automatically on `v*` tags, and organic adoption reaches initial traction milestones (100+ Release downloads and 50+ GitHub stars within 30 days of public launch)**.

## What We're NOT Building

- **Standalone GitHub Pages marketing website** — Deferred to a follow-up phase; a great GitHub README + Releases flow is the highest-leverage v1 move and avoids maintaining a second frontend surface.
- **External social launch kit (Reddit/Show HN/Product Hunt/TikTok scripts)** — Explicitly scoped out of this PRD per owner scope selection; can be generated later once `v0.1.0` Release is live.
- **Windows package managers (`winget` / `scoop`)** — Deferred until after `v0.1.0` Release URLs and installer stability are proven in public hands.
- **macOS `.dmg` or Linux builds** — Out of scope for this PRD; v1 targets Windows 10/11 x64 where the HEIC pain point is acute.
- **Paid EV code-signing certificate** — Out of scope due to annual cost (`$200–$500/yr`); mitigated in v1 via transparent SmartScreen explanation, SHA-256 checksums, public CI build provenance, and verifiable open source.
- **Core app feature changes (PNG/WebP output, thumbnails, telemetry)** — Core converter v1 is already complete and verified; zero telemetry/network calls remains an inviolable product rule.

## Success Metrics

| Metric | Target | How Measured |
| --- | --- | --- |
| Public download friction (no GitHub login required) | <= 2 clicks from `README.md` to `.exe` download | Manual incognito browser test on `github.com/hanssagita/heic-to-jpg` |
| Time to value (repo visit → installer downloaded) | < 60 seconds | Manual timed walkthrough by non-technical test user |
| Installer size claim accuracy | Exact match to built `.exe` (~4.6 MB) | Verified against `v0.1.0` GitHub Release asset size + `SHA256SUMS.txt` |
| GitHub Community Profile completeness | 100% core health files present (`README`, `LICENSE`, `SECURITY`, `CONTRIBUTING`, `CHANGELOG`, Issue/PR templates) | GitHub Insights → Community Standards checklist |
| Quality gate & privacy hygiene | `npm run verify` exit 0; 0 private desktop slivers in committed screenshots; 0 broken relative image/doc links | Automated gate + manual visual inspection of every `docs/screenshots/*` image |
| 30-day organic adoption *(post-launch)* | >= 100 `v0.1.0` Release downloads & >= 50 GitHub stars | GitHub Releases API download count & repo star count |

## Open Questions

- [ ] **GitHub repo metadata (manual UI step)**: Setting the repo description, topics (`heic`, `heic-to-jpg`, `windows`, `tauri`, `rust`, `offline`, `free`, `iphone`, `converter`), and uploading `docs/social-preview.png` requires GitHub web UI access (no `gh` CLI installed locally). Owner will apply via checklist in Phase 5.
- [ ] **SmartScreen screenshot**: Should we capture one clean Windows SmartScreen screenshot (*More info → Run anyway*) on the owner's Windows laptop later to add to the install guide, or keep clear text steps for v0.1.0? (Default: clear text steps now; optional screenshot later.)
- [ ] **Installer filename spaces**: Tauri NSIS outputs `HEIC to JPG_0.1.0_x64-setup.exe` (with spaces, which GitHub Releases rewrites to `HEIC.to.JPG_0.1.0_x64-setup.exe`). Verify whether keeping Tauri's default filename or normalizing a clean release copy (`heic-to-jpg-0.1.0-x64-setup.exe`) gives cleaner `releases/latest/download/` links.
- [ ] **Release tag trigger (`v0.1.0`)**: Confirm exact timing to push tag `v0.1.0` after Phases 1–4 merge to `main` (per `AGENTS.md`, pushing/tagging requires explicit human approval).

---

## Users & Context

**Primary User (Segment A — Non-Technical Windows + iPhone/iPad User)**
- **Who**: Everyday Windows 10/11 user who transferred photos from an iPhone or iPad and suddenly sees `.heic` files that fail to open, upload, or attach to work/school portals.
- **Current behavior**: Searches Google/GitHub/Reddit for "free HEIC to JPG converter Windows", encounters sketchy upload websites, `$0.99` Microsoft Store codec nags, or "free" apps that lock batch conversion behind a "Go Pro" paywall.
- **Trigger**: Has 10–500 `.heic` photos on their PC right now and just wants clean `.jpg` files in 30 seconds without paying or uploading private photos.
- **Success state**: Sees the clean app screenshots + "4.6 MB / 100% Free / 100% Offline" proof, clicks one big Download button, understands the SmartScreen notice without panicking, installs in seconds, and converts their folder.

**Secondary User (Segment B — Open-Source Enthusiast / Developer / Power User)**
- **Who**: Reddit (`r/opensource`, `r/windows`, `r/software`), GitHub Explore, or Hacker News reader evaluating whether to install, star, recommend, or contribute to a utility.
- **Current behavior**: Scans a GitHub repo for 5 seconds looking for stack signals (Rust + Tauri v2, tiny binary size, MIT license, clean UI, verifiable offline security, active CI).
- **Trigger**: Spots a compelling headline/social card highlighting a 4.6 MB native Rust/Tauri alternative to bloated Electron or paid tools.
- **Success state**: Verifies MIT + dynamic LGPL-3.0 licensing and zero-network capabilities in 30 seconds, stars the repo, and shares it when others ask for a HEIC converter.

**Job to Be Done**
When **I find an open-source HEIC-to-JPG tool on GitHub**, I want to **instantly see what it looks like, trust that it is truly free, tiny, and offline, and download the Windows installer in one click**, so I can **convert my iPhone photos safely without paywalls, cloud uploads, or developer jargon**.

**Non-Users**
- **Enterprise IT admins requiring MSI/GPO silent deployment + EV code signing** — Deferred; v1 focuses on current-user NSIS self-install without admin prompts.
- **macOS/Linux desktop users** — macOS already opens/converts HEIC natively in Preview/Finder; cross-platform releases are not the v1 bottleneck.
- **Pro photographers needing RAW/WebP/AVIF pipelines** — Served by ImageMagick, Darktable, or XnConvert; adding pro format bloat would hurt simplicity for everyday users.

---

## Solution Detail

### Core Capabilities (MoSCoW)

| Priority | Capability | Rationale |
| --- | --- | --- |
| **Must** | Clean, cropped, semantically named screenshots in `docs/screenshots/` (and removal of raw `screenshoot/`) | Real visual proof is the #1 conversion driver on GitHub; cropping `21.32.46.jpeg` removes private desktop/name peek before publishing |
| **Must** | High-converting `README.md` with bold honest-viral hooks, shields.io badges, instant Download CTA, screenshot gallery, competitor comparison table, SmartScreen trust guide, and FAQ | Visitors decide in < 5 seconds whether to stay, download, or bounce; non-tech copy must live above the fold while dev setup moves neatly below |
| **Must** | Automated public GitHub Release publishing on `v*` tags in `build-windows.yml` with `.exe` + `SHA256SUMS.txt` | Eliminates the #1 blocker today: login-gated, expiring CI artifacts |
| **Must** | Root `LICENSE` (MIT) + `SECURITY.md` + `CONTRIBUTING.md` + `CHANGELOG.md` + GitHub Issue/PR templates | Activates GitHub's official MIT license badge, proves offline privacy claims, and makes community bug reports/PRs structured and welcoming |
| **Should** | Hallmark `Dose`-matched `1280×640` GitHub Social Preview (`docs/social-preview.png`) | Makes every link shared on X, Reddit, Discord, WhatsApp, and Slack look like a polished flagship OSS project instead of a blank GitHub card |
| **Should** | Copy-paste GitHub repository SEO metadata checklist (About description, topics, Release link) | Maximizes organic GitHub Search and Google discoverability for `"heic to jpg windows free offline"` |
| **Could** | Animated demo GIF/WebP of drag-and-drop batch conversion | Strong visual engagement boost if captured later on Windows; not blocking v0.1.0 since static crisp screenshots already exist |
| **Won't** | GitHub Pages site, Winget/Scoop, macOS `.dmg`, external launch kit | Explicitly excluded from v1 scope to ship the complete GitHub storefront cleanly and fast |

### MVP Scope

The minimum complete upgrade to validate the adoption hypothesis is Phases 1–5:
1. Sanitized, renamed screenshots in `docs/screenshots/` + `docs/social-preview.png` (and `screenshoot/` deleted).
2. Root MIT `LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, and `.github/` templates.
3. Tag-triggered GitHub Release job in `.github/workflows/build-windows.yml` attaching the NSIS `.exe` + `SHA256SUMS.txt`.
4. Conversion-engineered `README.md` using the bold-but-honest messaging framework.
5. Published `v0.1.0` GitHub Release + GitHub repo metadata updated.

### Messaging & Positioning Framework (Bold Honest-Viral Style)

- **Hero Headline**: *"Stop paying to open iPhone photos on Windows."*
- **Subheadline**: *"A tiny **4.6 MB**, **100% free**, **100% offline** HEIC-to-JPG converter built with Rust & Tauri. No paywalls. No 'Go Pro' traps. No cloud uploads. Just drag, drop, done."*
- **Core Proof Pillars (every claim backed by repo/build evidence)**:
  1. **Ridiculously Light (4.6 MB installer)** — Native Rust + Tauri v2, ~30× smaller than Electron apps; installs in seconds without admin prompts.
  2. **Zero Cloud, Zero Tracking** — Works with Wi-Fi off; Tauri capabilities (`src-tauri/capabilities/default.json`) literally contain zero network/HTTP permissions.
  3. **Actually Free Forever** — MIT-licensed open-source app with zero daily limits, zero watermarks, zero `$0.99` Microsoft HEVC codec tax, zero upsells.
  4. **Smooth Multi-Core Speed & Photo Fidelity** — Parallel Rust batch engine (`max(1, cores - 1)`), recursive folder scan (skips `.MOV`/`.AAE`), EXIF `Date Taken` + upright orientation fix, iPhone Display P3 color preserved, never overwrites originals.
- **Comparison Table (`README.md`)**: Side-by-side matrix comparing **HEIC to JPG (This App)** vs. **Paid Desktop Converters** vs. **Free Online Web Converters** vs. **Microsoft HEVC Extension** across Price, Privacy/Offline, Batch Folders, Installer Size, Ads/Upsells, and Open Source.

### User Flow

```text
Visitor lands on github.com/hanssagita/heic-to-jpg (via search, social card, or link)
  → 0–3s: Sees Hero headline + Badges (4.6 MB · 100% Offline · MIT · Latest Release) + clean Windows UI screenshot
  → 3–10s: Clicks prominent "Download for Windows (4.6 MB — Free)" button → lands on /releases/latest
  → 10–25s: Downloads HEIC to JPG_0.1.0_x64-setup.exe directly (no GitHub login needed)
  → 25–45s: Runs installer; if Windows SmartScreen appears, recalls clear "More info → Run anyway" note + optional SHA-256 verification
  → 45–60s: Drops iPhone photo folder → clicks Convert → gets crisp, upright, color-accurate JPGs
```

---

## Technical Approach

**Feasibility**: **HIGH**

**Architecture & Repo Integration Notes**
- **Existing assets to process (`screenshoot/`)**:
  - `screenshoot/WhatsApp Image 2026-12-28 at 21.31.50.jpeg` (`1198×942`) → `docs/screenshots/app-home.jpg` (clean empty state; verify/crop 1–2 px top edge if needed).
  - `screenshoot/WhatsApp Image 2026-12-28 at 21.32.26.jpeg` (`1192×939`) → `docs/screenshots/batch-queue.jpg` (active `.heic` batch queue; crop tiny top desktop sliver if visible).
  - `screenshoot/WhatsApp Image 2026-12-28 at 21.32.46.jpeg` (`1195×954`) → `docs/screenshots/about-offline-lgpl.jpg` (**must crop ~28–32 px from top** using macOS `sips` / Pillow to remove the desktop/avatar/name peek above the Windows titlebar, keeping crisp window chrome).
  - `screenshoot/WhatsApp Image 2026-12-28 at 21.42.40.jpeg` (`1585×103`) → `docs/screenshots/installer-size-4-6mb.jpg` (installer size proof: `4,703 KB`).
- **Social Preview banner (`docs/social-preview.png`, `1280×640`)**:
  - Built using the exact locked Hallmark `Dose` visual identity from `src/tokens.css` (`--color-paper: oklch(97.6% 0.011 88)`, `--color-paper-2: oklch(96.5% 0.02 160)`, `--color-accent: oklch(50% 0.13 160)`, `--color-ink: oklch(21% 0.025 170)`) composited cleanly with `docs/screenshots/app-home.jpg` (no generic dark-purple AI gradients).
- **CI Release Automation (`.github/workflows/build-windows.yml`)**:
  - Existing workflow (`lines 1–78`) already triggers on `tags: ['v*']`, builds the NSIS installer, verifies dynamic `heif.dll` / zero-`x265` linkage via `dumpbin /DEPENDENTS`, and uploads the artifact.
  - Add `permissions: contents: write` on the job (scoped narrowly to release upload), compute `SHA256SUMS.txt` via PowerShell `Get-FileHash -Algorithm SHA256`, and add a conditional release step (`if: startsWith(github.ref, 'refs/tags/v')`) using `softprops/action-gh-release@v2` (or `gh release create` preinstalled on `windows-latest`) to publish the `.exe` + `SHA256SUMS.txt` with formatted release notes.
  - **Human approval gate (`AGENTS.md`)**: Editing `.github/workflows/build-windows.yml` and pushing tags/commits require explicit human confirmation before execution.
- **Gate Compatibility (`scripts/verify.mjs`)**:
  - `scripts/verify.mjs:15` exempts `*.md` files and binary image files (`countNewFileLines` returns `0` on binary NUL bytes) from the `MAX_CHANGED_LINES = 200` diff budget.
  - Non-exempt text files (`LICENSE`, `.github/workflows/build-windows.yml`, `.github/ISSUE_TEMPLATE/*.yml`) count toward the 200-line limit; splitting Phases 1, 2, 3, and 4 into clean commits keeps every commit well under `200` non-exempt lines.
  - `prettier --check .` (`scripts/verify.mjs:33`) checks `.md`, `.yml`, and `.yaml` files — every new/edited doc and workflow file must be Prettier-formatted (`npm run format`) before `npm run verify`.
  - `sloplint.mjs` (`scripts/verify.mjs:19-27`) only lints `src/` and `index.html`, so `README.md` and `docs/` do not conflict with app-UI design lint rules.
- **Licensing Boundary (`LICENSE` vs `THIRD_PARTY_LICENSES.md`)**:
  - Root `LICENSE` covers the `heic-to-jpg` source code under **MIT License** (copyright Hans Sagita, 2026).
  - `README.md`, `LICENSE` references, `THIRD_PARTY_LICENSES.md`, and `src-tauri/resources/LICENSES.md` explicitly preserve the **LGPL-3.0-or-later** dynamic-linking terms for `libheif` (`heif.dll`) and `libde265` (`libde265.dll`) and note the existing HEVC patent review checkpoint.

**Technical Risks**

| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| Personal info leaked via uncropped desktop sliver in `21.32.46.jpeg` or `21.32.26.jpeg` | High (if unaddressed) | Visually inspect every cropped image in `docs/screenshots/` at high resolution before committing, and delete raw `screenshoot/` folder completely |
| Broken GitHub Release download URLs if Tauri's filename contains spaces (`HEIC to JPG_0.1.0_x64-setup.exe`) | Medium | Link primary README CTA to `https://github.com/hanssagita/heic-to-jpg/releases/latest` (always works regardless of version/spaces), and optionally also publish a space-free alias or document exact asset name in Release notes |
| Prettier failures on newly added `.md` or `.github/**/*.yml` files | Medium | Run `npm run format` followed by `npm run verify` on every phase before checker review |
| `v*` tag release step fails due to missing `contents: write` token permission | Medium | Explicitly declare `permissions: { contents: write }` in `.github/workflows/build-windows.yml` and test with `v0.1.0` tag |
| Over-hyped marketing copy triggers developer skepticism on GitHub/HN | Medium | Anchor every bold hook to verifiable proof (exact `4.6 MB` size screenshot, `capabilities/default.json` link, `dumpbin` LGPL check, honest SmartScreen explanation) |

---

## Implementation Phases

<!--
  STATUS: pending | in-progress | complete
  PARALLEL: phases that can run concurrently (e.g., "with 3" or "-")
  DEPENDS: phases that must complete first (e.g., "1, 2" or "-")
  PRP: link to generated plan file once created
-->

| # | Phase | Description | Status | Parallel | Depends | PRP Plan |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Visual Assets & Screenshot Hygiene | Crop privacy slivers, move & rename 4 screenshots to `docs/screenshots/`, delete `screenshoot/`, generate Hallmark-branded `docs/social-preview.png` (`1280×640`) | complete | with 2, 3 | - | `.claude/PRPs/plans/completed/visual-assets-and-screenshot-hygiene.plan.md` |
| 2 | Open-Source Governance & Trust Files | Add MIT `LICENSE`, privacy-proof `SECURITY.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, and `.github/` Issue & PR templates | complete | with 1, 3 | - | `.claude/PRPs/plans/completed/oss-governance-and-trust-files.plan.md` |
| 3 | Automated GitHub Releases & SHA-256 CI | Upgrade `.github/workflows/build-windows.yml` (human-approved) to publish public GitHub Releases on `v*` tags with `.exe`, `SHA256SUMS.txt`, and SmartScreen release notes | complete | with 1, 2 | - | `.claude/PRPs/plans/completed/automated-github-releases-and-sha256-ci.plan.md` |
| 4 | High-Converting README & Discovery Overhaul | Rewrite `README.md` with bold honest-viral hero, badges, instant Download CTA, screenshot showcase, competitor comparison table, SmartScreen guide, FAQ, and collapsible dev docs | complete | - | 1, 2, 3 | `.claude/PRPs/plans/completed/high-converting-readme-and-discovery-overhaul.plan.md` |
| 5 | Public `v0.1.0` Release & GitHub Metadata Launch | Tag & push `v0.1.0` (human-approved), verify live unauthenticated GitHub Release download + checksums, apply GitHub About description, SEO topics, and Social Preview upload | complete | - | 3, 4 | `.claude/PRPs/plans/completed/public-v0-1-0-release-and-metadata-launch.plan.md` |

### Phase Details

**Phase 1: Visual Assets & Screenshot Hygiene**
- **Goal**: Produce clean, privacy-safe, publication-ready visual assets from the 4 real Windows screenshots plus a flagship GitHub Social Preview banner.
- **Scope**:
  - Inspect and crop top desktop slivers from `screenshoot/WhatsApp Image 2026-12-28 at 21.32.46.jpeg` (and trim any stray 1–4 px edge on `21.31.50.jpeg` / `21.32.26.jpeg`).
  - Save optimized, semantically named files into `docs/screenshots/`:
    - `app-home.jpg`
    - `batch-queue.jpg`
    - `about-offline-lgpl.jpg`
    - `installer-size-4-6mb.jpg`
  - Delete the misspelled `screenshoot/` directory.
  - Generate `docs/social-preview.png` (`1280×640`) using Hallmark `Dose` palette + `app-home.jpg` + bold tagline (*"HEIC to JPG — 4.6 MB · 100% Free · 100% Offline"*).
- **Success signal**: All 5 images visually verified clean at high resolution (zero personal desktop slivers), `screenshoot/` removed, `npm run verify` exit 0.

**Phase 2: Open-Source Governance & Trust Files**
- **Goal**: Give the repo complete open-source community health, clear MIT licensing, and verifiable privacy trust signals.
- **Scope**:
  - `LICENSE` (MIT License, 2026, Hans Sagita) — clearly compatible with dynamically linked LGPL-3.0 `libheif`/`libde265` documented in `THIRD_PARTY_LICENSES.md`.
  - `SECURITY.md` — Offline privacy guarantee, exact pointers to verify zero network capabilities (`src-tauri/capabilities/default.json`, `Cargo.toml`, `dumpbin` CI checks), and vulnerability reporting flow.
  - `CONTRIBUTING.md` — Concise contributor guide referencing `AGENTS.md`, `npm run verify`, `design.md`, and LGPL dynamic-linking rules.
  - `CHANGELOG.md` — Keep a Changelog format documenting `v0.1.0` initial public release.
  - `.github/ISSUE_TEMPLATE/bug_report.yml`, `.github/ISSUE_TEMPLATE/feature_request.yml`, `.github/ISSUE_TEMPLATE/config.yml`, and `.github/PULL_REQUEST_TEMPLATE.md`.
- **Success signal**: All community files present, Prettier-clean, diff <= 200 non-exempt lines, `npm run verify` exit 0.

**Phase 3: Automated GitHub Releases & SHA-256 CI**
- **Goal**: Enable frictionless, unauthenticated 1-click installer downloads via public GitHub Releases on every `v*` tag.
- **Scope** *(requires explicit human approval per `AGENTS.md`)*:
  - Update `.github/workflows/build-windows.yml` to grant `permissions: contents: write` on the build job.
  - Generate `SHA256SUMS.txt` for the built NSIS `.exe` in `src-tauri/target/release/bundle/nsis/`.
  - Add a tag-only step (`if: startsWith(github.ref, 'refs/tags/v')`) that creates/updates the GitHub Release for `${{ github.ref_name }}` attaching `*.exe` + `SHA256SUMS.txt` and concise end-user release notes (highlights, 4.6 MB footprint, SmartScreen *More info → Run anyway* note, LGPL notice).
- **Success signal**: Workflow syntax valid, Prettier-clean, existing `dumpbin` LGPL + zero-`x265` gates preserved intact, `npm run verify` exit 0.

**Phase 4: High-Converting README & Discovery Overhaul**
- **Goal**: Turn `README.md` into an irresistible, scannable, honest-viral landing page for both everyday Windows users and GitHub/OSS developers.
- **Scope**:
  - Centered hero block: title, bold viral value-prop hook, live shields.io badges (Latest Release, Downloads, Installer Size `4.6 MB`, 100% Offline, Platform Windows 10/11, MIT License), prominent **"Download for Windows (4.6 MB — Free)"** link to `releases/latest`, and `docs/screenshots/app-home.jpg`.
  - **"Why People Switch"** scannable comparison table vs. paid apps, online upload converters, and Microsoft's `$0.99` HEVC extension.
  - **Feature Highlights + Visual Proof**: embed `batch-queue.jpg`, `installer-size-4-6mb.jpg`, and `about-offline-lgpl.jpg` with crisp captions explaining real-world benefits (tiny footprint, fast multi-core batch, upright EXIF + Display P3 color, never overwrites).
  - **3-Step Install & SmartScreen Trust Guide**: plain-English walkthrough with `More info → Run anyway` reassurance + SHA-256 verification command + link to `SECURITY.md`.
  - **Honest FAQ**: *"Why is it free?"*, *"Does it need the $0.99 Microsoft HEVC codec?"*, *"Why does SmartScreen pop up?"*, *"Does it upload my photos?"*, *"Will it overwrite my originals?"*, *"What about macOS?"*.
  - **For Developers & Contributors** (cleanly separated / `<details>` collapsible where helpful): quick start, `npm run verify`, local Windows build, project structure, and links to `CONTRIBUTING.md`, `THIRD_PARTY_LICENSES.md`, `LICENSE`.
- **Success signal**: Zero broken relative links or image paths, Prettier-clean, `npm run verify` exit 0, independent checker audit approved.

**Phase 5: Public `v0.1.0` Release & GitHub Metadata Launch**
- **Goal**: Ship the live `v0.1.0` public release and finish GitHub storefront metadata so the project is immediately ready to share publicly.
- **Scope** *(tagging/pushing requires explicit human approval)*:
  - Merge Phases 1–4 to `main`, create and push tag `v0.1.0`.
  - Inspect the resulting `Build Windows Installer` Actions run and the published `https://github.com/hanssagita/heic-to-jpg/releases/tag/v0.1.0` page (verifying `.exe`, `SHA256SUMS.txt`, and rendered `README.md` screenshots in an unauthenticated view).
  - Deliver an exact copy-paste checklist for GitHub Web Settings: About description, SEO topics (`heic`, `heic-to-jpg`, `windows`, `tauri`, `rust`, `offline`, `free`, `iphone`, `image-converter`, `libheif`), and uploading `docs/social-preview.png` under Settings → Social Preview.
- **Success signal**: Public `v0.1.0` Release live and downloadable without logging into GitHub; all README badges and images render cleanly on GitHub; Phase 10 Windows verification checkbox in `THIRD_PARTY_LICENSES.md` also closed out.

### Parallelism Notes

- **Phases 1, 2, and 3** touch completely disjoint file sets (`docs/screenshots/` + `docs/social-preview.png` vs. root governance docs + `.github/ISSUE_TEMPLATE/` vs. `.github/workflows/build-windows.yml`) and can be planned or executed in parallel.
- **Phase 4** depends on Phases 1, 2, and 3 because `README.md` embeds the exact renamed image paths from Phase 1, links to `LICENSE` / `SECURITY.md` / `CONTRIBUTING.md` / `CHANGELOG.md` from Phase 2, and relies on the public GitHub Releases download flow from Phase 3.
- **Phase 5** runs last once Phases 1–4 are verified and merged on `main`, so `v0.1.0` ships with the complete storefront, governance files, and automated Release workflow.

---

## Decisions Log

| Decision | Choice | Alternatives | Rationale |
| --- | --- | --- | --- |
| App source license | **MIT License** (root `LICENSE`) while keeping `libheif`/`libde265` dynamically linked under `LGPL-3.0-or-later` | Apache-2.0, GPL-3.0 | Maximum open-source adoption and contributor familiarity while preserving full LGPL-3.0 dynamic-linking compliance |
| Marketing & copy tone | **Bold viral hooks with 100% honest proof** | Maximum edgy clickbait; understated minimal dev tone | Captures attention on GitHub/social feeds without triggering developer skepticism—every bold claim (`4.6 MB`, `0 cloud uploads`, `$0 forever`) links to verifiable proof |
| v1 scope | **Full GitHub upgrade** (screenshots, Social Preview, governance files, Release CI + SHA-256, README overhaul, `v0.1.0` Release) | Also bundling GitHub Pages, Winget/Scoop, macOS `.dmg`, and external launch kit | Focuses on the highest-ROI bottleneck first (making GitHub itself convert visitors in 1 click) before expanding to secondary distribution channels |
| Public download mechanism | **GitHub Releases on `v*` tags** with `.exe` + `SHA256SUMS.txt` | Keep Actions artifacts only; host binaries on third-party storage | GitHub Releases provide permanent, unauthenticated, CDN-backed downloads and unlock shields.io release/download badges |
| Screenshot location & privacy | **`docs/screenshots/`** with semantic kebab-case names + top-edge crop on `21.32.46.jpeg`; delete `screenshoot/` | Keep `screenshoot/` in repo root | Fixes folder typo, removes raw WhatsApp filenames, and eliminates private desktop/name exposure above the titlebar |

---

## Research Summary

**Market Context**
- **User pain is acute on Windows**: Windows 10/11 still pushes Microsoft's `$0.99` HEVC Video Extension or fails to open iPhone `.heic` photos smoothly out of the box.
- **Commercial competitors** (iMazing, CopyTrans, Microsoft Store converters) rely on proprietary closed installers, upsell bundles, or "Go Pro" paywalls for batch folder conversion and quality controls.
- **Free web converters** fail the privacy bar—everyday users hesitate to upload personal/family photos to ad-heavy websites.
- **Open-source GitHub competitors** (e.g., `OfflineHEIC`, Python/Tkinter `Universal-Image-Converter`) solve privacy but rarely combine a modern crafted UI, tiny native Rust/Tauri footprint (~4.6 MB), EXIF/Display P3 fidelity, and conversion-focused GitHub presentation.
- **High-converting OSS desktop README patterns**: Top Tauri/Rust desktop repositories win adoption via a 3-second hero value proposition, live badges, real screenshots above the fold, 1-click Releases CTA, transparent comparison tables, and clear trust/security documentation.

**Technical Context**
- Verified local build output from `screenshoot/WhatsApp Image 2026-12-28 at 21.42.40.jpeg`: `HEIC to JPG_0.1.0_x64-setup.exe` is `4,703 KB` (~4.6 MB) — strong factual headline metric.
- Screenshot dimensions inspected via `sips`: `1198×942` (home), `1192×939` (queue), `1195×954` (about modal — has ~24 px desktop sliver at top), `1585×103` (installer size).
- `.github/workflows/build-windows.yml:1-78` already builds on `tags: ['v*']` and validates `heif.dll` / zero-`x265` via `dumpbin`; only needs `permissions: contents: write`, `SHA256SUMS.txt` generation, and a tag-gated Release publish step.
- `scripts/verify.mjs:15-45` exempts `*.md` and binary assets from the 200-line diff budget while still enforcing `prettier --check .` across markdown/YAML files.
- `src/tokens.css` provides the exact Hallmark `Dose` OKLCH palette for generating a cohesive `1280×640` GitHub Social Preview banner.

---

*Generated: 2026-12-28*
*Status: COMPLETE (manual GitHub Web UI metadata checklist delivered)*
