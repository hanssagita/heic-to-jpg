# heic-to-jpg — Windows Desktop App Foundation & Project Setup

## Problem Statement

Windows users who receive or transfer iPhone HEIC photos and HEIC folders cannot natively view or batch-convert them to JPG without paying for Microsoft's HEVC extension or relying on flawed third-party tools. Existing alternatives force users to choose between privacy-risky web uploaders, paid tools, or freemium desktop apps with strict daily/batch limits (e.g., 1–10 photos/day) and degraded output quality. Before implementing conversion features for a commercial offline Windows product, we need a clean, lightweight, testable, and maintainable Windows app foundation that runs smoothly even on low-spec Windows laptops.

## Evidence

- **Observed market friction**: Windows 10/11 splits HEIF support across a free HEIF Image Extension and a paid \$0.99 HEVC Video Extension (often missing on custom/upgraded PCs or blocked in corporate environments) and provides no native batch conversion.
- **Competitor validation**: Existing offline Windows converters validate willingness to pay in the \$3.99–\$9.99 one-time range (*HEIC Studio* \$3.99 Pro, *Offline HEIC to JPG Converter* \$9.99 Pro with 3-image free cap, *HEIC to JPG Converter Offline* 10/day free cap), confirming demand for unlimited, offline, high-quality batch conversion.
- **User-reported pain**: Online converters fail on privacy/security for personal photos; existing free desktop converters impose harsh per-photo limits or lower image quality.
- **Assumption (needs validation post-v1)**: Buyers will choose a clean standalone Windows installer over Microsoft Store alternatives once the full HEIC-to-JPG feature set ships (validate via landing page / early buyer feedback after v1).

## Proposed Solution

Establish a production-ready **Tauri v2** (React + TypeScript + Vite + Tailwind CSS frontend, Rust backend) project foundation in `https://github.com/hanssagita/heic-to-jpg` focused strictly on setup, tooling, testing, and Windows installer delivery — with zero HEIC conversion implementation yet. Tauri v2 uses Windows' built-in WebView2 runtime rather than bundling Chromium, delivering a ~5–15 MB NSIS installer, ~40–80 MB idle RAM, and <0.5s startup time suited for low-spec Windows laptops, while remaining modern, widely adopted, and straightforward to maintain. Automated GitHub Actions CI on `windows-latest` will build installable Windows `.exe` artifacts directly from macOS development commits, paired with working frontend (`Vitest`) and backend (`cargo test`) unit test harnesses and commercial LGPL/license compliance scaffolding.

## Key Hypothesis

We believe a lightweight, clean Tauri v2 + Rust Windows project setup with automated Windows CI builds and dual FE/BE unit tests will provide a low-friction, low-spec-friendly foundation for building and selling an offline HEIC-to-JPG desktop converter.
We'll know we're right when the Hello World Windows NSIS installer builds cleanly in CI, installs and launches smoothly on the target low-spec Windows laptop, and all frontend + backend unit tests and lint/type checks pass out of the box.

## What We're NOT Building

- **HEIC decoding / JPG encoding implementation** — explicitly deferred to the feature implementation phase after setup is validated.
- **File/folder picker, drag-and-drop, or batch conversion UI** — deferred; this phase ships a clean Hello World shell only.
- **Native `libheif` / `libde265` DLL compilation & `vcpkg` wiring** — library architecture is decided and documented here, but binary integration happens in the conversion implementation phase.
- **Payment, licensing keys, or paywall system** — deferred until core converter MVP is working.
- **Auto-updater and commercial EV/OV code-signing certificate** — deferred until public commercial release prep.
- **macOS or Linux release installers** — primary target is Windows 10/11 64-bit (`x86_64`); macOS is used for development and local UI/test runs only.

## Success Metrics

