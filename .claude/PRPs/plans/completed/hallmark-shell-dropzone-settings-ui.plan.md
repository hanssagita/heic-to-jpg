# Plan: Hallmark `Dose` Shell, Drop Zone & Settings UI

## Summary

Replace the Hello World shell in `src/App.tsx` with the Hallmark `Dose` converter workspace: clean top bar, adaptive `DropZone` (`src/components/DropZone.tsx` — full calm hero card when empty, compact strip when photos are queued), uncluttered `SettingsBar` (`src/components/SettingsBar.tsx` — Quality slider `60–100` with `tabular-nums` + `Save to` mode toggle and custom folder picker), and accessible status/error banners backed by `useConverter()`. Delivered in two verified commits (`7A` components + `lucide-react`, `7B` `App.tsx` + `App.test.tsx`) strictly honoring `design.md`, `src/tokens.css`, and Hallmark `sloplint`.

## User Story

As a non-technical iPhone or iPad user on Windows,
I want a calm, uncluttered screen where I immediately see how to drop or pick photos/folders and adjust JPEG quality or destination folder without paywalls or jargon,
So that starting a conversion feels effortless and trustworthy.

## Problem → Solution

`src/App.tsx` currently displays the Phase 0 Hello World "Check Backend Connection" shell → Wire `useConverter()` into Hallmark `Dose` components (`DropZone`, `SettingsBar`, top bar, status/alert regions) with zero default Tailwind colors, zero nested panels, one primary green pill button per screen, and full Vitest + `sloplint` verification.

## Metadata

- **Complexity**: Medium (2 verified commits: **7A** ~182 lines `DropZone.tsx` + `SettingsBar.tsx` + `lucide-react`; **7B** ~175 lines `App.tsx` + `App.test.tsx` — each <= 200 lines)
- **Source PRD**: `.claude/PRPs/prds/heic-to-jpg-converter.prd.md`
- **PRD Phase**: Phase 7 — Hallmark `Dose` Shell, Drop Zone & Settings UI
- **Estimated Files**: 5 code files (`package.json`, `src/components/DropZone.tsx`, `src/components/SettingsBar.tsx`, `src/App.tsx`, `src/App.test.tsx`) + `package-lock.json` & license docs (budget-exempt)
- **Human Checkpoint Required**: **YES** (`AGENTS.md`):
  1. Adding `lucide-react` (`^1.96.0`, ISC license) to `package.json`
  2. Replacing Hello World shell assertions in `src/App.test.tsx` with real converter workspace tests
  3. Committing Commit 7A & Commit 7B once verified & checker-approved

---

## UX Design

### Before

```
┌──────────────────────────────────────────────────────────┐
│ HEIC to JPG                               Works offline  │
├──────────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────────────────┐  │
│  │ Conversion is not ready yet                        │  │
│  │ This version is the app shell...                   │  │
│  │ [ Check Backend Connection ]                       │  │
│  └────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
```

### After (Phase 7 — Empty State & Compact Queued Drop State)

```
Empty state (800×600 / 640×480):
┌──────────────────────────────────────────────────────────┐
│ HEIC to JPG                               Works offline  │
├──────────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────────────────┐  │
│  │  [icon]  Drop iPhone or iPad photos here           │  │
│  │          HEIC and HEIF files. Everything stays     │  │
│  │          on this PC.                               │  │
│  │          [ Add photos ]  ( Add folder )            │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ Quality  ──────────●──  92%                        │  │
│  │ Save to  ( Same folder ) ( Choose folder )         │  │
│  │          [optional chosen path + Browse]           │  │
│  └────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘

Queued state: DropZone compacts to 1 row ("Drop more photos"
+ secondary Add photos / Add folder) so the queue (Phase 8)
gets center stage and Convert becomes the sole primary CTA.
```

### Interaction Changes

| Touchpoint | Before | After | Notes |
|---|---|---|---|
| Empty drop area | Hello World health card | Full `bg-paper-2` hero card with primary `Add photos` pill & secondary `Add folder` pill | Drag hover highlights cleanly (`bg-paper-3 ring-2 ring-accent`) |
| Queued drop area | N/A | Compact single-row bar with secondary `Add photos` & `Add folder` pills | Leaves vertical room at `640×480`; avoids two primary pills |
| Settings | None | Sibling `bg-paper-2` card: Quality slider (`60–100`, `tabular-nums`) + Save to (`Same folder as originals` / `Choose folder` + path + `Browse`) | Disabled cleanly during active conversion |
| Errors & notices | Health check status/alert | `role="status"` notice + `role="alert" wrap-break-word` error | Plain sentence case, zero dashes/emoji |

