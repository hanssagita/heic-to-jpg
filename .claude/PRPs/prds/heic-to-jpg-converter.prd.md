# HEIC to JPG — Free Offline Windows Converter (v1)

## Problem Statement

iPhone and iPad users on Windows 10/11 PCs cannot natively view, edit, or batch-convert transferred `.heic` / `.heif` photos without purchasing Microsoft's HEVC extension or relying on frustrating third-party tools. Existing desktop converters paywall essential workflows (folder batch conversion, quality control, custom output folders) behind "Pro" upgrades, while web converters risk private photo uploads and free desktop alternatives often feel dated, overly technical, or introduce rotation and color bugs. Because this is our MVP focused on earning real users first, we need a completely free, 100% offline, bug-free Windows app with calm, obvious UX that any non-technical person can use immediately.

## Evidence

- **Observed market friction**: Windows 10/11 splits HEIF support across a free HEIF Image Extension and a paid $0.99 HEVC Video Extension (often absent on custom, upgraded, or corporate PCs) and ships no native batch HEIC-to-JPG workflow.
- **Reference competitor analysis**: Popular Windows converters (including the reference app evaluated during discovery) lock "Add folder", the "Quality" slider, and "Save to" folder selection behind "PRO" badges and a "Go Pro" paywall, confirming these exact three controls are the core value drivers users hit immediately after converting their first photo.
- **Known conversion quality pitfalls**: Market research across Windows HEIC tools identifies three recurring failure modes that make converters feel broken: sideways/upside-down portrait JPGs (double-applied EXIF orientation), washed-out colors (dropped Display P3 ICC profiles), and lost "Date Taken" sorting (stripped EXIF metadata) or unexpected overwrites.
- **Assumption (needs validation post-v1)**: Shipping all core conversion controls 100% free in a clean, lightweight, offline Windows app will earn strong word-of-mouth adoption among everyday iPhone-on-Windows users (validate via download/usage feedback and smoke tests with non-technical testers).

## Proposed Solution

Build the complete, **100% free and 100% offline** HEIC-to-JPG conversion application directly on top of the existing Tauri v2 (React 19 + TypeScript + Tailwind CSS v4 frontend, Rust backend) harness and locked Hallmark `Dose` design system (`design.md`, `src/tokens.css`). Users can drop individual `.heic`/`.heif` files or whole folders (or pick them via native Windows dialogs), adjust JPEG quality (`60–100`, default `92`), choose between saving next to originals or into a custom folder (mirroring subfolder layout), and run fast multi-threaded batch conversions with live per-file progress, mid-batch cancel, retry for failed items, and one-click "Show in folder". Under the hood, we reuse battle-tested libraries (`libheif-rs` dynamically linked to `heif.dll` + `libde265.dll`, `jpeg-encoder`, `img-parts`, `rayon`, `walkdir`, `tauri-plugin-dialog`, `tauri-plugin-opener`, and `lucide-react`) behind a testable `HeicDecoder` trait so both unit tests and real-fixture integration tests run reliably through `npm run verify`.

## Key Hypothesis

We believe a completely free, 100% offline Windows HEIC-to-JPG desktop app with unlocked folder batching, quality/destination controls, accurate orientation/color/EXIF handling, and an uncluttered Hallmark `Dose` UI will solve the iPhone-to-Windows photo conversion workflow for non-technical users.
We'll know we're right when everyday non-technical Windows users can convert single photos and multi-folder iPhone batches end-to-end on low-spec Windows laptops with zero orientation/color/overwrite bugs, clean `npm run verify` + Windows CI green builds, and positive initial user adoption.

## What We're NOT Building

- **Paywalls, "Go Pro" badges, license keys, or feature caps** — v1 is 100% free to maximize MVP adoption and trust.
- **PNG, WebP, AVIF, or other output formats** — JPG only in v1 to keep the UI dead simple for non-technical users (deferred to v2 if users ask).
- **Manual EXIF/metadata toggle UI** — EXIF (including Date Taken, with orientation normalized) and ICC color profiles are preserved automatically by default to avoid settings clutter (optional privacy strip toggle deferred to v2).
- **Queue image thumbnail previews** — omitted in v1 to keep memory low on low-spec laptops and avoid decoding every queued HEIC twice (can be considered in v2).
- **Photo editing, resizing, cropping, renaming templates, or watermarking** — out of scope; users convert here so they can edit/share in their preferred Windows apps.
- **Cloud sync, telemetry, analytics, auto-updater, or in-app web links** — violates the 100% offline privacy guarantee; no network calls ever leave the machine.
- **Windows Explorer right-click shell extension** — adds COM/registry installer complexity and antivirus friction; standalone drag-and-drop + picker app covers v1 cleanly.
- **macOS or Linux release installers** — primary release target is 64-bit Windows 10/11 (`x86_64` NSIS `-setup.exe`); macOS is for local development and automated test execution only.

## Success Metrics

