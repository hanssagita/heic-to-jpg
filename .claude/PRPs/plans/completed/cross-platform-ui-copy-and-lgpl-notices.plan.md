# Plan: Cross-Platform UI Copy & LGPL Notices

## Summary
Replace Windows-only wording in the UI (`this PC`, `heif.dll`-only LGPL copy) and update bundled/root license docs (`LICENSES.md`, `THIRD_PARTY_LICENSES.md`) so both Windows and macOS Apple Silicon users see accurate offline and LGPL-3.0 dynamic-library notices.

## User Story
As a macOS Apple Silicon user running HEIC to JPG, I want accurate platform-neutral offline copy and accurate macOS `.dylib` / Windows `.dll` LGPL notices, so that the app looks native and clearly states how its dynamic libraries are packaged on my OS.

## Problem → Solution
UI copy says `"Everything stays on this PC."` and `"libheif (heif.dll) and libde265 (libde265.dll)"`, while `LICENSES.md` and `THIRD_PARTY_LICENSES.md` only mention Windows `.dll` files → Update UI copy to computer-neutral wording mentioning both `.dll` (Windows) and `.dylib` (macOS), and update both license files to cover Windows and macOS dynamic libraries.

## Metadata
- **Complexity**: Small
- **Source PRD**: `.claude/PRPs/prds/macos-arm64-dmg-build.prd.md`
- **PRD Phase**: Phase 1 — Cross-Platform UI Copy & LGPL Notices
- **Estimated Files**: 5

---

## UX Design

### Before
- `DropZone.tsx`: `HEIC and HEIF files. Everything stays on this PC.`
- `AboutDialog.tsx`: `Converts iPhone and iPad photos to JPG directly on this PC. Nothing is uploaded.` and `libheif (heif.dll) and libde265 (libde265.dll) are dynamically linked...`

### After
- `DropZone.tsx`: `HEIC and HEIF files. Everything stays on your computer.`
- `AboutDialog.tsx`: `Converts iPhone and iPad photos to JPG directly on your computer. Nothing is uploaded.` and `libheif (heif.dll / libheif.dylib) and libde265 (libde265.dll / libde265.dylib) are dynamically linked as separate replaceable libraries under LGPL 3.0 or later...`

### Interaction Changes
| Touchpoint | Before | After | Notes |
| --- | --- | --- | --- |
| `DropZone` subtitle | "Everything stays on this PC." | "Everything stays on your computer." | OS-neutral |
| `AboutDialog` body | "directly on this PC" + `.dll` only | "directly on your computer" + `.dll` / `.dylib` | OS-neutral, zero dashes in UI copy (Hallmark lint) |

---

## Mandatory Reading

| Priority | File | Lines | Why |
| --- | --- | --- | --- |
| P0 | `src/components/DropZone.tsx` | 60-72 | Subtitle copy |
| P0 | `src/components/AboutDialog.tsx` | 75-96 | Offline body + LGPL notice |
| P0 | `src/App.test.tsx` | 172-196 | Existing assertions on `heif.dll` / `libde265.dll` |
| P1 | `src-tauri/resources/LICENSES.md` | all | Bundled app license notice |
| P1 | `THIRD_PARTY_LICENSES.md` | all | Repo compliance table & checklist |

## External Documentation
No external research needed — internal copy and documentation update following Hallmark `Dose` and `sloplint` rules.

---

## Patterns to Mirror

### COPY_AND_HALLMARK_RULE
// SOURCE: `src/components/AboutDialog.tsx:79-89`
Plain sentences, no em-dashes or mid-dot clutter in UI copy (per `sloplint.mjs`), no literal colors, no web links in `AboutDialog.tsx`.

### TEST_STRUCTURE
// SOURCE: `src/App.test.tsx:172-186`
Assert rendered dialog content using `@testing-library/react` `screen.getByRole('dialog')` and `.toHaveTextContent(...)`.

---

## Files to Change