| Metric | Target | How Measured |
|--------|--------|--------------|
| Windows installer build | Green CI build producing `.exe` (NSIS) artifact | GitHub Actions `windows-latest` workflow run |
| Target laptop install & launch | Installs & opens Hello World window cleanly in <2s | Manual smoke test on target Windows laptop |
| Low-spec footprint (Hello World) | Installer <20 MB, idle RAM <100 MB | File size inspection + Windows Task Manager |
| Automated test readiness | 100% pass for sample FE (`Vitest`) & BE (`cargo test`) unit tests | `npm test` & `cargo test` locally + in CI |
| Code quality gates | Zero lint, format, or type errors | `npm run lint`, `npm run typecheck`, `cargo clippy` |

## Open Questions

- [ ] **Commercial distribution channel**: Direct download (Gumroad/LemonSqueezy/website) vs Microsoft Store (MSIX) vs both? *(Determines later code-signing & packaging format.)*
- [ ] **HEVC patent compliance review**: Before commercial launch at scale, evaluate legal posture for bundling LGPL `libheif`/`libde265` vs fallback to Windows WIC codecs.
- [ ] **Windows `.msi` requirement**: Is NSIS `-setup.exe` sufficient for initial commercial release, or do corporate/B2B buyers also need a WiX `.msi` installer?
- [ ] **Final brand name & app identifier**: Keep `heic-to-jpg` as working slug or replace with a commercial brand name (e.g., `com.hanssagita.<brand>`) before v1 launch?

---

## Users & Context

**Primary User**
- **Who**: Windows 10/11 desktop/laptop users (including budget/low-spec hardware) who transfer iPhone HEIC photos/folders to Windows and want fast, private, full-quality JPG conversion.
- **Current behavior**: Struggles with unreadable `.heic` files, uploads personal photos to online converters despite privacy concerns, or hits daily/batch caps in free tools.
- **Trigger**: Copying a folder of iPhone photos to a Windows PC and finding Windows cannot open, upload, or batch-convert them cleanly.
- **Success state**: *(Setup phase)* Developer installs a clean Hello World `.exe` on Windows laptop and has a readable, tested codebase ready to build features; *(Product v1)* User converts single HEIC files or whole folders to full-quality JPG offline in seconds.

**Job to Be Done**
When I transfer HEIC photos or folders to my Windows laptop, I want a lightweight, offline desktop app that converts them to full-quality JPG without upload risks or daily limits, so I can view, share, and archive my photos safely and effortlessly.

**Non-Users**
- macOS/iOS-only users (Apple platforms already handle HEIC natively).
- Advanced batch photo editors needing 500+ format pipelines, scripting, or RAW color grading (served by XnConvert/ImageMagick).
- Users comfortable paying Microsoft Store / using CLI scripts (`imagemagick`/`ffmpeg`).

---

## Solution Detail

### Core Capabilities (MoSCoW)

| Priority | Capability | Rationale |
|----------|------------|-----------|
| Must | Git repository & GitHub remote (`hanssagita/heic-to-jpg`) + clean `.gitignore` | Version control, clean history, enables GitHub Actions Windows builds |
| Must | Tauri v2 + React + TypeScript + Vite + Tailwind CSS Hello World scaffold | Modern, popular, maintainable stack with lowest RAM/installer footprint for low-spec Windows |
| Must | Clean, readable folder structure (`src/` UI + `src-tauri/` Rust core) + `README.md` | Directly meets readability and maintainability criteria before feature work starts |
| Must | Frontend (`Vitest` + React Testing Library) & Backend (`cargo test`) unit test setup | Meets unit test requirement from day one for TDD on future conversion logic |
| Must | Lint, format, and typecheck scripts (ESLint, Prettier, `tsc`, `cargo clippy`, `cargo fmt`) | Keeps codebase clean and consistent as features grow |
| Must | GitHub Actions CI workflow (`windows-latest`) building NSIS `.exe` installer | Enables building/downloading real Windows installers directly from macOS dev workflow |
| Should | `THIRD_PARTY_LICENSES.md` & architecture decision doc for `libheif-rs` dynamic DLL strategy | Prepares LGPL-3.0 commercial compliance before conversion libraries are added |
| Should | Sample Tauri IPC command (`greet` / `health_check`) covered by FE + BE tests | Proves end-to-end React ↔ Rust bridge works before real conversion commands |
| Could | Optional WiX `.msi` bundle target alongside NSIS `.exe` | Useful later for enterprise Windows installs, not blocking for setup |
| Won't | Actual HEIC decoding, JPG encoding, folder batch UI, payments, code-signing | Explicitly out of scope for setup-only milestone |