| Metric | Target | How Measured |
|--------|--------|--------------|
| Single & folder conversion reliability | 100% pass across portrait, landscape, Display P3, nested folders, mixed `.MOV`/`.AAE`/`.JPG` folders, Unicode paths, and existing-file collisions | Rust unit/integration test suite + manual smoke test with real iPhone exports on Windows |
| Non-technical usability | First-time non-technical tester converts a folder of iPhone photos and opens the resulting JPGs without instructions in <60s | Unmoderated usability walkthrough on Windows laptop |
| Low-spec Windows performance | UI stays responsive during 500-photo batch; installer <25 MB; idle RAM <100 MB; worker threads capped at `max(1, cores - 1)` | Windows Task Manager + NSIS artifact inspection on target Windows laptop |
| Zero quality/orientation regressions | 0 sideways portrait JPGs, 0 washed-out P3 shifts, 0 overwritten user files, 0 corrupt partial JPGs after Cancel | Automated EXIF/ICC/collision/cancel tests + visual check in Windows Photos |
| Automated quality & design gate | 100% pass across `npm run verify` (typecheck, ESLint, Prettier, Hallmark `sloplint`, Vitest, `cargo fmt`, `cargo clippy`, `cargo test`) + green Windows CI NSIS build | Local `npm run verify` + GitHub Actions `ci.yml` & `build-windows.yml` |
| Initial MVP user adoption | Track real-world user installs & zero critical crash reports in first release wave | GitHub Releases download count + user feedback (TBD exact target post-launch) |

## Open Questions

- [ ] **Windows distribution & signing**: Distribute v1 via GitHub Releases (unsigned NSIS with SmartScreen note) or invest in code signing (e.g., SignPath free OSS signing if repo is public, or Azure Trusted Signing) to remove SmartScreen warnings?
- [ ] **Local macOS `libheif` availability**: Confirm installing `libheif` via Homebrew (`brew install libheif`) on the developer's macOS machine so real-fixture HEIC integration tests run locally alongside Windows CI (mock-based unit tests run everywhere either way).
- [ ] **HEVC (H.265) patent posture**: Even for a free app, verify acceptable open-source / free-distribution posture for bundling `libheif.dll` + `libde265.dll` before wide public distribution (kept behind `HeicDecoder` trait so Windows WIC remains a clean fallback).
- [ ] **Maximum practical batch size UX**: At 2,000+ queued photos, should the queue list use simple windowed/capped rendering (or standard list + summary) to stay buttery at 60fps on low-spec WebView2? (Measure during Phase 6; add lightweight virtualization only if needed.)

---

## Users & Context

**Primary User**
- **Who**: Everyday iPhone or iPad users who use a Windows 10/11 laptop or desktop PC (including low-spec hardware) and are not technical.
- **Current behavior**: Transfers photos from iPhone/iPad via USB cable, iCloud download, email, or messaging; tries to open, edit, or upload `.heic` files on Windows and hits unsupported-format errors or paywalled converter apps.
- **Trigger**: Moving a batch or folder of iPhone/iPad photos onto Windows to share with family/colleagues, upload to a website, or edit in a Windows app.
- **Success state**: Drops photos or a folder into the app, clicks Convert, watches clear progress complete quickly, clicks "Show in folder", and sees crisp, properly oriented JPGs ready to view, edit, and share.

**Job to Be Done**
When I copy HEIC photos or folders from my iPhone or iPad to my Windows PC, I want to convert them offline to clean JPGs in seconds without paywalls or cloud uploads, so I can view, edit, and share them anywhere on Windows.

**Non-Users**
- macOS/iOS-only users (Apple platforms handle HEIC natively).
- Professional photographers needing RAW processing, color grading, or 500-format scripted batch pipelines (better served by Lightroom, XnConvert, or ImageMagick).
- Technical/CLI users happy running `magick` or `ffmpeg` scripts.

---

## Solution Detail

### Core Capabilities (MoSCoW)

| Priority | Capability | Rationale |
|----------|------------|-----------|
| Must | Drag-and-drop files & folders onto window (`onDragDropEvent`) | Fastest, most natural entry point for Windows desktop users |
| Must | Native "Add photos" & "Add folder" pickers (`tauri-plugin-dialog`) | Accessible alternative to drag-and-drop; both 100% free |
| Must | Recursive folder scan filtering `.heic`/`.heif` (case-insensitive) | Real iPhone folders contain subfolders plus `.MOV`, `.AAE`, and `.JPG` files that must be skipped quietly without error |
| Must | Offline HEIC decoding (`libheif-rs` dynamic DLLs) + JPG encoding (`jpeg-encoder`) | Works on any Windows 10/11 PC without Microsoft's paid HEVC extension |
| Must | Accurate EXIF preservation (Orientation normalized to `1`) + ICC color profile preservation | Prevents sideways portraits, washed-out P3 colors, and broken "Date Taken" sorting |
| Must | Safe non-destructive output: auto-rename on collision (`photo (1).jpg`) + atomic temp-file writes + subfolder mirroring for custom output folder | Guarantees user data is never overwritten or corrupted |
| Must | Quality slider (`60–100`, default `92`) & "Save to" selector (`Same folder as originals` / `Choose folder`) | Core controls users expect, completely unlocked |
| Must | Live per-file + overall batch progress streaming (`tauri::ipc::Channel`), capped `rayon` concurrency, & non-blocking UI | Keeps low-spec laptops responsive during large folder batches |
| Must | Mid-batch Cancel, Retry failed, Remove single item, Clear queue, & "Show in folder" (`tauri-plugin-opener`) | Complete everyday recovery and completion flow for non-technical users |
| Must | Hallmark `Dose` UI (`design.md`, `src/tokens.css`), `640×480` min window support, accessible alerts & states | Delivers a genuinely crafted, non-generic visual experience that passes `sloplint` |
| Must | Offline About / Third-Party Licenses dialog (LGPL-3.0 + attribution text) | Required by `THIRD_PARTY_LICENSES.md` for dynamic `libheif`/`libde265` distribution |
| Should | Deduplicate already-queued file paths & show friendly summary when dropped items have non-HEIC files skipped | Prevents accidental duplicate conversions and explains what happened plainly |
| Should | Remember last-used Quality & Save-to preference locally (`localStorage`) | Reduces repeat friction for returning users without backend state complexity |
| Could | Keyboard shortcuts (`Ctrl+O` add photos, `Escape` close About modal) | Small desktop polish without cluttering UI |
| Won't | PNG/WebP formats, EXIF strip toggle, thumbnails, paywalls, cloud links, Explorer shell menu | Explicitly deferred or excluded to keep v1 focused, fast, and simple |

