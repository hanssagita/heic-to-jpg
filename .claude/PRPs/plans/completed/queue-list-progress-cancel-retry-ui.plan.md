# Plan: Queue List, Progress, Cancel, Retry & Show in Folder

## Summary

Complete the interactive conversion workspace by adding `QueueList` (`src/components/QueueList.tsx`) and `ActionBar` (`src/components/ActionBar.tsx`) and wiring them into `src/App.tsx` with full interaction tests in `src/App.test.tsx`. Users can inspect every queued photo, remove individual items, click the sole primary `Convert` pill button, track smooth `scaleX` progress and per-row statuses live, cancel mid-batch, retry only failed/cancelled items, clear the queue, and jump straight to saved JPGs via `Show in folder`.

## User Story

As an iPhone or iPad user converting a batch of photos on Windows,
I want to see each photo's conversion status, watch live progress, cancel or retry any failed photo, and open the converted JPGs in Windows Explorer with one click,
So that the entire conversion flow feels clear, safe, and effortless from drop to share.

## Problem → Solution

Phase 7 displays only a placeholder count (`N photos ready`) with no way to trigger conversion, view per-file status, cancel, retry, clear, or open saved JPGs → Build `QueueList` and `ActionBar` strictly adhering to `design.md` (`Dose` tokens, `scaleX` progress bar, `h-11` pills, zero nested panels, zero dashes/middle-dots/emoji) and wire them into `App.tsx`, split cleanly into two verified commits (`8A`, `8B`) under the 200-line diff budget.

## Metadata

- **Complexity**: Medium (2 verified commits: **8A** ~185 lines `QueueList.tsx` + `ActionBar.tsx`; **8B** ~120 lines `App.tsx` + `App.test.tsx` — each <= 200 lines)
- **Source PRD**: `.claude/PRPs/prds/heic-to-jpg-converter.prd.md`
- **PRD Phase**: Phase 8 — Queue List, Progress, Cancel, Retry & Show in Folder
- **Estimated Files**: 4 (`src/components/QueueList.tsx`, `src/components/ActionBar.tsx`, `src/App.tsx`, `src/App.test.tsx`)
- **Human Checkpoint Required**: Approval before committing (zero new dependencies, zero guarded config files).

---

## UX Design

### Before (Phase 7)

```
┌──────────────────────────────────────────────────────────┐
│ HEIC to JPG                               Works offline  │
├──────────────────────────────────────────────────────────┤
│ [ Compact DropZone: Drop more HEIC photos here ]         │
│ [ SettingsBar: Quality 92% | Save to ]                   │
│  3 photos ready                                          │
└──────────────────────────────────────────────────────────┘
```

### After (Phase 8 — Full Interactive Converter)

```
┌──────────────────────────────────────────────────────────┐
│ HEIC to JPG                               Works offline  │
├──────────────────────────────────────────────────────────┤
│ [ Compact DropZone: Drop more | Add photos | Add folder ]│
│ [ SettingsBar: Quality 92% | Save to ]                   │
│ ┌──────────────────────────────────────────────────────┐ │
│ │ [✓] IMG_001.HEIC   Day1  2.4 MB   Saved  [Show] [×]  │ │
│ │ ──────────────────────────────────────────────────── │ │
│ │ [!] IMG_002.HEIC   Day1  1.8 MB   Failed        [×]  │ │
│ │     Could not read this photo.                       │ │
│ └──────────────────────────────────────────────────────┘ │
│ 1 photo saved, 1 failed   [Show in folder]               │
│ ██████████░░░░░░░░░░░░ (scaleX transform bar when busy)  │
│                       (Clear) (Retry failed) [ Convert ] │
└──────────────────────────────────────────────────────────┘
```

### Interaction Changes

