# Plan: Frontend Typed IPC Bridge & State Hook

## Summary

Extend `src/lib/tauri.ts` (the sole frontend importer of `@tauri-apps/*`) with typed wrappers for all conversion IPC commands, `Channel` streaming, native file/folder pickers, Explorer reveal, and OS drag-and-drop, then build a pure React state hook (`src/hooks/useConverter.ts`) managing queue deduplication, `localStorage` preferences, live conversion progress, cancel, retry-failed, and accessible error/notice messages. Split cleanly into two verified commits (`6A` IPC bridge, `6B` state hook) under the 200-line `scripts/verify.mjs` diff budget.

## User Story

As a frontend developer building the Hallmark `Dose` UI in Phases 7–9,
I want all Tauri IPC/plugin calls isolated behind a typed client and all queue/conversion state managed in a thoroughly tested React hook,
So that UI components stay pure, readable, and completely testable with Vitest + `mockIPC`.

## Problem → Solution

`src/lib/tauri.ts` currently wraps only `health_check` and there is no frontend queue/settings state layer → Add typed IPC/plugin/drag-drop wrappers in `src/lib/tauri.ts` (`6A`) and an immutable, tested `useConverter` hook in `src/hooks/useConverter.ts` (`6B`) without breaking existing `src/App.tsx` or `src/App.test.tsx`.

## Metadata

- **Complexity**: Medium (2 verified commits: **6A** ~175 lines `src/lib/tauri.ts` + `tauri.test.ts`; **6B** ~190 lines `src/hooks/useConverter.ts` + `useConverter.test.ts` — each <= 200 lines)
- **Source PRD**: `.claude/PRPs/prds/heic-to-jpg-converter.prd.md`
- **PRD Phase**: Phase 6 — Frontend Typed IPC Bridge & State Hook
- **Estimated Files**: 4 (`src/lib/tauri.ts`, `src/lib/tauri.test.ts`, `src/hooks/useConverter.ts`, `src/hooks/useConverter.test.ts`)
- **Human Checkpoint Required**: Approval before committing (zero new dependencies, zero guarded config/workflow files touched!).

---

## UX Design

### Before

N/A — frontend IPC client and React hook layer (existing `src/App.tsx` shell remains untouched and passing until Phase 7).

### After

`src/lib/tauri.ts` and `src/hooks/useConverter.ts` expose the full typed API and state machine consumed by Phases 7–9 UI components.

### Interaction Changes

| Touchpoint | Before | After | Notes |
|---|---|---|---|
| `src/lib/tauri.ts` | `checkBackendHealth` only | `+ scanInputs`, `startConversion`, `cancelConversion`, `pickPhotos`, `pickFolder`, `pickOutputFolder`, `revealInFolder`, `subscribeDragDrop` | Sole `@tauri-apps/*` boundary |
| `src/hooks/useConverter.ts` | None | Queue, settings (`localStorage`), progress, cancel, retry, drag-drop | Pure React + `src/lib/tauri.ts` |

---

## Mandatory Reading

Files that MUST be read before implementing:

| Priority | File | Lines | Why |
|---|---|---|---|
| P0 (critical) | `AGENTS.md` | 1-52 | `src/lib/tauri.ts` sole `@tauri-apps/*` rule, co-located tests (`*.test.ts`), `npm run verify` |
| P0 (critical) | `src/lib/tauri.ts` | 1-17 | Existing `invoke` wrapper & `{ cause: err }` error convention |
| P0 (critical) | `src-tauri/src/commands/convert.rs` | 1-115 | Exact Rust command names & camelCase JSON contracts (`scan_inputs`, `start_conversion`, `cancel_conversion`) |
| P0 (critical) | `src-tauri/src/core/batch.rs` | 12-56 | Exact `BatchItemInput`, `ConversionEvent` (`type` tag), `BatchSummary` schemas |
| P1 (important) | `src/test/setup.ts` | 1-20 | `clearMocks()` afterEach and `window.crypto` jsdom polyfill |
| P1 (important) | `design.md` | 35-40 | Voice rule: sentence case, plain words, no dashes or emoji in user-facing strings |