### MVP Scope

A clean, committed GitHub repo containing a minimal Tauri v2 (React/TS/Vite/Tailwind + Rust) Hello World Windows desktop app with:
1. Verified local dev run, lint/typecheck, and passing unit tests (`Vitest` + `cargo test`).
2. Automated GitHub Actions `windows-latest` CI producing a downloadable NSIS `.exe` installer.
3. Documented library pick and project conventions ready for Phase 2 feature implementation.

### User Flow

1. Developer develops and runs unit tests (`npm test`, `cargo test`) and UI preview locally on macOS (or Windows).
2. Developer pushes commit to `main` (or triggers workflow) on GitHub.
3. GitHub Actions runs tests/lints and builds the Windows NSIS `-setup.exe` installer on `windows-latest`.
4. Developer downloads and installs `-setup.exe` on Windows laptop → launches lightweight Hello World app → confirms baseline readiness for feature implementation.

---

## Technical Approach

**Feasibility**: HIGH

**Architecture Notes**
- **Desktop Framework**: **Tauri v2** (uses Windows native WebView2; ~5–15 MB installer, ~40–80 MB idle RAM, <0.5s startup).
- **Frontend**: React 19 + TypeScript (strict) + Vite + Tailwind CSS v4, managed via `npm` (v11.9 already installed locally).
- **Backend**: Rust (`src-tauri/`) exposing typed Tauri commands; future conversion engine isolated in a pure Rust module/crate for fast unit testing independent of GUI.
- **Testing**: `Vitest` + `@testing-library/react` + `jsdom` (frontend); native `cargo test` (backend).
- **Windows Packaging**: NSIS (`-setup.exe`) for 64-bit Windows 10/11 (`x86_64-pc-windows-msvc`), built via GitHub Actions `windows-latest` (`tauri-apps/tauri-action` or `npm run tauri build`).
- **Selected HEIC → JPG Libraries (for next implementation phase)**:
  - **Decode**: `libheif-rs` dynamically linked against `libheif.dll` + `libde265.dll` (via `vcpkg` `libheif:x64-windows`) bundled side-by-side via Tauri `bundle.resources` for LGPL-3.0 commercial compliance.
  - **Encode**: `image` or `jpeg-encoder` (MIT/Apache-2.0) with configurable quality (default high quality, no forced downgrade).
  - **Metadata**: `kamadak-exif` / `img-parts` for optional EXIF preservation.
  - **Concurrency**: `rayon` with capped thread pool (e.g., `max(1, num_cpus - 1)`) so low-spec laptops stay responsive during batch folder conversion.
- **Local Toolchain Note**: Local macOS host has `git 2.55`, `node v24.14`, `npm 11.9`, `cargo/rustc 1.84.0` (Homebrew). Latest Tauri v2 requires newer Rust MSRV (~1.90+), so upgrading Rust (`rustup` or `brew upgrade rust`) is part of Phase 1 setup.

**Technical Risks**

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Local `rustc 1.84.0` below latest Tauri v2 MSRV | High | Upgrade Rust toolchain (`rustup` or `brew upgrade rust`) as first setup step and pin `rust-toolchain.toml` |
| LGPL-3.0 violation if `libheif` is statically linked | Medium | Enforce dynamic `.dll` linking via `vcpkg` + Tauri `bundle.resources` + `THIRD_PARTY_LICENSES.md` when conversion phase starts |
| HEVC (H.265) patent-pool exposure at commercial scale | Medium | Document as open legal checkpoint before paid launch; keep decoder behind a trait (`HeicDecoder`) so backend can swap between `libheif` and Windows WIC if needed |
| Windows SmartScreen warning on unsigned `.exe` | High | Expected for dev/testing; document click-through for personal testing and plan OV/EV or Azure Trusted Signing before commercial sale |
| WebView2 missing on unpatched Windows 10 machines | Low | Configure Tauri NSIS `webviewInstallMode` (`embedBootstrapper` or `downloadBootstrapper`) so installer handles it automatically |

