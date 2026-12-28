# ADR 005: Hallmark design system, checked by the gate

- Date: 2026-12-28
- Status: Accepted

## Context

UI written by coding agents drifts toward generic defaults. The owner wants a consistent, designed look by default.

## Decision

Lock the Hallmark theme "Dose" in `design.md` and `src/tokens.css`, bundle its two faces with Fontsource, and run the vendored Hallmark linter in `npm run verify` and `npm run check`.

## Alternatives rejected

- Relying on the globally installed skill — CI and other machines would not have it, so the check would be skipped.
- Vendoring the whole skill — 7 MB of themes for one locked theme.
- Google Fonts links — the app works offline.
- The Windows system font — no dependency, but the owner chose the theme's faces.
- `install-hook.mjs` from Hallmark — writes an absolute home folder path into the shared settings.

## Affected files / modules

- `design.md`, `src/tokens.css`, `src/base.css`, `scripts/vendor/hallmark/`, `scripts/verify.mjs`, `.claude/hooks/format-edited-file.mjs`