## External Documentation

| Topic | Source | Key Takeaway |
|---|---|---|
| `@tauri-apps/api/core` `Channel` & `isTauri` | Verified directly in `node_modules/@tauri-apps/api/core.js:116-185,491-496` | `new Channel<T>(handler)` registers a callback and exposes `.onmessage` getter, so `mockIPC` tests can deliver streamed events via `(args.onEvent as Channel<T>).onmessage(ev)`. `isTauri()` returns `false` in jsdom / plain browser so `subscribeDragDrop` safely returns a no-op unlisten fn outside Tauri. |
| `@tauri-apps/api/webview` `onDragDropEvent` | Verified in `node_modules/@tauri-apps/api/webview.js:647-705` | Emits `event.payload.type` of `'enter' \| 'over' \| 'drop' \| 'leave'`, with `paths: string[]` on `'drop'`. |
| `@tauri-apps/plugin-dialog` & `plugin-opener` | Installed v2.9.0 / v2.7.3 | `open({ multiple, directory, recursive, filters })` returns `string \| string[] \| null` (`plugin:dialog\|open`); `revealItemInDir(path)` reveals file/folder in Windows Explorer (`plugin:opener\|reveal_item_in_dir`). |

---

## Patterns to Mirror

Code patterns discovered in the codebase. Follow these exactly.

### ERROR_WRAPPING_PATTERN
```ts
// SOURCE: src/lib/tauri.ts:10-17
export async function checkBackendHealth(): Promise<HealthStatus> {
  try {
    return await invoke<HealthStatus>('health_check');
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(`Backend health check failed: ${message}`, { cause: err });
  }
}
```
- Always include `{ cause: err }` when rethrowing (ESLint `preserve-caught-error`).

### MOCK_IPC_TEST_PATTERN
```ts
// SOURCE: src/App.test.tsx:18-29
mockIPC((cmd) => {
  if (cmd === 'health_check') {
    return { appName: 'heic-to-jpg', version: '0.1.0', targetOs: 'windows', status: 'ok' };
  }
  throw new Error(`Unexpected command: ${cmd}`);
});
```
- `src/test/setup.ts` automatically runs `clearMocks()` in `afterEach`.

---

## Files to Change

| File | Action | Justification |
|---|---|---|
| `src/lib/tauri.ts` | UPDATE | Add typed conversion, dialog, opener, and drag-drop wrappers (sole `@tauri-apps/*` importer) |
| `src/lib/tauri.test.ts` | CREATE | Unit tests using `mockIPC` for all IPC/plugin wrappers, `Channel` streaming, and error wrapping |
| `src/hooks/useConverter.ts` | CREATE | Pure React state hook managing queue, settings (`localStorage`), progress, cancel, retry, drag-drop |
| `src/hooks/useConverter.test.ts` | CREATE | Vitest + `renderHook` + `mockIPC` tests covering all state transitions & edge cases |

## NOT Building

- UI components, drop zone markup, settings controls, queue rows, or About dialog (Phases 7–9).
- Editing `src/App.tsx` or `src/App.test.tsx` (Phase 7).
- Any new npm or Cargo dependencies.

---

## Step-by-Step Tasks

> **2-Commit Split Discipline (`scripts/verify.mjs` `MAX_CHANGED_LINES = 200`)**:
> - **Commit 6A (~175 lines)**: Tasks 1–2 (`src/lib/tauri.ts` + `src/lib/tauri.test.ts`) → `npm run verify` → independent checker → commit.
> - **Commit 6B (~190 lines)**: Tasks 3–4 (`src/hooks/useConverter.ts` + `src/hooks/useConverter.test.ts`) → `npm run verify` → independent checker → commit.