---

## Mandatory Reading

Files that MUST be read before implementing:

| Priority | File | Lines | Why |
|---|---|---|---|
| P0 (critical) | `design.md` | 1-45 | Locked Hallmark `Dose` system: tokens, layout, controls, voice, motion |
| P0 (critical) | `src/tokens.css` | 1-91 | Exact available utilities (`bg-paper`, `bg-paper-2`, `bg-paper-3`, `border-rule`, `text-ink`, `text-ink-2`, `text-muted`, `bg-accent`, `hover:bg-accent-deep`, `text-accent-ink`, `bg-accent-soft`, `text-error`, `text-success`, `rounded-card`, `rounded-input`, `rounded-pill`) |
| P0 (critical) | `src/design-system.test.ts` | 1-51 | Enforces zero Tailwind default palette colors & exact `sloplint` run |
| P1 (important) | `src/hooks/useConverter.ts` | 1-197 | Props/actions exposed to UI components |
| P1 (important) | `.ai-context/features/ui-design.md` | all | UI gotchas (`wrap-break-word`, no dashes, no literal colors, `base.css` layer) |

## External Documentation

| Topic | Source | Key Takeaway |
|---|---|---|
| `lucide-react` v1.96.0 | `npm view lucide-react version license` | ISC license, tree-shakeable crisp stroke icons (`FolderOpen`, `FolderPlus`, `ImagePlus`, `Upload`). Always pass `aria-hidden="true"` and size via `className="size-4"` / `size-5` using `currentColor`. |
| Hallmark Floor (`hallmark/SKILL.md`) | Local skill + `scripts/vendor/hallmark/sloplint.mjs` | Zero literal colors/default palette; never `transition-all` (explicit property transitions only); never animate `width`/`height`; never a card inside a card; never tracked caps/eyebrows/middle dots/status dots/dashes/emoji; one primary `bg-accent` pill (`h-11 rounded-pill`) per screen. |

---

## Patterns to Mirror

Code patterns discovered in the codebase. Follow these exactly.

### PRIMARY_PILL_BUTTON
```tsx
// SOURCE: src/App.tsx:41-48
<button
  type="button"
  onClick={onAddPhotos}
  disabled={disabled}
  className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-pill bg-accent px-6 font-medium text-accent-ink transition-[background-color,translate] duration-(--dur-micro) ease-out hover:bg-accent-deep active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
>
```

### SECONDARY_PILL_BUTTON
```tsx
// Matches design.md Controls ("Secondary: text or outline, same radius and height.")
className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-pill border border-rule bg-paper px-5 font-medium text-ink transition-[background-color,translate] duration-(--dur-micro) ease-out hover:bg-paper-3 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
```

### PANEL_RECIPE
```tsx
// SOURCE: src/App.tsx:33 & design.md:27
// One panel recipe: `rounded-card bg-paper-2`, no border, never a panel inside a panel.
<section aria-labelledby="drop-title" className="rounded-card bg-paper-2 p-8">
```

---

## Files to Change

| File | Action | Justification |
|---|---|---|
| `package.json` | UPDATE | Add `lucide-react` (`^1.96.0`, ISC) *(Human checkpoint)* |
| `package-lock.json`, `THIRD_PARTY_LICENSES.md`, `src-tauri/resources/LICENSES.md` | UPDATE | Lockfile & license notice for `lucide-react` *(budget-exempt)* |
| `src/components/DropZone.tsx` | CREATE | Adaptive drop zone (full hero when empty, compact strip when queued) + drag-hover + loading state |
| `src/components/SettingsBar.tsx` | CREATE | Quality slider (`60–100`) + `Save to` toggle (`Same folder as originals` / `Choose folder`) + path display |
| `src/App.tsx` | UPDATE | Replace Hello World shell with top bar + `DropZone` + `SettingsBar` + status/error banners |
| `src/App.test.tsx` | UPDATE | Replace obsolete Hello World tests with converter workspace & `mockIPC` interaction tests *(Human checkpoint)* |

## NOT Building

- Detailed `QueueList` rows, per-file status badges, overall progress bar, `Convert` / `Cancel` / `Retry failed` / `Show in folder` / `Clear` footer (Phase 8).
- Offline `About` / LGPL Licenses modal and updated `src/index.css` Hallmark stamp (Phase 9).
- Any Rust backend edits (backend is complete!).

---

## Step-by-Step Tasks