| Touchpoint | Before | After | Notes |
|---|---|---|---|
| Queue region | Plain count text | Scrollable `bg-paper-2` list w/ hairline row dividers (`divide-y divide-rule`), status icon/label, inline error, `Show in folder`, `Remove` | Works comfortably inside `640×480` min window (`max-h-60 overflow-y-auto`) |
| Progress & summary | None | `role="progressbar"` (`transform: scaleX`) while converting + calm `role="status"` summary + batch `Show in folder` | Never animates `width` (`Hallmark` Floor Rule #2) |
| Primary CTA | None when queued | Sole `bg-accent` `h-11 rounded-pill` `Convert` button when idle; `Cancel` outline pill while converting | Strictly 1 primary button per screen (`design.md`) |

---

## Mandatory Reading

Files that MUST be read before implementing:

| Priority | File | Lines | Why |
|---|---|---|---|
| P0 (critical) | `design.md` | 1-45 | Locked Hallmark `Dose` tokens, `h-11` pill controls, motion (`transform`/`opacity`/`color` only), voice (zero dashes/emoji) |
| P0 (critical) | `src/components/DropZone.tsx` & `SettingsBar.tsx` | all | Exact button classes (`h-11 rounded-pill`, `active:translate-y-px`, `transition-[background-color,translate]`) |
| P0 (critical) | `src/hooks/useConverter.ts` & `converterState.ts` | all | `QueuePhoto`, `savedCount`, `failedCount`, `completedCount`, `convert`, `retryFailed`, `cancel`, `removeItem`, `clearQueue`, `revealPhoto` |
| P1 (important) | `src/App.tsx` & `src/App.test.tsx` | all | Existing structure & `mockIPC` test patterns |

---

## Files to Change

| File | Action | Justification |
|---|---|---|
| `src/components/QueueList.tsx` | CREATE | Scrollable per-photo queue list with status icons, byte sizes, inline errors, `Show in folder`, and `Remove` |
| `src/components/ActionBar.tsx` | CREATE | Overall `scaleX` progress bar, completion summary, batch `Show in folder`, `Clear`, `Retry failed`, `Cancel`, and sole primary `Convert` pill |
| `src/App.tsx` | UPDATE | Replace temporary count text with `QueueList` & `ActionBar` wired to `useConverter()` |
| `src/App.test.tsx` | UPDATE | Add end-to-end UI tests for convert streaming, progress, cancel, partial failure + retry, remove, clear, and reveal |

## NOT Building

- Offline `About` / LGPL Licenses modal and `src/index.css` Hallmark stamp update (Phase 9).
- Queue image thumbnails (explicitly out of scope for v1).
- Any Rust backend edits.

---

## Step-by-Step Tasks

> **2-Commit Split Discipline (`scripts/verify.mjs` `MAX_CHANGED_LINES = 200`)**:
> - **Commit 8A (~185 lines)**: Tasks 1–2 (`src/components/QueueList.tsx`, `src/components/ActionBar.tsx`) → `npm run verify` → independent checker → commit.
> - **Commit 8B (~120 lines)**: Tasks 3–4 (`src/App.tsx`, `src/App.test.tsx`) → `npm run verify` → independent checker → commit.

### Task 1 (Commit 8A): Build `QueueList.tsx`
- **ACTION**: Create `src/components/QueueList.tsx` (~95 lines) strictly following `design.md`.
- **IMPLEMENT**:
  - Helper `formatBytes(bytes: number): string` (`0 B`, `KB`, `MB`, `GB`, plain spaces, no dashes).
  - Props: `items: QueuePhoto[]`, `isConverting: boolean`, `onRemove: (id: string) => void`, `onReveal: (path: string) => void`.
  - Renders nothing if `items.length === 0`.
  - Container: `<section aria-label="Photo queue" className="rounded-card bg-paper-2">` with `<ul className="max-h-64 divide-y divide-rule overflow-y-auto">` (single panel, hairline rows, never card-inside-card!).
  - Each `<li>`:
    - Status icon (`aria-hidden="true"`): `Check` (`text-success`), `AlertCircle` (`text-error`), `LoaderCircle` (`animate-spin text-accent-deep`), `Image` (`text-muted`), `X` (`text-muted`).
    - Filename (`truncate text-sm font-medium text-ink`), metadata row (`text-xs text-muted num` with `gap-2`: `relativeDir` if present + `formatBytes(sizeBytes)` — **NO middle dots `·`!**).
    - Inline error if `item.error`: `<p role="alert" className="mt-1 wrap-break-word text-xs text-error">{item.error}</p>`.
    - Status text (`Ready`, `Converting`, `Saved`, `Failed`, `Cancelled`) using semantic token color (`text-success`, `text-error`, `text-ink-2`, `text-muted`).
    - When `item.status === 'saved' && item.outputPath`: `Show` / `Show in folder` icon button (`FolderOpen`, `h-11 rounded-pill`, `aria-label={`Show ${item.fileName} in folder`}`, `active:translate-y-px`).
    - When `!isConverting`: `Remove` icon button (`X`, `h-11 w-11 rounded-pill`, `aria-label={`Remove ${item.fileName}`}`, `active:translate-y-px`).
- **GOTCHA**: No `·` (middle dots), no `-` (dashes) in copy, no `transition-all`, no nested `rounded-card`.

### Task 2 (Commit 8A): Build `ActionBar.tsx` & Verify 8A
- **ACTION**: Create `src/components/ActionBar.tsx` (~85 lines).
- **IMPLEMENT**:
  - Props: `total: number`, `completedCount: number`, `savedCount: number`, `failedCount: number`, `isConverting: boolean`, `isCancelling: boolean`, `isScanning: boolean`, `summary: BatchSummary | null`, `firstSavedPath: string | null`, `onConvert: () => void`, `onCancel: () => void`, `onRetryFailed: () => void`, `onClear: () => void`, `onReveal: (path: string) => void`.
  - Renders nothing when `total === 0`.
  - Progress bar while `isConverting`:
    - `<div role="progressbar" aria-label="Conversion progress" aria-valuenow={completedCount} aria-valuemin={0} aria-valuemax={total} className="h-2 w-full overflow-hidden rounded-pill bg-paper-3">`
    - Inner bar: `<div className="h-full w-full origin-left rounded-pill bg-accent transition-transform duration-(--dur-short) ease-out" style={{ transform: \`scaleX(${ratio})\` }} />` (NEVER animates `width`!).
  - Status text (`role="status"`):
    - `isConverting`: `Converting ${completedCount} of ${total} photo${total === 1 ? '' : 's'}` (`.num`).
    - `summary`: plain-language summary (`${summary.succeeded} photo${...} saved as JPG`, plus failed/cancelled count separated by comma if > 0; zero dashes!).
    - Else: `${total} photo${total === 1 ? '' : 's'} ready` (`.num`).
  - Action buttons (`h-11 rounded-pill`, `active:translate-y-px`):
    - If `isConverting`: single outline `Cancel` button (`Cancelling...` when `isCancelling`, disabled when `isCancelling`).
    - Else:
      - If `firstSavedPath`: secondary `Show in folder` button (`FolderOpen`).
      - Secondary `Clear` button.
      - If `failedCount > 0 || (summary?.cancelled ?? 0) > 0`: secondary `Retry failed` button (`RotateCcw`).
      - Sole **primary** `bg-accent` pill: `savedCount === total ? 'Convert again' : 'Convert'` (disabled when `isScanning`).
- **VALIDATE**: `npx prettier --write src/components/QueueList.tsx src/components/ActionBar.tsx && npm run verify` → independent checker → commit Commit 8A.

### Task 3 (Commit 8B): Wire `QueueList` & `ActionBar` into `src/App.tsx` + Full Tests in `src/App.test.tsx`
- **ACTION**: Replace temporary count text in `src/App.tsx` with `<QueueList />` and `<ActionBar />`, and add end-to-end UI tests in `src/App.test.tsx`.
- **IMPLEMENT**:
  - In `src/App.tsx`: derive `firstSavedPath = converter.items.find((it) => it.status === 'saved' && it.outputPath)?.outputPath ?? null`, render `<QueueList />` and `<ActionBar />`.
  - In `src/App.test.tsx`:
    - Test full convert flow: add 2 photos → click `Convert` (verify sole `bg-accent` pill) → stream `itemStarted` / `itemCompleted` / `itemFailed` → verify `Saved` + inline failure error + `Retry failed` button + `Show in folder` calling `plugin:opener|reveal_item_in_dir`.
    - Test `Retry failed` re-converts only the failed photo and clears failure state.
    - Test mid-batch `Cancel` (deferred `start_conversion` promise): shows `progressbar` and `Cancel` button, clicking `Cancel` invokes `cancel_conversion`.
    - Test `Remove` single photo & `Clear` queue returning to empty hero drop zone.
- **VALIDATE**: `npx prettier --write src/App.tsx src/App.test.tsx && npm run verify` → independent checker → commit Commit 8B.

### Task 4: Promote Context, Write Report & Archive Plan
- **ACTION**: Update `.ai-context/features/ui-design.md`, write `.claude/PRPs/reports/queue-list-progress-cancel-retry-ui-report.md`, mark Phase 8 `complete` in PRD, archive plan.

---

## Acceptance Criteria

- [ ] Progress bar animates `transform: scaleX(...)` only (never `width`).
- [ ] Strictly one primary `bg-accent` pill per screen across empty, queued, converting, and completed states.
- [ ] Per-file status, inline error (`wrap-break-word`), `Show in folder`, `Remove`, `Clear`, `Cancel`, and `Retry failed` all work cleanly and are covered by Vitest + `mockIPC` tests.
- [ ] Zero default Tailwind colors, zero nested cards, zero dashes/middle dots/emoji (`sloplint` 0 findings).
- [ ] Both Commit 8A and Commit 8B pass full `npm run verify` (`<= 200` lines) and independent loop-checker review.