### Task 1 (Commit 6A): Extend Typed IPC & Plugin Client (`src/lib/tauri.ts`)
- **ACTION**: Add interfaces and typed wrappers in `src/lib/tauri.ts` matching Rust's exact `camelCase` DTOs and command names.
- **IMPLEMENT**:
  1. Keep `HealthStatus` and `checkBackendHealth` unchanged.
  2. Export interfaces: `ScannedPhoto`, `ScanResult`, `OutputMode`, `BatchItemInput`, `ConvertRequest`, `ConversionEvent`, `BatchSummary`, `DragDropHandlers`.
  3. Helper `toError(prefix: string, err: unknown): Error` extracting message and attaching `{ cause: err }`.
  4. Functions:
     - `scanInputs(paths: string[]): Promise<ScanResult>` → `invoke('scan_inputs', { paths })`
     - `startConversion(request: ConvertRequest, onEvent: (e: ConversionEvent) => void): Promise<BatchSummary>` → `const channel = new Channel<ConversionEvent>(onEvent); return await invoke('start_conversion', { request, onEvent: channel });`
     - `cancelConversion(): Promise<void>` → `invoke('cancel_conversion')`
     - `pickPhotos(): Promise<string[]>` → `open({ multiple: true, filters: [{ name: 'HEIC photos', extensions: ['heic', 'heif', 'HEIC', 'HEIF'] }] })`, normalize to `string[]`
     - `pickFolder(): Promise<string[]>` → `open({ directory: true, multiple: true, recursive: true })`, normalize to `string[]`
     - `pickOutputFolder(): Promise<string | null>` → `open({ directory: true, multiple: false })`, normalize to `string | null`
     - `revealInFolder(path: string): Promise<void>` → `revealItemInDir(path)`
     - `subscribeDragDrop(handlers: DragDropHandlers): Promise<() => void>` → if `!isTauri()` return `() => {}`; else `getCurrentWebview().onDragDropEvent(...)` handling `'enter' | 'over'` → `onHoverChange(true)`, `'leave'` → `onHoverChange(false)`, `'drop'` → `onHoverChange(false); onDrop(e.payload.paths)`.
- **MIRROR**: `src/lib/tauri.ts:1-17`.
- **IMPORTS**: `Channel`, `invoke`, `isTauri` from `@tauri-apps/api/core`; `getCurrentWebview` from `@tauri-apps/api/webview`; `open` from `@tauri-apps/plugin-dialog`; `revealItemInDir` from `@tauri-apps/plugin-opener`.
- **GOTCHA**:
  - Do NOT import `@tauri-apps/*` anywhere outside `src/lib/tauri.ts` (and `*.test.ts` `mockIPC`).
  - Pass `onEvent: channel` (camelCase!) to match Tauri v2's automatic snake_case → camelCase mapping of Rust's `on_event: Channel<ConversionEvent>`.
- **VALIDATE**: `npm test -- src/lib/tauri.test.ts`

### Task 2 (Commit 6A): Write IPC Client Unit Tests (`src/lib/tauri.test.ts`) & Verify 6A
- **ACTION**: Create `src/lib/tauri.test.ts` using `mockIPC` covering all wrappers, `Channel` event delivery, dialog/opener plugin IPC payloads, error wrapping (`cause`), and `subscribeDragDrop` no-op outside Tauri.
- **IMPLEMENT**: Test `scanInputs`, `startConversion` (invoking `(args.onEvent as Channel<ConversionEvent>).onmessage(...)`), `cancelConversion`, `pickPhotos` / `pickFolder` / `pickOutputFolder` (including `null`, single string, and array returns), `revealInFolder`, error `{ cause }`, and `subscribeDragDrop` returning a clean unlisten function when `isTauri()` is `false`.
- **MIRROR**: `src/App.test.tsx:1-60`.
- **VALIDATE**: `npm run verify` → independent loop checker → commit Commit 6A.