### MVP Scope

The complete v1 desktop app replacing the current Hello World shell (`src/App.tsx`):
1. **Input**: Drag-and-drop files/folders + "Add photos" + "Add folder" with recursive `.heic`/`.heif` discovery and path deduplication.
2. **Settings**: Quality slider (`60–100`, default `92`) + "Save to" (`Same folder as originals` vs `Choose folder`).
3. **Engine**: Pure Rust core (`HeicDecoder` trait + `libheif-rs` dynamic impl) + `jpeg-encoder` + EXIF (orientation-normalized) + ICC preservation + atomic non-overwriting file writes + capped `rayon` parallel batch execution + `AtomicBool` cancel.
4. **Feedback**: Queue list with per-item status, overall progress bar, Cancel, Retry failed, Clear, Remove item, and "Show in folder".
5. **Packaging & Compliance**: Windows CI (`windows-latest`) bundling `heif.dll` + `libde265.dll` (and required transitive vcpkg DLLs) into the NSIS installer, verified with `dumpbin /dependents`, plus in-app About / Licenses view.

### User Flow

1. **Launch (Empty State)**: User opens `HEIC to JPG`. Window opens at `800×600` (works down to `640×480`). Clean top bar shows `HEIC to JPG`, `Works offline`, and a subtle `About` button. Center column shows an inviting drop zone (`Drop iPhone or iPad photos here` / `HEIC and HEIF files. Everything stays on this PC.`) with `Add photos` (primary green pill) and `Add folder` (secondary outline pill), plus compact settings strip (`Quality 92%`, `Save to: Same folder as originals`).
2. **Add Photos / Folder**: User drags a folder of 120 iPhone photos onto the window (or clicks `Add folder` / `Add photos`). Window highlights cleanly on drag hover. Backend scans recursively, filters `.heic`/`.heif`, skips `.MOV`/`.AAE`/`.JPG` silently, and adds unique items to the queue. Drop zone smoothly compacts into a slim top bar (`Drop more photos` + secondary `Add photos` / `Add folder`) so the queue list gets center stage, and **`Convert` becomes the sole primary green pill button** at the bottom.
3. **Optional Settings Tweak**: User optionally slides Quality (e.g., `85%` or `92%`) or switches `Save to` from `Same folder as originals` to a custom folder via the native Windows folder picker.
4. **Convert & Live Progress**: User clicks `Convert`. Settings lock during conversion. Overall progress bar (`Converting 42 of 120 photos`) and per-row status pills (`Queued`, `Converting`, `Saved`, `Failed`) stream live from Rust via Tauri `Channel`. User can click `Cancel` at any time without corrupting files.
5. **Complete & Open**: When done, a calm success summary appears (`120 photos saved as JPG`, or partial summary with `Retry failed` if any file failed). Clicking `Show in folder` opens Windows Explorer directly at the converted photo/folder. Clicking `Clear` resets smoothly back to the empty state.

### UI & Hallmark Design Specification (`design.md` Alignment)

To ensure the app looks intentionally crafted (never generic/AI-generated, and visually distinct from the gray/blue reference screenshot), every screen strictly obeys `design.md` and `src/tokens.css`:

- **Theme**: `Dose` — warm paper canvas (`bg-paper`), soft sage-tinted cards (`bg-paper-2`, `bg-paper-3`), deep forest ink (`text-ink`, `text-ink-2`, `text-muted`), chromatic-green primary action (`bg-accent` → `hover:bg-accent-deep`, `text-accent-ink`), semantic states (`text-success`, `text-error`). Zero literal hex colors and zero default Tailwind palette utilities.
- **Typography**: `font-display` (`Schibsted Grotesk Variable`) for app title & key headings; `font-body` (`Instrument Sans Variable`) for controls & file lists; `.num` (`tabular-nums`) for counts, sizes, quality percentage, and progress.
- **Layout & Density**:
  - Top bar (`h-14`, `border-b border-rule`, `max-w-3xl`): left `HEIC to JPG`, right `Works offline` + quiet text button `About`.
  - Single centered column (`max-w-3xl`, responsive padding):
    - **No nested panels**: Drop zone, Settings strip, and Queue section are sibling blocks separated by whitespace or hairlines (`border-rule`), NEVER a `rounded-card` inside another `rounded-card`.
    - **One primary `bg-accent` pill (`h-11 rounded-pill`) per screen**:
      - Empty queue → `Add photos` is primary; `Add folder` is outline secondary.
      - Non-empty queue (idle/done) → `Convert` (or `Convert N photos`) is primary; `Add photos`, `Add folder`, `Clear`, `Show in folder` are secondary.
      - Converting → `Cancel` is secondary outline (no competing primary CTA while running).
    - **Adaptive `640×480` fit**: When items are queued, the drop zone collapses to a compact single-row drop strip so the queue list remains scrollable with fixed header + sticky footer action bar inside a `640×480` viewport.
- **Copy Voice (`design.md` + `sloplint`)**:
  - Sentence case everywhere. Plain words for non-technical users.
  - **No dashes (`-`, `–`, `—`) in UI copy**, no emoji, no invented statistics.
  - All file paths and error messages use `wrap-break-word` and `role="alert"` for errors, `role="status"` for live progress/completion announcements.
