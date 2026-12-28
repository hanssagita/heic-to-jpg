# Plan: Automated GitHub Releases & SHA-256 CI

## Summary

Upgrade `.github/workflows/build-windows.yml` so pushing a `v*` tag automatically computes `SHA256SUMS.txt` and publishes a public GitHub Release with direct, unauthenticated downloads for the Windows NSIS installer (`*-setup.exe`), checksum file, and clear SmartScreen + LGPL-3.0 release notes—using the preinstalled `gh` CLI (zero new third-party GitHub Actions) while keeping every existing `vcpkg`, `x265` block, and `dumpbin` check intact.

## Metadata

- **Complexity**: Small
- **Source PRD**: `.claude/PRPs/prds/oss-growth-and-adoption.prd.md`
- **PRD Phase**: Phase 3 — Automated GitHub Releases & SHA-256 CI
- **Estimated Files**: 1 updated (`.github/workflows/build-windows.yml`)

## Mandatory Reading

| Priority | File | Lines | Why |
| --- | --- | --- | --- |
| P0 | `.github/workflows/build-windows.yml` | 1–78 | Existing Windows NSIS build, `vcpkg`, and `dumpbin` verification gates |
| P0 | `SECURITY.md` | all | Matching SHA-256 verification and SmartScreen wording |

## Files to Change

| File | Action | Justification |
| --- | --- | --- |
| `.github/workflows/build-windows.yml` | UPDATE | Add `permissions: contents: write`, `SHA256SUMS.txt` generation, artifact inclusion, and tag-gated `gh release` publish |

## Step-by-Step Tasks

### Task 1: Add least-privilege `contents: write` permission
- Add `permissions: { contents: write }` on the `build-windows` job only.

### Task 2: Generate `SHA256SUMS.txt` and include in artifact
- After `dumpbin` verification succeeds, hash the NSIS `*.exe` using `Get-FileHash -Algorithm SHA256` (lowercase hex + two spaces + exact filename) into `src-tauri\target\release\bundle\nsis\SHA256SUMS.txt`.
- Include both `*.exe` and `SHA256SUMS.txt` in `actions/upload-artifact@v4`.

### Task 3: Publish public GitHub Release on `v*` tags
- Add a step guarded by `if: startsWith(github.ref, 'refs/tags/v')` using `GH_TOKEN: ${{ github.token }}` and preinstalled `gh` CLI (zero third-party action supply-chain risk).
- Compute actual installer size in MB dynamically (`[math]::Round($exe.Length / 1MB, 1)`), write concise user-friendly Markdown notes to `$env:RUNNER_TEMP\release-notes.md` covering highlights, SmartScreen *More info → Run anyway*, SHA-256 verification command, and LGPL-3.0 notice.
- Support re-runs safely: `gh release view $tag` → `gh release upload --clobber` if exists, else `gh release create --title "HEIC to JPG $tag" --notes-file`.

### Task 4: Validate YAML syntax, Prettier & `npm run verify`
- Validate YAML parse with Python (`pyyaml` or ruby `yaml` stdlib).
- Run `npm run verify` (exit `0`, diff budget `<= 200`).

## Acceptance Criteria
- [ ] All existing `vcpkg`, `*x265*.dll`, and `dumpbin /DEPENDENTS` checks preserved unchanged.
- [ ] `permissions: contents: write` scoped strictly to `build-windows` job.
- [ ] `SHA256SUMS.txt` generated on every build and attached alongside `*.exe` on `v*` tags.
- [ ] Valid YAML, Prettier-clean, `npm run verify` exit `0`.
