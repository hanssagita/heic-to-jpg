# Plan: Offline About / LGPL Licenses Modal & Polish

## Summary

Complete Phase 9 by adding an offline, accessible `About` dialog (`src/components/AboutDialog.tsx`) displaying app version, offline guarantee, and required LGPL 3.0 / third-party attribution notices (`heif.dll`, `libde265.dll`, permissive libraries) with zero external links. Polish two minor state edge cases caught in Phase 8 (`removeItem` clearing stale `summary`, `itemCompleted` clearing `error`), update the Hallmark header stamp in `src/index.css`, and verify everything in one clean commit under the 200-line `scripts/verify.mjs` diff budget.

## User Story

As a user or open-source reviewer inspecting this free offline Windows app,
I want an unobtrusive offline About view showing the app version, privacy assurance, and LGPL 3.0 library notices with keyboard-friendly open/close behavior,
So that the app is transparent, compliant with `libheif`/`libde265` LGPL terms, and feels completely finished.

## Problem → Solution

`THIRD_PARTY_LICENSES.md` still has an open checkbox to surface LGPL 3.0 notices inside the app UI, `src/index.css` still carries the Hello World shell Hallmark stamp, and `removeItem` leaves stale `summary` counts → Add `AboutDialog.tsx`, wire a quiet `About` trigger in `src/App.tsx` top bar (with `Escape` & focus restoration), apply the 2 tiny state cleanups, update `src/index.css` stamp, and cover with Vitest tests in 1 verified commit (~135 lines).

## Metadata

- **Complexity**: Small (~135 changed lines across 6 files, fits in **1 verified commit** under `MAX_CHANGED_LINES = 200`)
- **Source PRD**: `.claude/PRPs/prds/heic-to-jpg-converter.prd.md`
- **PRD Phase**: Phase 9 — Offline About / LGPL Licenses Modal & Polish
- **Estimated Files**: 6 code files (`src/components/AboutDialog.tsx`, `src/App.tsx`, `src/App.test.tsx`, `src/hooks/useConverter.ts`, `src/hooks/converterState.ts`, `src/index.css`) + `THIRD_PARTY_LICENSES.md` (budget-exempt)
- **Human Checkpoint Required**: Approval before committing (zero new dependencies, zero guarded config files).

---

## UX Design

### Before (Phase 8)

```
┌──────────────────────────────────────────────────────────┐
│ HEIC to JPG                               Works offline  │
└──────────────────────────────────────────────────────────┘
```

### After (Phase 9)

```
┌──────────────────────────────────────────────────────────┐
│ HEIC to JPG                      Works offline   (About) │
└──────────────────────────────────────────────────────────┘

Clicking "About" opens centered offline modal:
┌──────────────────────────────────────────────────────────┐
│ About HEIC to JPG                                   [ × ]│
│ Version 0.1.0                                            │
│ Converts iPhone and iPad photos to JPG directly on this  │
│ PC. Nothing is uploaded.                                 │
│ ──────────────────────────────────────────────────────── │
│ Open source licenses                                     │
│ libheif (heif.dll) and libde265 (libde265.dll) are       │
│ dynamically linked under LGPL 3.0 or later...            │
│ Tauri, React, jpeg encoder, img parts, rayon, walkdir,   │
│ lucide, Schibsted Grotesk, Instrument Sans.              │
│                                                ( Close ) │
└──────────────────────────────────────────────────────────┘
```

---

## Mandatory Reading

Files that MUST be read before implementing:

| Priority | File | Lines | Why |
|---|---|---|---|
| P0 (critical) | `design.md` | 1-45 | Hallmark `Dose` tokens, `h-11` buttons, voice (zero dashes/emoji!) |
| P0 (critical) | `src/index.css` | 1-8 | Existing Hallmark stamp comment on line 1 (linter requires valid stamp!) |
| P0 (critical) | `THIRD_PARTY_LICENSES.md` | 26-40 | Remaining LGPL-3.0 About dialog checklist item |
| P1 (important) | `src/App.tsx` & `src/App.test.tsx` | all | Top bar layout and interaction test patterns |

---

## Files to Change

| File | Action | Justification |
|---|---|---|
| `src/components/AboutDialog.tsx` | CREATE | Accessible offline About + LGPL 3.0 / third-party attribution dialog (`Escape`, backdrop click, focus management) |
| `src/App.tsx` | UPDATE | Add quiet `About` button in top bar + render `<AboutDialog />` + restore focus on close |
| `src/App.test.tsx` | UPDATE | Add test opening About dialog, asserting LGPL `heif.dll`/`libde265.dll` notices, and closing via `Escape` and `Close` button |
| `src/hooks/useConverter.ts` | UPDATE | Clear stale `summary` inside `removeItem` |
| `src/hooks/converterState.ts` | UPDATE | Clear `error: undefined` inside `itemCompleted` event handler |
| `src/index.css` | UPDATE | Update Hallmark stamp `signature` & `states` comments to reflect finished converter app |
| `THIRD_PARTY_LICENSES.md` | UPDATE | Check off About dialog LGPL-3.0 notice item *(budget-exempt)* |