### Task 3 (Commit 6B): Implement Pure React Converter State Hook (`src/hooks/useConverter.ts`)
- **ACTION**: Create `src/hooks/useConverter.ts` (ZERO `@tauri-apps/*` imports — imports only from `../lib/tauri`).
- **IMPLEMENT**:
  1. Export types: `PhotoStatus = 'ready' | 'converting' | 'saved' | 'failed' | 'cancelled'`, `QueuePhoto`, `ConverterSettings = { quality: number; outputMode: OutputMode; customOutputDir: string | null }`.
  2. Settings persistence:
     - Key: `'heic_to_jpg_settings_v1'` (underscores — zero dashes anywhere!).
     - `clampQuality(v: number): number` → clamps rounded integer to `60..100`, default `92`.
     - `loadSettings()` / `saveSettings()` wrapped in `try/catch` (handles corrupt JSON or blocked storage cleanly).
  3. Hook state: `items: QueuePhoto[]`, `settings`, `isScanning`, `isConverting`, `isCancelling`, `isDragging`, `notice: string | null`, `error: string | null`, `summary: BatchSummary | null`.
  4. Actions (all immutable state updates, locked appropriately while `isConverting`):
     - `addPaths(paths: string[])`: ignores empty array or when `isConverting`; calls `scanInputs(paths)`; deduplicates against existing `items` via `sourcePath.toLowerCase()`; builds plain-language `notice` (no dashes/emoji!) if 0 HEIC photos found or if non-HEIC/duplicate files were skipped.
     - `addPhotos()`, `addFolder()`, `chooseOutputFolder()`.
     - `setQuality(q)`, `setOutputMode(mode)` (if switching to `customFolder` with no folder chosen yet, can trigger picker or allow UI to show picker).
     - `removeItem(id)`, `clearQueue()`.
     - `runItems(targetItems)` shared helper for `convert()` (targets non-saved items, or all items if all already saved) and `retryFailed()` (targets `'failed' | 'cancelled'` items):
       - Validates `customFolder` has `customOutputDir` before invoking.
       - Resets targeted items to `'ready'` (clearing previous error), sets `isConverting = true`, calls `startConversion(request, applyEvent)`, updates items immutably on each `ConversionEvent` (`itemStarted`, `itemCompleted`, `itemFailed`, `itemCancelled`), sets `summary` on completion, resets `isConverting`/`isCancelling` in `finally`.
     - `cancel()`: sets `isCancelling = true`, calls `cancelConversion()`.
     - `revealPhoto(path)`: calls `revealInFolder(path)`, captures error into `error`.
     - `useEffect` subscribing to `subscribeDragDrop`: uses an `active` cancellation flag so if unmounted before the promise resolves, the resolved `unlisten` is invoked immediately (zero listener leak!).
     - Derived counts: `completedCount` (`saved + failed + cancelled`), `failedCount`, `savedCount`.
- **MIRROR**: `src/App.tsx` React 19 + TypeScript strict idioms.
- **GOTCHA**:
  - **Zero dashes (`-`, `–`, `—`) and zero emoji** in any user-facing strings (Hallmark `sloplint` scans `src/**/*.ts`!).
  - **Stale closure prevention**: Keep an `isConvertingRef` (or read inside callback carefully) for the `subscribeDragDrop` `onDrop` callback so dropping files during an active conversion is safely ignored without re-subscribing the drag-drop listener on every state render!
  - **ESLint `react-hooks/exhaustive-deps`**: Keep hook dependencies clean with zero ESLint warnings (`--max-warnings 0`).
- **VALIDATE**: `npm test -- src/hooks/useConverter.test.ts`

### Task 4 (Commit 6B): Write Hook Unit Tests (`src/hooks/useConverter.test.ts`), Verify & Promote
- **ACTION**: Create `src/hooks/useConverter.test.ts` using `renderHook` + `act` + `mockIPC` testing all flows and edge cases.
- **IMPLEMENT**:
  - Defaults + `localStorage` save/restore + corrupt JSON fallback + quality clamping (`40 → 60`, `120 → 100`).
  - `addPaths` dedupe (case-insensitive), skipped-file notice, zero-found notice, and scan error alert.
  - `convert` streaming `Channel` events (`itemStarted`, `itemCompleted`, `itemFailed`, `finished`) updating item status, `outputPath`, `error`, and `summary`.
  - `retryFailed` re-runs only failed/cancelled items while preserving already-saved items.
  - `cancel` calls `cancel_conversion`; `removeItem`, `clearQueue`, and `revealPhoto` work and surface errors cleanly.
