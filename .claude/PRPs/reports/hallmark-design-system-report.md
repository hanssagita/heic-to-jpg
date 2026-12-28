# Implementation Report: Hallmark Design System by Default

## Summary

Hallmark "Dose" is locked in `design.md` and `src/tokens.css`, checked by `npm run verify`, `npm run check` (CI), and the Claude Code edit hook. The health-check screen is restyled with its logic unchanged. Branch `feat/hallmark-design-system`, uncommitted, not pushed.

## Assessment vs Reality

| Metric | Predicted | Actual |
| --- | --- | --- |
| Complexity | Medium | Medium |
| Confidence | 9/10 | All tasks ran as written; four defects in the plan found afterwards |
| Files changed | 23 (9 new, 14 changed) | 25 (9 new, 16 changed), plus the plan and this report |
| Loop iterations | 1 | 2 of 4 |

## Tasks Completed

| # | Task | Status | Notes |
| --- | --- | --- | --- |
| 1 | Branch and baseline | Done | Baseline gate exit 0 |
| 2 | Design check first | Done | RED as predicted: 3 linter FAIL, 2 tests failed |
| 3 | Add the fonts | Done | 6.0.0 and 6.0.1, both OFL-1.1 |
| 4 | Tokens and imports | Done | |
| 5 | Restyle the screen | Done | GREEN: 14 tests |
| 6 | Lock the design | Done | |
| 7 | Design check in the hook | Done | Exit 0 clean, 2 on planted violation, 0 restored |
| 8 | Agent rules | Done | |
| 9 | Records and docs | Done | |
| 10 | Look and check | Partly | Headless Chrome instead of `npm run tauri dev`; see Not Verified |

## Validation Results

| Level | Status | Notes |
| --- | --- | --- |
| Static analysis | Pass | `npm run verify -- --no-budget` exit 0; linter 0 FAIL, 0 REFLEX, 0 WARN |
| Unit tests | Pass | 17 tests; `npm run check` exit 0 |
| Build | Pass | CSS 18.19 kB |
| Integration | N/A | No IPC change |
| Edge cases | Pass | 640×480 and 800×600, long error, keyboard focus, reduced motion, no external requests |
| Independent check | Approved | `loop-checker`, after one rejection |

`npm run verify` without the flag fails only on `diff-budget` until the work is committed. The excess is the vendored linter.

## Deviations from Plan

| What | Why |
| --- | --- |
| Error text gets `wrap-break-word` | A long unbroken string (a file path) ran out of the panel. `base.css` clips overflow, so a page-width check did not show it |
| Tests for the gate lane and hook; `LANES` exported | The checker showed that removing either left all tests green. The plan's parity test did not cover wiring |
| Tailwind scans only `src/` and `index.html` | Docs and the vendored linter were adding unused classes to the shipped CSS (31.3 kB before, 18.2 kB after) |
| Success line uses `text-success` | The plan's code used `text-accent-deep`, against its own `design.md` |

## Issues Encountered

- The first hook check printed the wrong exit code (a shell pipe read `echo`'s status). Rechecked: 0, 2, 0.

## Tests Written

| Test file | Added | Covers |
| --- | --- | --- |
| `src/design-system.test.ts` | 4 | Default palette, font names, gate and CI command parity, class scan scope |
| `scripts/verify.test.mjs` | 2 | Design lane present; hook reports a failing UI file and skips others |
| `src/App.test.tsx` | 2 assertions | Success colour, error wrapping |

## Not Verified

- The native Tauri window (screens were captured in headless Chrome on macOS with a faked IPC bridge).
- WebView2 rendering on Windows.
- The new hook test on Windows (CI runs vitest on Ubuntu).

## Open for the Owner

- The button label "Check Backend Connection" is title case and technical, against `design.md`. The plan kept it.
- A previous success line stays visible while a new check runs (known before this work, out of scope).

## Next Steps

- [ ] Look at the screen with `npm run tauri dev`
- [ ] Commit, then run `npm run verify` (no flag)
- [ ] Open a PR