- **Motion**: Only `transform`, `opacity`, and `background-color`/`color` using `--dur-micro` (120ms) and `--dur-short` (220ms); reduced-motion media query ends transitions immediately.
- **Icons**: Minimal crisp stroke icons from `lucide-react` (upload/drop, folder, image, check, alert, x, folder-open) using `currentColor` — never raw multi-color illustrations.

### Edge Cases & Correctness Rules

| Scenario | Expected Behavior |
|----------|-------------------|
| Portrait iPhone photo with HEIF `irot` + EXIF Orientation tag | Decode via `libheif` (applies `irot` to pixels), extract EXIF, rewrite EXIF Orientation tag (`0x0112`) to `1` before embedding in JPG → displays upright everywhere |
| Wide-gamut Display P3 iPhone photo | Extract raw ICC profile from `libheif` handle and embed in JPEG APP2 segment → no washed-out skin tones or shifted greens |
| Live Photo folder (`IMG_1234.HEIC` + `IMG_1234.MOV` + `IMG_1234.AAE`) | Scanner collects `.heic`/`.heif` (case-insensitive) only; silently ignores `.mov`/`.aae`/`.jpg`; displays brief info note if some dropped files were skipped or if 0 HEIC files were found |
| Existing `IMG_1234.jpg` in destination | Never overwrite; atomically reserve `IMG_1234 (1).jpg`, `IMG_1234 (2).jpg`, etc. before parallel workers write |
| Two queued files with identical filename from different source folders saved into same custom root | If added via folder import, preserve relative subfolders (`Trip/Day1/IMG_001.jpg`, `Trip/Day2/IMG_001.jpg`); if individually picked from different folders into one custom folder, collision allocator saves `IMG_001.jpg` and `IMG_001 (1).jpg` |
| Corrupt, truncated, or renamed `.heic` (e.g., actually a PNG renamed `.heic`) | Item fails cleanly with plain-language message (`Could not read this photo. The file may be damaged.`); remaining batch items continue converting |
| User clicks `Cancel` mid-batch | `AtomicBool` flips immediately; unstarted items marked `Cancelled`; in-flight item either finishes atomically or removes its `.tmp` file; already-saved JPGs remain intact |
| Destination folder read-only, missing, or disk full | Returns clear `Result<T, String>` error surfaced in per-item row and `role="alert"` banner; temp files cleaned up |
| Very long Windows paths or Unicode names (`C:\Users\...\Liburan Bali 2026\foto.HEIC`) | Rust `PathBuf` handles UTF-8/UTF-16 natively; UI renders paths safely with `wrap-break-word` |

---

## Technical Approach

**Feasibility**: HIGH

### Architecture Notes

Strictly follows the existing 4-layer architecture (`docs/architecture.md`, `AGENTS.md`):

```text
React UI (src/App.tsx + src/components/*)
    │ pure React state + props (no direct @tauri-apps imports)
    ▼
IPC Client (src/lib/tauri.ts)         ← sole importer of @tauri-apps/* & plugin wrappers
    │ invoke(), Channel, onDragDropEvent, open(), revealItemInDir()
    ▼
Tauri Commands (src-tauri/src/commands/)  ← thin adapters, #[serde(rename_all = "camelCase")]
    │ spawn_blocking + CancellationState (Arc<AtomicBool>)
    ▼
Core Domain (src-tauri/src/core/)     ← pure Rust, ZERO Tauri runtime dependency
    ├── decoder.rs      (HeicDecoder trait + LibHeifDecoder impl)
    ├── encoder.rs      (JPEG encode + EXIF orientation normalizer + ICC attach)
    ├── scanner.rs      (recursive .heic/.heif discovery + relative path tracking)
    ├── paths.rs        (destination resolution + race-free collision allocator)
    └── batch.rs        (capped rayon execution + atomic write + cancel + progress callback)
```

### Library Selection & Licensing (Reuse Over Reinvention)

| Layer | Library | License | Purpose & Why |
|-------|---------|---------|---------------|
| Backend (Decode) | `libheif-rs` + dynamic `heif.dll` & `libde265.dll` | MIT wrapper / LGPL-3.0 DLLs | Industry-standard offline HEIC/HEIF decoder (ADR-002); works on Windows without Microsoft's HEVC extension; dynamically linked via `vcpkg` (`VCPKGRS_DYNAMIC=1`) |
| Backend (Encode) | `jpeg-encoder` | MIT / Apache-2.0 | Fast, lightweight pure-Rust JPEG encoder with configurable quality (1–100) and ICC support |
| Backend (Metadata) | `img-parts` + `kamadak-exif` (or minimal TIFF IFD0 orientation patcher in pure Rust) | MIT / Apache-2.0 / BSD-2-Clause | Injects normalized EXIF APP1 and ICC APP2 segments into JPEG cleanly without re-encoding pixels |
| Backend (Parallelism & FS) | `rayon`, `walkdir` | MIT / Apache-2.0 | Capped thread pool (`max(1, available_parallelism - 1)`) for responsive low-spec batching + safe recursive folder walk |
| Backend (Desktop UX) | `tauri-plugin-dialog`, `tauri-plugin-opener` | MIT / Apache-2.0 | Native Windows file/folder pickers (`dialog:allow-open`) and Explorer reveal (`opener:allow-reveal-item-in-dir`); least-privilege capabilities only |
| Frontend (Icons) | `lucide-react` | ISC | Clean, tree-shakeable monochrome stroke icons matching `Dose` aesthetic |
| Frontend (Controls) | Native semantic HTML (`<input type="range">`, `<button>`, `<dialog>`) styled via `src/tokens.css` | Built-in | Zero heavy UI framework bloat, effortless `sloplint` & `Design System` token compliance, rock-solid keyboard/screen-reader accessibility & Vitest testing |

