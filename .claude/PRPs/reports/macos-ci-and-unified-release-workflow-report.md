# Implementation Report: macOS CI & Unified Multi-OS GitHub Release Workflow

## Summary
Added `backend-macos` (`macos-latest`) to `.github/workflows/ci.yml` and upgraded `.github/workflows/build-windows.yml` into a unified 3-job workflow (`build-windows` + `build-macos-arm64` → tag-gated `publish-release`) with least-privilege `contents: write`, dot-normalized combined `SHA256SUMS.txt`, dual-OS SmartScreen/Gatekeeper release notes, and idempotent `gh release` publishing.

## Assessment vs Reality

| Metric | Predicted (Plan) | Actual |
| --- | --- | --- |
| Complexity | Medium | Medium |
| Files Changed | 3 | 3 |
| Non-exempt Diff Lines | <= 200 | 184/200 |

## Tasks Completed

| # | Task | Status | Notes |
| --- | --- | --- | --- |
| 1 | Add `backend-macos` to `ci.yml` | [done] Complete | Caches `macos-deps`, uses test-only `RUSTFLAGS` rpath |
| 2 | Upgrade `build-windows.yml` | [done] Complete | Parallel Windows + macOS ARM64 jobs + unified `publish-release` |
| 3 | Update `THIRD_PARTY_LICENSES.md` | [done] Complete | Marked CI verifier item complete |

## Validation Results

| Level | Status | Notes |
| --- | --- | --- |
| YAML parse (`ruby -ryaml`) | [done] Pass | Both workflow files valid |
| Embedded bash (`bash -n`) | [done] Pass | All non-Windows steps valid |
| Heredoc render test | [done] Pass | Confirmed `Get-FileHash ".\HEIC.to.JPG_0.2.0_x64-setup.exe" -Algorithm SHA256` |
| Checksum normalizer (`awk`) | [done] Pass | Spaces → dots, sorted, LF-terminated |
| `npm run verify` | [done] Pass | `184/200` changed lines |
| Independent Checker | [done] APPROVED | Re-audited after heredoc escape fix |

## Deviations from Plan
None.

## Issues Encountered
- Unquoted heredoc `".\$win_name"` expanded to `".$win_name"` (caught by independent checker) → fixed to `".\\$win_name"` and verified rendered output directly via `ruby -ryaml` + `bash`.
- Initial diff was `204/200` → tightened YAML step layout to `184/200`.

## Next Steps
- [ ] Phase 4: Update `README.md`, `SECURITY.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, and `docs/architecture.md`