---

## Implementation Phases

<!--
  STATUS: pending | in-progress | complete
  PARALLEL: phases that can run concurrently (e.g., "with 3" or "-")
  DEPENDS: phases that must complete first (e.g., "1, 2" or "-")
  PRP: link to generated plan file once created
-->

| # | Phase | Description | Status | Parallel | Depends | PRP Plan |
|---|-------|-------------|--------|----------|---------|----------|
| 1 | Repo & Toolchain Prep | Init Git/GitHub repo, `.gitignore`, upgrade Rust toolchain, pin versions | complete | - | - | `.claude/PRPs/reports/windows-app-setup-report.md` |
| 2 | Tauri v2 App Scaffold | Scaffold React + TS + Vite + Tailwind + Tauri v2 Hello World with clean folder structure & IPC health check | complete | - | 1 | `.claude/PRPs/reports/windows-app-setup-report.md` |
| 3 | Unit Tests & Quality Gates | Configure Vitest + RTL, `cargo test`, ESLint, Prettier, `tsc`, `cargo clippy` | complete | with 4 | 2 | `.claude/PRPs/reports/windows-app-setup-report.md` |
| 4 | Windows CI & Licensing Docs | Add GitHub Actions `windows-latest` CI + NSIS installer build, README, `THIRD_PARTY_LICENSES.md` | complete | with 3 | 2 | `.claude/PRPs/reports/windows-app-setup-report.md` |
| 5 | Windows Laptop Verification | Download CI `.exe`, install & smoke-test on target Windows laptop, sign off setup milestone | pending | - | 3, 4 | - |

### Phase Details

**Phase 1: Repo & Toolchain Prep**
- **Goal**: Clean Git repository connected to `https://github.com/hanssagita/heic-to-jpg` and verified up-to-date local Rust/Node toolchains.
- **Scope**: `git init`, `main` branch, `origin` remote, `README.md`, `.gitignore`, `.editorconfig`, Rust toolchain upgrade to meet Tauri v2 MSRV.
- **Success signal**: Initial commit pushed to GitHub `main`; `node -v`, `npm -v`, `rustc -V`, `cargo -V` all meet Tauri v2 requirements.

**Phase 2: Tauri v2 App Scaffold**
- **Goal**: Minimal, readable Hello World Tauri v2 desktop app running locally with a typed React ↔ Rust IPC command.
- **Scope**: Vite + React + TypeScript (strict) + Tailwind CSS frontend; Tauri v2 Rust backend (`src-tauri/`) with clean module layout (`commands/`, `core/` placeholder for future converter) and NSIS Windows config in `tauri.conf.json`.
- **Success signal**: `npm run tauri dev` launches Hello World window cleanly and invokes sample Rust command.

**Phase 3: Unit Tests & Quality Gates**
- **Goal**: Fast, reliable unit tests and static analysis on both frontend and backend.
- **Scope**: Vitest + React Testing Library sample component test; Rust `cargo test` unit test on backend command/module; ESLint + Prettier + `tsc --noEmit` + `cargo clippy` + `cargo fmt --check` npm scripts.
- **Success signal**: Single command verifies lint, typecheck, FE unit tests, and BE unit tests with 100% pass.

**Phase 4: Windows CI & Licensing Docs**
- **Goal**: Automated Windows NSIS `.exe` builds via GitHub Actions and clear setup/licensing documentation.
- **Scope**: `.github/workflows/ci.yml` (test + lint) and `.github/workflows/build-windows.yml` (`windows-latest` NSIS installer artifact upload); `README.md` dev/build guide; `THIRD_PARTY_LICENSES.md` & `docs/architecture.md` documenting the `libheif-rs` dynamic-DLL plan.
- **Success signal**: GitHub Actions run passes green and publishes downloadable `*-setup.exe` artifact.