*Note*: Per `AGENTS.md`, adding crates/npm packages, editing `src-tauri/tauri.conf.json`, `src-tauri/capabilities/default.json`, and `.github/workflows/` require explicit human confirmation before execution.

### IPC Contract Blueprint (`#[serde(rename_all = "camelCase")]`)

All commands keep thin adapters in `src-tauri/src/commands/` and matching TypeScript interfaces in `src/lib/tauri.ts`:

1. `scan_inputs(paths: Vec<String>) -> Result<ScanResult, String>`
   - Expands dropped/picked file and folder paths recursively.
   - Returns `{ items: QueuedPhoto[], skippedCount: number }` where `QueuedPhoto` has `{ id, sourcePath, fileName, sizeBytes, relativeDir }`.
2. `start_conversion(request: ConvertRequest, onEvent: Channel<ConversionEvent>) -> Result<BatchSummary, String>`
   - `ConvertRequest`: `{ items: ConvertItemInput[], quality: u8, outputMode: "sameFolder" | "customFolder", customOutputDir: Option<String> }`
   - `ConversionEvent` (tagged `#[serde(tag = "type", rename_all = "camelCase")]`):
     - `started { total }`
     - `itemStarted { id }`
     - `itemCompleted { id, outputPath, outputSizeBytes }`
     - `itemFailed { id, error }`
     - `itemCancelled { id }`
     - `finished { succeeded, failed, cancelled }`
3. `cancel_conversion() -> Result<(), String>`
   - Sets shared `Arc<AtomicBool>` managed via Tauri `.manage(ConversionCancelState::default())`.
4. `health_check() -> HealthStatus`
   - Retained as a lightweight diagnostic command (or kept for backend smoke verification).
5. Plugin wrappers in `src/lib/tauri.ts`:
   - `pickPhotos()`, `pickFolder()`, `pickOutputFolder()`, `revealInFolder(path)`, `subscribeDragDrop(handlers)`.

### Testing & Verification Strategy

- **Backend Pure Unit Tests (`cargo test`, runs on every OS with zero DLL needed)**:
  - `FakeDecoder` implementing `HeicDecoder` returns synthetic RGB pixels, optional raw EXIF (including Orientation = 6 / 90° CW), optional ICC bytes, or simulated decode errors.
  - Tests cover: recursive folder scanning & extension case-insensitivity (`.HEIC`, `.heic`, `.HEIF`), skipping `.MOV`/`.AAE`/`.JPG`, path deduplication, relative folder mirroring, race-free collision auto-rename (`photo (1).jpg`, `photo (2).jpg`), EXIF Orientation reset to `1`, ICC APP2 embedding, JPEG magic header + quality size delta (`quality 95 > quality 60`), atomic write cleanup on failure/cancel, capped thread pool batching, and camelCase IPC DTO serialization.
- **Backend Real HEIC Integration Tests (`cargo test`)**:
  - Small real `.heic` test fixtures committed under `src-tauri/tests/fixtures/` (tiny synthetic/public-domain HEIC generated via `sips` on macOS or minimal HEIC sample: landscape, portrait with orientation, and a corrupt/invalid file).
  - Verifies real `LibHeifDecoder` decodes pixels, produces valid readable JPEG with correct upright dimensions, preserved EXIF/ICC, and returns `Err` cleanly on corrupt input.
- **Frontend Unit & Interaction Tests (`vitest run` + RTL + `mockIPC`)**:
  - Tests every UI workflow without Tauri runtime: empty state, `Add photos`, `Add folder`, drag-and-drop hover/drop, skipped-file notice, deduplication, Quality slider changes, `Save to` toggle & custom folder selection, `Convert` progress streaming (`Channel` events), mid-batch `Cancel`, `Retry failed`, `Remove` item, `Clear`, `Show in folder`, error alerts (`role="alert"` + `wrap-break-word`), `About` / licenses modal, and `design-system.test.ts` + Hallmark `sloplint`.
- **Gate & CI Verification**:
  - Every implementation slice passes `npm run verify` locally (including the 200-line loop diff budget via `/loop-engineering`).
  - Windows CI (`ci.yml` + `build-windows.yml`) compiles with `vcpkg` dynamic `libheif`, verifies DLL linkage via `dumpbin /dependents`, runs `cargo clippy` + `cargo test`, and builds the NSIS `-setup.exe` installer.

### Technical Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| `libheif-rs` / `vcpkg` dynamic linking breaks on Windows CI or misses a transitive runtime DLL (`heif.dll`, `libde265.dll`, etc.) | High | Set `VCPKGRS_DYNAMIC=1`, install `libheif:x64-windows` + `libde265:x64-windows` in CI with cache, run `dumpbin /dependents` in CI to assert dynamic linkage & verify all non-Windows DLLs are copied into `bundle.resources` and `target/` |
| macOS dev environment lacks `libheif` C library locally | High | Install `brew install libheif` locally for real-decoder builds, AND keep `HeicDecoder` trait so pure core tests stay decoupled and fast |
| EXIF double-rotation on iPhone portrait photos | Medium | Explicitly test portrait fixture with Orientation=6; normalize EXIF tag `0x0112` to `1` after `libheif` applies `irot` transforms |
| Parallel workers race on filename collision (`IMG_001.jpg` created simultaneously) | Medium | Pre-allocate unique output paths sequentially (or behind a `Mutex<HashSet<PathBuf>>` + atomic `create_new` file reservation) before spawning `rayon` encode workers |
| 200-line loop budget in `scripts/verify.mjs` tripped by big PRs | Medium | Slice implementation into 10 small, self-contained phases (~100–180 lines each) and commit after each green gate + checker sign-off |
| Hallmark `sloplint` or `design-system.test.ts` fails on UI components | Low | Use only `src/tokens.css` utilities, keep one primary `bg-accent` pill per screen, avoid nested `rounded-card`, avoid dashes/emoji in copy, run `npm run verify -- frontend` continuously |

