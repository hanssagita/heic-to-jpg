# Implementation Report: Automated GitHub Releases & SHA-256 CI

## Summary

Upgraded `.github/workflows/build-windows.yml` to grant least-privilege `permissions: contents: write` on the `build-windows` job, compute `SHA256SUMS.txt` for the NSIS `.exe` installer, include `SHA256SUMS.txt` in the workflow artifact, and automatically publish a public GitHub Release via preinstalled `gh` CLI on `v*` tags (with dynamic installer size calculation, SmartScreen note, SHA-256 verification command, and LGPL-3.0 highlights).

## Tasks Completed

| # | Task | Status | Notes |
| --- | --- | --- | --- |
| 1 | Add `permissions: contents: write` | Complete | Scoped to `build-windows` job |
| 2 | Generate `SHA256SUMS.txt` & upload with artifact | Complete | Lowercase hex SHA-256 + exact `.exe` filename |
| 3 | Publish GitHub Release on `v*` tags | Complete | Idempotent `gh release view` → `upload --clobber` or `create`; zero third-party actions added |
| 4 | Validate YAML, Prettier & `npm run verify` | Complete | Ruby YAML OK, Prettier unchanged, `npm run verify` exit `0` (`149/200`) |

## Validation Results

| Level | Status | Notes |
| --- | --- | --- |
| YAML parse | Pass | All 4 workflow & issue template YAML files parsed cleanly |
| `npm run verify` | Pass | All 9 lanes green (`149/200` diff budget) |
| Prior Windows CI baseline | Pass | `Build Windows Installer #3` (`52309786122`) SUCCESS (`4.58 MB`); `CI #3` (`52309786084`) SUCCESS |

## Deviations from Plan

None.