## NOT Building

- External web links (`<a href="https://...">`) — stays 100% offline.
- Any Rust, Cargo, Tauri config, or CI workflow changes.

---

## Step-by-Step Tasks

### Task 1: Build `AboutDialog.tsx`
- **ACTION**: Create `src/components/AboutDialog.tsx` (~75 lines).
- **IMPLEMENT**:
  - Props: `open: boolean`, `onClose: () => void`.
  - When `!open`, return `null`.
  - `useEffect` listening for `keydown` `'Escape'` → `onClose()`, plus auto-focusing the `Close` button (`closeRef.current?.focus()`) when opened.
  - Backdrop: fixed inset overlay (`fixed inset-0 z-(--z-modal) flex items-center justify-center bg-ink/30 p-4`) clicking backdrop closes dialog (`if (e.target === e.currentTarget) onClose()`).
  - Dialog panel: `<div role="dialog" aria-modal="true" aria-labelledby="about-title" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-card bg-paper p-6 shadow-lift">` (fits cleanly inside `640×480` min window!).
  - Content (zero dashes, zero emoji, zero web links!):
    - Header row: `<h2 id="about-title" className="text-xl text-ink">About HEIC to JPG</h2>` + `X` icon button (`h-11 w-11 rounded-pill`, `aria-label="Close about dialog"`).
    - Version (`Version 0.1.0`) + offline guarantee (`Converts iPhone and iPad photos to JPG directly on this PC. Nothing is uploaded.`).
    - Hairline divider (`border-t border-rule pt-4`): `Open source licenses` heading (`text-base font-medium text-ink`), concise LGPL 3.0 paragraph naming `libheif (heif.dll)` and `libde265 (libde265.dll)` (replaceable dynamic libraries, unmodified source available on request), plus permissive credits (`Tauri, React, jpeg encoder, img parts, rayon, walkdir, lucide, Schibsted Grotesk, and Instrument Sans`).
    - Footer: `Close` outline pill button (`h-11 rounded-pill`, `active:translate-y-px`, `ref={closeRef}`).
- **GOTCHA**:
  - **Zero dashes (`-`, `–`, `—`) in UI prose!** Write `LGPL 3.0`, `jpeg encoder`, `img parts`, `Open source` (NOT `LGPL-3.0`, `open-source`, `third-party`) so Hallmark `sloplint` stays at 0 findings!
  - Use `bg-ink/30` (token color with opacity), NEVER `bg-black/30` (caught by `design-system.test.ts`!).

### Task 2: Wire `About` into `App.tsx`, Apply State Polish, Update Stamp & Tests
- **ACTION**:
  1. `src/App.tsx`: Add `aboutOpen` state + `aboutBtnRef` (restores focus to `About` button when dialog closes), add quiet `About` button (`h-11 rounded-pill px-3 text-sm font-medium text-ink-2 transition-[background-color,color,translate] duration-(--dur-micro) ease-out hover:bg-paper-2 hover:text-ink active:translate-y-px`) in header right group alongside `Works offline`, render `<AboutDialog open={aboutOpen} onClose={handleCloseAbout} />`.
  2. `src/hooks/useConverter.ts`: Add `setSummary(null);` inside `removeItem`.
  3. `src/hooks/converterState.ts`: Add `error: undefined` on `itemCompleted` branch.
  4. `src/index.css`: Update lines 2–3 Hallmark stamp (`signature: drop zone and batch queue · states: empty, queued, converting, complete, error` + updated critique line).
  5. `src/App.test.tsx`: Add test clicking `About`, verifying `role="dialog"`, `heif.dll`, `libde265.dll`, `LGPL 3.0`, closing with `Escape` (and focus returned to `About`), and reopening + closing via `Close` button.
  6. `THIRD_PARTY_LICENSES.md`: Check off About dialog item.
- **VALIDATE**: `npx prettier --write src/components/AboutDialog.tsx src/App.tsx src/App.test.tsx src/hooks/useConverter.ts src/hooks/converterState.ts src/index.css && npm run verify`

### Task 3: Independent Audit, Commit, Promote Context & Archive Plan
- **ACTION**:
  - Verify full `npm run verify` exits `0` (`<= 200` lines).
  - Have independent loop checker audit all Phase 9 changes.
  - Commit verified work.
  - Update `.ai-context/features/ui-design.md`, write `.claude/PRPs/reports/offline-about-lgpl-modal-and-polish-report.md`, mark Phase 9 `complete` in PRD, archive plan.

---

## Acceptance Criteria

- [ ] `About` dialog opens from header, displays version, offline assurance, and `libheif`/`libde265` LGPL 3.0 notices with zero external links and zero dashes/emoji.
- [ ] Dialog closes cleanly on `Escape`, backdrop click, or `Close` button, and restores focus to `About` trigger.
- [ ] `removeItem` clears stale `summary`; `itemCompleted` clears `error`.
- [ ] `src/index.css` Hallmark stamp reflects the real converter app and passes `npm run design` (`sloplint`: 0 findings).
- [ ] Full `npm run verify` exits `0` (`<= 200` lines) and passes independent loop-checker review.