| File | Action | Justification |
| --- | --- | --- |
| `src/components/DropZone.tsx` | UPDATE | Replace `"this PC"` with `"your computer"` |
| `src/components/AboutDialog.tsx` | UPDATE | Replace `"this PC"` with `"your computer"` and list both `.dll` and `.dylib` LGPL names |
| `src/App.test.tsx` | UPDATE | Assert OS-neutral copy and both `.dll` / `.dylib` notices |
| `src-tauri/resources/LICENSES.md` | UPDATE | Add macOS `.dylib` section (`Contents/Frameworks/`) alongside Windows `.dll` |
| `THIRD_PARTY_LICENSES.md` | UPDATE | Document macOS dynamic `.dylib` linkage & add macOS LGPL checklist items |

## NOT Building
- Dynamic runtime OS detection in React (`health_check` call just to switch PC/Mac wording) — unnecessary complexity; `"your computer"` and listing `.dll` / `.dylib` is cleaner, shorter, and works offline without extra IPC.
- Changing version string yet (`0.1.0` → `0.2.0` happens in Phase 5).
- Touching `design.md` or `src/tokens.css`.

---

## Step-by-Step Tasks

### Task 1: Update `src/App.test.tsx` (TDD Red)
- **ACTION**: Update the About dialog test to expect `"your computer"`, `heif.dll`, `libheif.dylib`, `libde265.dll`, and `libde265.dylib`, and check DropZone subtitle `"Everything stays on your computer."`.
- **MIRROR**: `src/App.test.tsx:12-24,172-187`.
- **GOTCHA**: Keep test focused; no new mocks needed.
- **VALIDATE**: `npm test -- src/App.test.tsx` fails as expected before implementation.

### Task 2: Update `DropZone.tsx` and `AboutDialog.tsx` (TDD Green)
- **ACTION**: Update subtitle in `DropZone.tsx` and body + LGPL notice in `AboutDialog.tsx`.
- **MIRROR**: Existing JSX and Tailwind token classes unchanged.
- **GOTCHA**: Avoid em-dashes (`—`) or double hyphens in UI copy (`sloplint.mjs` flags them).
- **VALIDATE**: `npm test -- src/App.test.tsx` passes.

### Task 3: Update `src-tauri/resources/LICENSES.md` and `THIRD_PARTY_LICENSES.md`
- **ACTION**: Document macOS Apple Silicon dynamic libraries (`libheif.1.dylib`, `libde265.0.dylib` or versioned `libheif.*.dylib` / `libde265.*.dylib` in `HEIC to JPG.app/Contents/Frameworks/`) alongside Windows `.dll` files, and add macOS LGPL checklist entries (`otool -L`, `codesign`, smoke test).
- **MIRROR**: Existing Markdown table & checklist structure in `THIRD_PARTY_LICENSES.md`.
- **GOTCHA**: Preserve Windows Phase 10 unchecked checkbox untouched.
- **VALIDATE**: `npm run verify`.

---

## Testing Strategy

### Unit Tests
| Test | Input | Expected Output | Edge Case? |
| --- | --- | --- | --- |
| Empty workspace | `<App />` | Shows `"Everything stays on your computer."` | No |
| About dialog | Click `About` | Shows `"your computer"`, `heif.dll`, `libheif.dylib`, `libde265.dll`, `libde265.dylib`, `LGPL 3.0`, `LICENSES.md` | No |

### Edge Cases Checklist
- [ ] No em-dashes or design-lint findings from Hallmark `sloplint`
- [ ] No external links added to `AboutDialog.tsx`
- [ ] Windows Phase 10 checklist item untouched in `THIRD_PARTY_LICENSES.md`

---

## Validation Commands
```bash
npm run verify
```
EXPECT: Exit code `0`, all lanes pass, diff budget well under `200` lines.

---

## Acceptance Criteria
- [ ] Zero Windows-only `"this PC"` strings remain in `src/`
- [ ] `AboutDialog.tsx`, `LICENSES.md`, and `THIRD_PARTY_LICENSES.md` cover both Windows `.dll` and macOS `.dylib`
- [ ] `npm run verify` exits `0`
- [ ] Independent checker approves diff

## Completion Checklist
- [ ] Code follows discovered patterns
- [ ] No unnecessary scope additions
- [ ] Report written and plan archived
- [ ] Committed cleanly on feature branch

## Risks
| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Hallmark `sloplint` flags punctuation or wording | Low | Low | Use plain prose, run `npm run verify` |

## Notes
Phase 1 touches only copy, tests, and license docs. Diff size ~30 lines non-exempt.
