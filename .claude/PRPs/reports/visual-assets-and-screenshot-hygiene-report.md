# Implementation Report: Visual Assets & Screenshot Hygiene

## Summary

Cropped, metadata-stripped, semantically renamed, and moved all four live Windows screenshots from untracked `screenshoot/` into `docs/screenshots/`, removing the private desktop/avatar/name sliver above the titlebar in `21.32.46.jpeg` and stray left/top borders in `21.31.50.jpeg` and `21.32.26.jpeg`. Deleted the misspelled `screenshoot/` directory and generated a `1280×640` Hallmark `Dose`-matched GitHub Social Preview banner (`docs/social-preview.png`) using bundled Fontsource variable fonts rendered locally via headless Google Chrome.

## Assessment vs Reality

| Metric | Predicted (Plan) | Actual |
| --- | --- | --- |
| Complexity | Small | Small |
| Confidence | 9/10 | 9/10 |
| Files Changed | 5 created, 4 deleted | 5 created in `docs/`, 4 untracked removed (`screenshoot/`) |

## Tasks Completed

| # | Task | Status | Notes |
| --- | --- | --- | --- |
| 1 | Crop, optimize, and rename screenshots into `docs/screenshots/` | Complete | Exact crops applied, fresh RGB images saved (`quality=90`, `exif_tags=0`), visually verified clean |
| 2 | Render `1280×640` Hallmark `Dose` GitHub Social Preview | Complete | Rendered via headless Chrome using bundled `Schibsted Grotesk Variable` + `Instrument Sans Variable`; centered mockup (`padding: 40px`, `width: 544px`) |
| 3 | Remove `screenshoot/` directory | Complete | Deleted after visual inspection of all 4 replacement JPEGs |
| 4 | Run verification gate & visual checklist | Complete | `npm run verify` exited `0`, `diff-budget (0/200 changed lines)` |

## Validation Results

| Level | Status | Notes |
| --- | --- | --- |
| Static Analysis | Pass | `typecheck`, `lint`, `format`, `design`, `rustfmt`, `clippy+test` all PASS |
| Unit Tests | Pass | Existing Vitest + `cargo test` green (no code changes) |
| Build | Pass | `vite build` PASS (`0.6s`) |
| Asset Verification | Pass | `exif_tags=0` on all 5 images; `docs/social-preview.png` = `1280×640`, `115.5 KB` (`< 1 MB`) |
| Edge Cases | Pass | Privacy crop verified at high resolution on `about-offline-lgpl.jpg`; zero stray temp files in repo |

## Files Changed

| File | Action | Details |
| --- | --- | --- |
| `docs/screenshots/app-home.jpg` | CREATED | `1192×938`, `67.4 KB` (cropped `(6, 4, 1198, 942)`) |
| `docs/screenshots/batch-queue.jpg` | CREATED | `1192×933`, `85.1 KB` (cropped `(0, 6, 1192, 939)`) |
| `docs/screenshots/about-offline-lgpl.jpg` | CREATED | `1195×938`, `129.0 KB` (cropped `(0, 16, 1195, 954)`) |
| `docs/screenshots/installer-size-4-6mb.jpg` | CREATED | `1585×103`, `22.5 KB` (uncropped, metadata stripped) |
| `docs/social-preview.png` | CREATED | `1280×640`, `115.5 KB` (Hallmark `Dose` banner) |
| `screenshoot/*.jpeg` (4 files) | DELETED | Replaced by sanitized `docs/screenshots/*.jpg` |

## Deviations from Plan

- Adjusted `.right` padding in scratch `social-preview.html` from `40px 48px 40px 24px` to uniform `40px` with `.window-frame` width `544px` so the framed mockup sits dead-center in the right panel.

## Issues Encountered

- None. Headless Chrome printed benign macOS `CVDisplayLink` stderr warnings while returning exit code `0` and exact `1280×640` output.

## Tests Written

None required — pure visual asset phase (zero application code modified).

## Next Steps

- [ ] Plan/execute Phase 2 (`Open-Source Governance & Trust Files`) and/or Phase 3 (`Automated GitHub Releases & SHA-256 CI` — requires human approval for `.github/workflows/build-windows.yml`).
- [ ] Review and commit when ready (human approval required per `AGENTS.md`).