> **2-Commit Split Discipline (`scripts/verify.mjs` `MAX_CHANGED_LINES = 200`)**:
> - **Commit 7A (~180 lines)**: Tasks 1–2 (`package.json` `lucide-react`, `src/components/DropZone.tsx`, `src/components/SettingsBar.tsx`, license docs) → `npm run verify` → independent checker → commit.
> - **Commit 7B (~170 lines)**: Tasks 3–4 (`src/App.tsx`, `src/App.test.tsx`) → `npm run verify` → independent checker → commit.

### Task 1 (Commit 7A): Human Approval & Install `lucide-react`
- **ACTION**: Request human approval for installing `lucide-react` (ISC), replacing `src/App.test.tsx` shell tests, and committing 7A & 7B.
- **IMPLEMENT**: Run `npm install lucide-react`, add `lucide-react` (ISC) row to `THIRD_PARTY_LICENSES.md` and `src-tauri/resources/LICENSES.md`.
- **VALIDATE**: `npm run typecheck`

### Task 2 (Commit 7A): Create `DropZone.tsx` and `SettingsBar.tsx`
- **ACTION**: Create `src/components/DropZone.tsx` and `src/components/SettingsBar.tsx` strictly following `design.md` and `src/tokens.css`.
- **IMPLEMENT**:
  1. `src/components/DropZone.tsx` (~85 lines):
     - Props: `compact: boolean`, `isDragging: boolean`, `isScanning: boolean`, `disabled: boolean`, `onAddPhotos: () => void`, `onAddFolder: () => void`.
     - Empty (`!compact`): `rounded-card` (`bg-paper-3 ring-2 ring-accent` when `isDragging`, else `bg-paper-2`), crisp `Upload` icon inside subtle `bg-accent-soft text-accent-deep` circle (`size-12`), heading (`id="drop-title"`, `text-2xl`): `"Drop iPhone or iPad photos here"`, one-line body (`text-ink-2`): `"HEIC and HEIF files. Everything stays on this PC."`, action row with **primary** `bg-accent` pill (`Add photos` / `Scanning...`) + **secondary** outline pill (`Add folder`).
     - Compact (`compact`): slim horizontal `rounded-card` bar (`flex-wrap items-center justify-between gap-3 px-5 py-4`), `Upload` icon + `"Drop more HEIC photos here"`, and BOTH `Add photos` and `Add folder` rendered as **secondary** outline pills (`h-11 rounded-pill`) so Phase 8's `Convert` button is the sole primary pill!
     - Never nest a card inside a card, never use `transition-all`, never use dashes or emoji.
  2. `src/components/SettingsBar.tsx` (~90 lines):
     - Props: `settings: ConverterSettings`, `disabled: boolean`, `onQualityChange: (q: number) => void`, `onOutputModeChange: (mode: OutputMode) => void`, `onChooseOutputFolder: () => void`.
     - Sibling `rounded-card bg-paper-2 p-5` section (`aria-label="Conversion settings"`) with responsive layout working cleanly at `640×480` and `800×600`.
     - **Quality row**: `<label htmlFor="jpg-quality">` (`Quality`), native `<input id="jpg-quality" type="range" min={60} max={100} value={settings.quality} ... className="h-2 w-full cursor-pointer accent-accent disabled:cursor-not-allowed disabled:opacity-60" />`, `<output htmlFor="jpg-quality" className="num w-11 text-right text-sm font-medium text-ink">{settings.quality}%</output>`.
     - **Save to row** (separated by hairline `border-t border-rule pt-4`, zero nested card!): label `Save to`, two accessible toggle buttons (`aria-pressed`) in `Same folder as originals` vs `Choose folder`. Clicking `Choose folder` sets `outputMode = 'customFolder'` (and if `!settings.customOutputDir`, immediately triggers `onChooseOutputFolder()` so the user doesn't have to click twice!). When `customFolder` is active, shows current folder path (`wrap-break-word text-sm text-ink-2`) or `No folder chosen yet` + `Browse` outline button.
- **MIRROR**: `src/App.tsx:33-58` token classes and button transitions.
- **GOTCHA**:
  - `sloplint` checks ALL `.tsx` files for literal colors, default Tailwind colors (`bg-white`, `text-gray-500`), `transition-all`, dashes in copy, emoji, and nested cards!
  - Use `className="size-4 shrink-0"` on icons (`aria-hidden="true"`).
  - Run `npx prettier --write` + full `npm run verify` → independent loop checker → commit Commit 7A!
- **VALIDATE**: `npm run verify`

### Task 3 (Commit 7B): Replace Shell in `src/App.tsx` and Update `src/App.test.tsx`
- **ACTION**: Wire `useConverter()`, `DropZone`, and `SettingsBar` into `src/App.tsx`, and replace obsolete Hello World tests in `src/App.test.tsx` with full interactive converter shell tests.
- **IMPLEMENT**:
  1. `src/App.tsx` (~70 lines):
     - Top bar (`h-14 border-b border-rule`, `max-w-3xl`): `<h1 className="text-lg">HEIC to JPG</h1>` and `<p className="text-sm text-muted">Works offline</p>`.
     - `<main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-6 py-6">`:
       - `<DropZone ... compact={items.length > 0} ... />`
       - `<SettingsBar ... />`
       - If `notice`: `<p role="status" className="text-sm text-ink-2">{notice}</p>`
       - If `error`: `<p role="alert" className="wrap-break-word text-sm text-error">{error}</p>`
       - Minimal temporary queue count status (`{items.length > 0 && <p role="status" className="num text-sm text-ink-2">{items.length} photo{items.length === 1 ? '' : 's'} ready</p>}`) cleanly replaced by `QueueList` + `ActionBar` in Phase 8.
  2. `src/App.test.tsx` (~95 lines):
     - Tests empty state rendering (`HEIC to JPG`, `Works offline`, `Drop iPhone or iPad photos here`, enabled `Add photos` & `Add folder`, default `92%` quality, `Same folder as originals`).
     - Tests `Add photos` + `Add folder` via `mockIPC` (`plugin:dialog|open` + `scan_inputs`) transitioning drop zone to compact mode (`Drop more HEIC photos here`), showing queued count and skipped-file notice (`role="status"`).
     - Tests Quality slider updates percentage (`80%`) and `Choose folder` triggers native directory picker (`plugin:dialog|open`) and displays selected path with `wrap-break-word`.
     - Tests IPC scan failure shows `role="alert"` with `wrap-break-word` and `text-error`.
- **MIRROR**: `src/App.test.tsx` (`userEvent.setup()`, `mockIPC`, semantic queries `getByRole`/`findByRole`).
- **GOTCHA**: Remember to clear `window.localStorage` in `beforeEach` inside `src/App.test.tsx` so persisted settings from one test don't leak into the next!
- **VALIDATE**: `npx prettier --write src/App.tsx src/App.test.tsx && npm run verify` → independent loop checker → commit Commit 7B.

### Task 4: Promote Context, Write Report & Archive Plan
- **ACTION**: Update `.ai-context/features/ui-design.md`, write `.claude/PRPs/reports/hallmark-shell-dropzone-settings-ui-report.md`, mark Phase 7 `complete` in PRD, archive plan.

---

## Testing Strategy

### Unit & Interaction Tests (`Vitest` + RTL + `mockIPC`)

| Test | Input | Expected Output | Edge Case? |
|---|---|---|---|
| Empty workspace render | Fresh mount | `HEIC to JPG`, `Works offline`, full drop zone, `Add photos` primary, `Add folder` secondary, `92%`, `Same folder as originals` | Empty state |
| Add photos & folder → compact transition | Mock dialog + `scan_inputs` (1 HEIC + 1 skipped) | Compact bar `"Drop more HEIC photos here"`, `1 photo ready`, skipped notice in `role="status"` | Compact `640×480` flow |
| Quality slider & custom output folder | Change slider → `80`; click `Choose folder` → mock dir `'C:/Photos/JPG'` | `80%` displayed; folder path rendered with `wrap-break-word` | Settings flow |
| IPC error surfacing | Mock `scan_inputs` throws | Error shown in `role="alert"` with `wrap-break-word` and `text-error` | Error state |
| Hallmark & design system suite | `src/design-system.test.ts` + `sloplint` | Zero default Tailwind colors, zero Floor/Reflex failures | Design gate |

---

## Validation Commands

### Full Verification Gate (Each Commit)
```bash
npm run verify
```
EXPECT: Exit code `0` on Commit 7A (`<= 200` lines) and Commit 7B (`<= 200` lines) — including Hallmark `design` (`sloplint`) and `design-system.test.ts` `[PASS]`.

---

## Acceptance Criteria

- [ ] Human approval obtained for `lucide-react`, `src/App.test.tsx` update, and commits.
- [ ] `DropZone` switches cleanly between full hero (primary `Add photos`) and compact strip (both secondary) so only one primary `bg-accent` pill exists per screen.
- [ ] `SettingsBar` renders Quality (`60–100`, `tabular-nums`) and `Save to` (`Same folder as originals` / `Choose folder` + path) cleanly at `640×480` and `800×600`.
- [ ] Zero default Tailwind palette colors, zero nested cards, zero `transition-all`, zero dashes/emoji in copy.
- [ ] Full `npm run verify` passes on both 7A and 7B (`<= 200` lines) and passes independent loop-checker review.
