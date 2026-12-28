# Plan: High-Converting README & Discovery Overhaul

## Summary

Rewrite `README.md` into a high-converting, scannable, honest-viral open-source storefront combining bold value-prop hooks (*"Stop paying to open iPhone photos on Windows."*), live shields.io badges, an unauthenticated 1-click Download CTA pointing to `/releases/latest`, all four sanitized Windows screenshots, a competitor comparison table, a reassuring 3-step install + SmartScreen guide, an honest FAQ, and a collapsible developer section.

## Metadata

- **Complexity**: Small
- **Source PRD**: `.claude/PRPs/prds/oss-growth-and-adoption.prd.md`
- **PRD Phase**: Phase 4 — High-Converting README & Discovery Overhaul
- **Estimated Files**: 1 updated (`README.md`, exempt from diff budget)

## Files to Change

| File | Action | Justification |
| --- | --- | --- |
| `README.md` | UPDATE | Replace developer-only README with high-converting public storefront README |

## Acceptance Criteria
- [ ] Hero headline, subheadline, shields.io badges, and Download button appear above the fold.
- [ ] All 4 relative image links resolve to existing files in `docs/screenshots/`.
- [ ] All relative doc links resolve (`LICENSE`, `SECURITY.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `THIRD_PARTY_LICENSES.md`, `src-tauri/resources/LICENSES.md`, `src-tauri/capabilities/default.json`).
- [ ] Every bold claim (`4.6 MB`, `100% offline`, `MIT`, dynamic LGPL-3.0) is anchored to verifiable proof.
- [ ] Zero broken Markdown, Prettier-clean, `npm run verify` exits `0`.