---

## Implementation Phases

Each phase is sized to stay within the `npm run verify` 200-line loop budget (or explicitly split into 1–2 commits when adding dependencies/CI config with human approval).

<!--
  STATUS: pending | in-progress | complete
  PARALLEL: phases that can run concurrently (e.g., "with 3" or "-")
  DEPENDS: phases that must complete first (e.g., "1, 2" or "-")
  PRP: link to generated plan file once created
-->

| # | Phase | Description | Status | Parallel | Depends | PRP Plan |
|---|-------|-------------|--------|----------|---------|----------|
| 1 | Core Path, Scanner & Collision Engine | Pure Rust recursive `.heic`/`.heif` scanner, dedupe, folder-mirror output resolver, and race-free auto-rename allocator | complete | - | - | `.claude/PRPs/reports/core-path-scanner-collision-engine-report.md` |
| 2 | Core JPEG Encoder, EXIF & ICC Pipeline | `HeicDecoder` trait + `FakeDecoder`, `jpeg-encoder`, EXIF Orientation=1 normalizer, ICC APP2 preservation, atomic temp-file write | complete | with 1 | - | `.claude/PRPs/reports/core-jpeg-encoder-exif-icc-pipeline-report.md` |
| 3 | Core Capped Batch Executor & Cancel | `rayon` capped thread pool batch runner with `AtomicBool` cancel, per-item callbacks, and unit tests | complete | - | 1, 2 | `.claude/PRPs/reports/core-capped-batch-executor-cancel-report.md` |
| 4 | Real `libheif-rs` Dynamic Decoder & CI Wiring | Wire `libheif-rs` behind `HeicDecoder`, commit tiny `.heic` fixtures, update `vcpkg` dynamic DLL bundling in Windows CI & `THIRD_PARTY_LICENSES.md` *(Human checkpoint)* | complete | - | 2 | `.claude/PRPs/reports/libheif-dynamic-decoder-and-ci-wiring-report.md` |
| 5 | Tauri Plugins, Capabilities & IPC Commands | Add `tauri-plugin-dialog` & `tauri-plugin-opener`, least-privilege capabilities, and `scan_inputs` / `start_conversion` / `cancel_conversion` commands *(Human checkpoint)* | complete | - | 3, 4 | `.claude/PRPs/reports/tauri-plugins-capabilities-ipc-commands-report.md` |
| 6 | Frontend Typed IPC Bridge & State Hook | Extend `src/lib/tauri.ts` (sole `@tauri-apps/*` wrapper) + conversion queue/settings reducer/hook (`localStorage` prefs) with Vitest tests | complete | with 5 | 3 | `.claude/PRPs/reports/frontend-typed-ipc-bridge-and-state-hook-report.md` |
| 7 | Hallmark `Dose` Shell, Drop Zone & Settings UI | Replace Hello World shell with top bar, adaptive drop zone (`Add photos` / `Add folder`), Quality slider, and `Save to` selector following `design.md` | complete | - | 6 | `.claude/PRPs/reports/hallmark-shell-dropzone-settings-ui-report.md` |
| 8 | Queue List, Progress, Cancel, Retry & Show in Folder | Build per-file queue rows, overall progress bar, Cancel/Retry/Remove/Clear, `Show in folder`, and accessible error/status regions | complete | - | 7 | `.claude/PRPs/reports/queue-list-progress-cancel-retry-ui-report.md` |
| 9 | Offline About / LGPL Licenses Modal & Polish | Add quiet `About` dialog with version + LGPL-3.0 / third-party notices, keyboard polish, `640×480` responsiveness verification, and `src/index.css` Hallmark stamp update | complete | - | 8 | `.claude/PRPs/reports/offline-about-lgpl-modal-and-polish-report.md` |
| 10 | Windows Installer Build & Target Laptop Verification | Verify green Windows CI NSIS `.exe` with bundled DLLs (`dumpbin` check), install & smoke-test real iPhone single + folder batches on Windows laptop | in-progress | - | 4, 5, 9 | `.claude/PRPs/plans/windows-installer-build-verification.plan.md` |

### Phase Details

**Phase 1: Core Path, Scanner & Collision Engine**
- **Goal**: Deterministic, pure-Rust input discovery and non-overwriting destination path planning.
- **Scope**: Add `walkdir` (human checkpoint for `Cargo.toml`), implement `src-tauri/src/core/scanner.rs` (case-insensitive `.heic`/`.heif`, recursive folder walk, skip `.mov`/`.aae`/`.jpg`, track `relative_dir`, count skipped files) and `src-tauri/src/core/paths.rs` (`same_folder` vs `custom_folder` with subfolder mirror, race-free `photo (1).jpg` collision allocator).
- **Success signal**: `npm run verify -- backend` passes with comprehensive unit tests using temporary directories (`std::env::temp_dir` / `tempfile`).

**Phase 2: Core JPEG Encoder, EXIF & ICC Pipeline**
- **Goal**: Bug-free pixel-to-JPG pipeline preserving upright orientation, Display P3 colors, and EXIF metadata safely.
- **Scope**: Add `jpeg-encoder` + `img-parts` (human checkpoint for `Cargo.toml`), define `HeicDecoder` trait & `DecodedImage` struct (`width`, `height`, `rgb`, `exif`, `icc_profile`) in `src-tauri/src/core/decoder.rs`, implement `src-tauri/src/core/encoder.rs` (encode RGB at quality `60–100`, normalize EXIF Orientation tag `0x0112` to `1`, inject EXIF APP1 + ICC APP2, atomic write via temp file + rename).
- **Success signal**: `npm run verify -- backend` passes with `FakeDecoder` tests proving JPEG validity, quality control, orientation reset, ICC preservation, and zero leftover `.tmp` files on error.