- **VALIDATE**: `npm run verify` → independent loop checker → commit Commit 6B → update `.ai-context/features/ipc-bridge.md`, write report, mark Phase 6 `complete` in PRD, archive plan.

---

## Testing Strategy

### Unit Tests

| Test | Input | Expected Output | Edge Case? |
|---|---|---|---|
| `tauri.test.ts`: IPC commands & `Channel` | `scanInputs`, `startConversion` w/ `Channel.onmessage`, `cancelConversion` | Correct cmd names, camelCase payload, streamed events delivered, `{ cause }` on error | Core IPC contract |
| `tauri.test.ts`: dialog, opener & drag-drop | `pickPhotos`/`pickFolder`/`pickOutputFolder` (`null`, `string`, `string[]`), `revealInFolder`, `subscribeDragDrop` outside Tauri | Normalized arrays / `null`, clean no-op unlisten | Yes (jsdom & null cancel) |
| `useConverter.test.ts`: settings & storage | Corrupt JSON, out-of-range quality `40`/`120`, persisted valid JSON | Safe fallback `92`, clamped `60`/`100`, restored custom dir | Yes (corrupt storage) |
| `useConverter.test.ts`: queue & dedupe | Duplicate path differing in case (`IMG.HEIC` vs `img.heic`), skipped non-HEIC, empty result | Deduped queue, accurate plain-language notice | Yes (Windows case dedupe) |
| `useConverter.test.ts`: convert, retry, cancel | Streamed mixed success + failure → `retryFailed` → `cancel` | Per-item statuses/paths/errors accurate, retry skips saved items, cancel invokes `cancel_conversion` | Core state machine |

### Edge Cases Checklist

- [x] User cancels native file/folder picker (`null` return)
- [x] Corrupt or unavailable `localStorage`
- [x] Case-insensitive duplicate file drop
- [x] Custom output mode selected with no folder chosen yet
- [x] Unmount before `subscribeDragDrop` Promise resolves (unlisten leak guard)
- [x] Zero `@tauri-apps/*` imports outside `src/lib/tauri.ts`
- [x] Zero dashes/emoji in user-facing copy (`sloplint` pass)

---

## Validation Commands

### Full Verification Gate (Each Commit)
```bash
npm run verify
```
EXPECT: Exit code `0` on Commit 6A (`<= 200` lines) and Commit 6B (`<= 200` lines) — `vite build`, `typecheck`, `eslint --max-warnings 0`, `prettier --check`, Hallmark `design`, `vitest`, `rustfmt`, `clippy+test` all `[PASS]`.

---

## Acceptance Criteria

- [ ] `src/lib/tauri.ts` remains the sole non-test frontend file importing `@tauri-apps/*`.
- [ ] All rethrown errors in `src/lib/tauri.ts` attach `{ cause: err }`.
- [ ] `useConverter` handles add/dedupe, settings persistence, streaming conversion, retry failed, cancel, remove/clear, reveal, drag-drop, and errors cleanly.
- [ ] Existing `src/App.test.tsx` continues passing unchanged.
- [ ] Both Commit 6A and Commit 6B pass full `npm run verify` (`<= 200` lines) and independent loop-checker review.
- [ ] Context notes, report, PRD status, and archived plan updated.

## Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| `Channel` mock behavior differs in jsdom tests | Low | Medium | Verified `Channel.onmessage` getter directly in `node_modules/@tauri-apps/api/core.js:173` |
| Hallmark `sloplint` flags dashes in copy inside `useConverter.ts` | Medium | Low | Use plain sentence-case copy without dashes or emoji; `npm run verify` checks `sloplint` automatically |
| `useConverter.ts` + tests exceeds 200 lines | Medium | Medium | Split cleanly into Commit 6A (`tauri.ts` + tests) and Commit 6B (`useConverter.ts` + tests); keep hook concise (~125 lines + ~65 lines tests) |