**Phase 5: Windows Laptop Verification**
- **Goal**: Prove the real Windows installer works cleanly on target hardware before starting conversion feature work.
- **Scope**: Download NSIS `.exe` from GitHub Actions, install on Windows laptop, measure installer size & idle RAM, confirm clean launch and clean uninstall.
- **Success signal**: Hello World app installs, runs smoothly within low-spec targets, and uninstalls cleanly.

### Parallelism Notes

Phases 3 (Unit Tests & Quality Gates) and 4 (Windows CI & Licensing Docs) can run in parallel once Phase 2 (Tauri v2 App Scaffold) lands, because CI workflow files and docs do not conflict with test/linter configuration (CI simply invokes the agreed npm/cargo scripts).

---

## Decisions Log

| Decision | Choice | Alternatives | Rationale |
|----------|--------|--------------|-----------|
| Desktop Framework | Tauri v2 (React/TS + Rust) | Electron, Avalonia (.NET), WPF, Python/PySide6 | Lowest RAM (~40–80 MB) & installer size (~5–15 MB) for low-spec Windows laptops; modern web UI; Rust/Node already installed locally |
| Package Manager | `npm` (v11.9) | `pnpm`, `bun`, `yarn` | Already up-to-date on local machine (`pnpm` is outdated v7.11); zero extra setup friction |
| Windows Installer | NSIS (`-setup.exe`) | WiX `.msi`, MSIX | Lightweight, standard Windows installer, easy WebView2 bootstrapper handling, avoids WiX/VBSCRIPT setup quirks |
| Windows Build Strategy | GitHub Actions `windows-latest` + local Windows build | macOS-to-Windows cross-compilation | Native MSVC builds avoid native C/C++ cross-compile breakage (especially important later when adding `libheif` DLLs) |
| Future HEIC Library | `libheif-rs` (dynamic `.dll` via `vcpkg`) + `jpeg-encoder`/`image` | Windows WIC only, Magick.NET, WASM `libheif-js`, paid SDK | Works 100% offline even without MS Store HEVC codec; dynamic `.dll` satisfies LGPL-3.0; fast native Rust batching; \$0 SDK cost |
| Test Stack | Vitest + RTL (FE) + `cargo test` (BE) | Jest, Playwright-only | Native Vite integration (fast, zero Babel friction) + built-in Rust unit test runner |

---

## Research Summary

**Market Context**
- Offline Windows HEIC-to-JPG desktop tools exist across free personal (*iMazing HEIC Converter*, *CopyTrans HEIC*, *XnConvert*) and Microsoft Store freemium (*HEIC Studio* \$3.99 Pro, *Offline HEIC to JPG Converter* \$9.99 Pro, *HEIC to JPG Converter Offline* 10/day cap).
- Windows native HEIC handling relies on Microsoft's paid \$0.99 HEVC extension and lacks batch conversion; corporate/custom PCs frequently lack it.
- Commercial positioning opportunity: fast, 100% offline, low-spec-friendly Windows app with folder batching, lossless/configurable JPG quality, EXIF preservation, and no upload/daily-limit friction.

**Technical Context**
- Local dev environment (macOS): `git 2.55.0`, `node v24.14.0`, `npm 11.9.0`, `cargo/rustc 1.84.0` (needs upgrade for Tauri v2 MSRV 1.90+); no `.NET` or `Flutter` installed.
- Tauri v2 outperforms Electron heavily on low-spec hardware (~5–15 MB vs 150+ MB installer; ~40–80 MB vs 200–400 MB RAM).
- Commercial HEIC decoding via `libheif`/`libde265` requires LGPL-3.0 dynamic linking (`.dll` side-by-side) + attribution notices; HEVC patent-pool compliance should be reviewed prior to scaled commercial distribution.

---

*Generated: 2026-12-28*
*Status: DRAFT - needs validation*