**Phase 3: Core Capped Batch Executor & Cancel**
- **Goal**: Fast, low-spec-friendly parallel batch conversion with clean cancellation and per-item progress reporting.
- **Scope**: Add `rayon` (human checkpoint for `Cargo.toml`), implement `src-tauri/src/core/batch.rs` with thread pool capped at `max(1, available_parallelism - 1)`, pre-allocated unique output paths, `Arc<AtomicBool>` cancel check, and callback/event emission (`Started`, `ItemStarted`, `ItemCompleted`, `ItemFailed`, `ItemCancelled`, `Finished`).
- **Success signal**: `npm run verify -- backend` passes tests for multi-file batching, partial failure isolation, and mid-batch cancellation.

**Phase 4: Real `libheif-rs` Dynamic Decoder & CI Wiring** *(Human Checkpoint: deps, `tauri.conf.json`, `.github/workflows/`)*
- **Goal**: Real offline HEIC decoding working locally on macOS (`brew install libheif`) and in Windows CI (`vcpkg` dynamic DLLs) with LGPL-3.0 compliance.
- **Scope**: Add `libheif-rs`, implement `LibHeifDecoder` in `src-tauri/src/core/libheif_decoder.rs` (decoding with default HEIF transform application + extracting raw EXIF & ICC metadata), add tiny real `.heic` test fixtures + integration tests, update `.github/workflows/ci.yml` & `build-windows.yml` to install/cache `vcpkg` `libheif:x64-windows` + `libde265:x64-windows` (`VCPKGRS_DYNAMIC=1`), bundle DLLs via `tauri.conf.json` `bundle.resources`, add `dumpbin /dependents` check, and update `THIRD_PARTY_LICENSES.md`.
- **Success signal**: Local `cargo test` decodes real `.heic` fixtures to upright, valid JPGs; GitHub Actions `windows-latest` CI passes tests and builds NSIS installer with side-by-side DLLs.

**Phase 5: Tauri Plugins, Capabilities & IPC Commands** *(Human Checkpoint: deps, `capabilities/default.json`)*
- **Goal**: Expose thin, typed Tauri commands and least-privilege native dialog/opener plugins.
- **Scope**: Add `tauri-plugin-dialog`, `tauri-plugin-opener` (Rust + JS packages), update `src-tauri/capabilities/default.json` (`dialog:allow-open`, `opener:allow-reveal-item-in-dir`), add `src-tauri/src/commands/convert.rs` (`scan_inputs`, `start_conversion` with `Channel<ConversionEvent>` via `spawn_blocking`, `cancel_conversion`), register in `src-tauri/src/lib.rs`, and add camelCase DTO serialization tests.
- **Success signal**: `npm run verify -- backend` passes; all IPC commands & plugin permissions compile cleanly.

**Phase 6: Frontend Typed IPC Bridge & State Hook**
- **Goal**: Clean, testable frontend state layer isolated from Tauri internals.
- **Scope**: Extend `src/lib/tauri.ts` with typed wrappers for `scanInputs`, `startConversion`, `cancelConversion`, `pickPhotos`, `pickFolder`, `pickOutputFolder`, `revealInFolder`, and `subscribeDragDrop`; create pure React state reducer/hook (`src/hooks/useConverter.ts`) managing queue deduplication, settings (`localStorage`), batch progress, cancel, retry-failed, and errors.
- **Success signal**: `npm run verify -- frontend` passes unit tests covering all state transitions and `mockIPC` calls.

**Phase 7: Hallmark `Dose` Shell, Drop Zone & Settings UI**
- **Goal**: Deliver the primary visual workspace aligned strictly with `design.md` and `src/tokens.css` (adding `lucide-react` after human checkpoint).
- **Scope**: Build top bar (`HEIC to JPG`, `Works offline`, `About`), adaptive drop zone (full hero card when empty with primary `Add photos` + secondary `Add folder`, compact drop strip when queue has items, visual drag-over state), and Settings strip (Quality slider `60–100` with `tabular-nums`, `Save to` mode toggle + custom folder picker with `wrap-break-word`).
- **Success signal**: `npm run verify -- frontend` passes (including Hallmark `sloplint` and `design-system.test.ts`); zero nested panels, one primary pill button, zero dashes/emoji in copy.

**Phase 8: Queue List, Progress, Cancel, Retry & Show in Folder**
- **Goal**: Complete the interactive conversion flow and error recovery UI.
- **Scope**: Build queue list component (per-file status, size/output info, individual `Remove` and `Show in folder`, inline error with `wrap-break-word`), overall progress bar (`role="status"`), and footer action bar (`Clear`, `Retry failed`, `Cancel`, sole primary `Convert` pill).
- **Success signal**: `npm run verify` passes full frontend interaction tests simulating add → convert → progress → complete, cancel mid-batch, partial failure + retry, and show in folder.

**Phase 9: Offline About / LGPL Licenses Modal & Polish**
- **Goal**: Ship LGPL-3.0 attribution inside the app and polish `640×480` responsiveness and accessibility.
- **Scope**: Add accessible `About` dialog showing app version, offline guarantee, and LGPL-3.0 / third-party notices (bundled offline text, zero web links); verify keyboard focus management, reduced-motion behavior, and `640×480` + `800×600` layouts; update `src/index.css` Hallmark header comment and `.ai-context/features/` notes.
- **Success signal**: `npm run verify` passes 100% green with zero warnings.

**Phase 10: Windows Installer Build & Target Laptop Verification**
- **Goal**: Prove the finished free converter works smoothly end-to-end on real Windows hardware.
- **Scope**: Trigger `build-windows.yml`, verify NSIS installer artifact size and bundled DLLs, install on target low-spec Windows laptop, convert real iPhone single photos + multi-folder batch (portrait, Display P3, Live Photo mixed folder, existing file collision, mid-batch cancel), check Windows Photos orientation/colors/Date Taken, and measure RAM/responsiveness.
- **Success signal**: Real iPhone single & folder batches convert cleanly with zero bugs; non-technical usability goal met; v1 ready to tag and share.

### Parallelism Notes

- **Phases 1 and 2** can run in parallel (pure Rust modules in separate files: `scanner.rs`/`paths.rs` vs `decoder.rs`/`encoder.rs`).
- **Phases 5 and 6** can run in parallel once the IPC DTO contract is finalized in Phase 3 (Rust commands vs TypeScript `src/lib/tauri.ts` + `useConverter.ts` using `mockIPC`).
- **Phases 7–9** are sequential UI slices keeping each commit under the 200-line `verify.mjs` diff budget.

---

## Decisions Log

| Decision | Choice | Alternatives | Rationale |
|----------|--------|--------------|-----------|
| Pricing & Positioning | 100% free, zero paywalls / Pro badges | Freemium with Pro locks (like reference screenshot) | MVP priority is earning real users and trust first; removes primary market pain point |
| Output Format (v1) | JPG only | JPG + PNG, JPG + PNG + WebP | Matches app name ("HEIC to JPG") and removes unnecessary dropdown complexity for non-technical users |
| Folder Scan & Output Layout | Recursive scan, skip non-HEIC (`.MOV`/`.AAE`/`.JPG`), mirror subfolders in custom output folder | Top-level only, or flatten all into one folder | Matches real iPhone folder exports (organized by trip/date with Live Photo sidecars) without losing organization or throwing errors |
| File Collision Strategy | Never overwrite; auto-rename `photo (1).jpg` + atomic temp-file writes | Silent overwrite, or prompt per file | Protects user photos from accidental loss and avoids interrupting batch runs with modal prompts |
| Metadata & Color Handling | Automatically preserve EXIF (Date Taken, Orientation normalized to `1`) & ICC color profile; no toggle clutter | Strip EXIF, or add visible toggle | Prevents the top two HEIC conversion bugs (sideways portraits & washed-out P3 colors) while keeping UI clean |
| Queue Thumbnails (v1) | Text-only rows with crisp icons & status | Decode HEIC thumbnails in queue | Saves RAM/CPU on low-spec Windows laptops and keeps folder import instant |
| HEIC Decoder Strategy | `libheif-rs` dynamically linked (`heif.dll` + `libde265.dll`) behind `HeicDecoder` trait | Static linking (violates LGPL), Windows WIC only (needs $0.99 HEVC extension), WASM `libheif-js` (slow/high RAM) | 100% offline on every Windows PC, LGPL-3.0 compliant, fast native Rust batching, cleanly mockable in unit tests |
| UI Component Approach | Hallmark `Dose` tokens (`src/tokens.css`) + semantic native controls + `lucide-react` | Heavy component library (MUI/Chakra/shadcn) | Zero palette drift against `design-system.test.ts` and `sloplint`, tiny bundle, clean accessibility |

---

## Research Summary

**Market Context**
- Reference desktop converters gate folder import, quality adjustment, and output folder selection behind "PRO" tiers, validating those exact controls as the core user workflow.
- Existing free offline Windows tools (CopyTrans HEIC, XnConvert, Microsoft Store utilities) trade off between outdated/technical UIs, shell-only workflows, or subtle image bugs.
- Three real-world HEIC-to-JPG pitfalls drive perceived "bugginess": EXIF double-rotation on iPhone portrait photos, Display P3 → sRGB wash-out when ICC profiles are stripped, and mixed non-HEIC files (`.MOV`/`.AAE`) in iPhone transfer folders.

**Technical Context**
- Existing repo foundation (`src/App.tsx`, `src/lib/tauri.ts`, `src-tauri/src/commands/health.rs`, `src-tauri/src/core/mod.rs`) already enforces strict UI/IPC/Core boundaries, camelCase DTOs, `Result<T, String>` error handling, `Vitest` + `mockIPC`, and `cargo test`.
- Hallmark `Dose` system (`design.md`, `src/tokens.css`, `src/design-system.test.ts`, `scripts/vendor/hallmark/sloplint.mjs`) is mechanically checked in both `npm run verify` and CI `npm run check`.
- Tauri v2 official plugins (`tauri-plugin-dialog` with `dialog:allow-open`, `tauri-plugin-opener` with `opener:allow-reveal-item-in-dir`), window `onDragDropEvent`, and streaming `tauri::ipc::Channel` provide native desktop file/folder UX without custom OS bindings.
- Windows `libheif-rs` dynamic linking requires `VCPKGRS_DYNAMIC=1`, `vcpkg install libheif:x64-windows libde265:x64-windows`, bundling runtime DLLs via `tauri.conf.json` `bundle.resources`, and verifying dynamic linkage with `dumpbin /dependents`; local macOS dev uses `brew install libheif` for real-fixture integration tests.

---

*Generated: 2026-12-28*
*Status: DRAFT - ready for validation & `/ecc-prp-plan`*
