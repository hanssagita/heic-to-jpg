# Plan: macOS CI & Unified Multi-OS GitHub Release Workflow

## Summary
Add an Apple Silicon `backend-macos` job to `.github/workflows/ci.yml` and upgrade `.github/workflows/build-windows.yml` into a unified 3-job workflow (`build-windows` + `build-macos-arm64` → tag-gated `publish-release`) that builds both installers in parallel, verifies LGPL linkage and code signatures on both platforms, merges checksums into one `SHA256SUMS.txt`, and publishes a single atomic GitHub Release.

## User Story
As the maintainer, I want every PR tested on both Windows and macOS ARM64 and every `v*` tag to atomically publish both `.exe` and `.dmg` with a combined `SHA256SUMS.txt`, so that releases never race or clobber checksums.

## Problem → Solution
CI only tests Rust on Windows (`ci.yml`), and `build-windows.yml` publishes only Windows NSIS directly from the Windows job → Add `backend-macos` (`macos-latest`) to `ci.yml`, add `build-macos-arm64` (`macos-latest`) to `build-windows.yml`, move `permissions: contents: write` and release publishing to a single `publish-release` (`ubuntu-latest`) job depending on both builds.

## Metadata
- **Complexity**: Medium
- **Source PRD**: `.claude/PRPs/prds/macos-arm64-dmg-build.prd.md`
- **PRD Phase**: Phase 3 — macOS CI & Unified Multi-OS GitHub Release Workflow
- **Estimated Files**: 3 (`ci.yml`, `build-windows.yml`, `THIRD_PARTY_LICENSES.md`)

---

## UX Design
N/A — CI/CD workflow automation.

---

## Mandatory Reading

| Priority | File | Lines | Why |
| --- | --- | --- | --- |
| P0 | `.github/workflows/ci.yml` | all | Mirror `backend` job pattern for `backend-macos` |
| P0 | `.github/workflows/build-windows.yml` | all | Preserve vcpkg, `x265`, `dumpbin`, LF `SHA256SUMS`, idempotent `gh release` |
| P1 | `scripts/build-macos-libheif.sh` | all | Used by both `ci.yml` and `build-windows.yml` |
| P1 | `scripts/verify-macos-bundle.sh` | all | Verifies built `.dmg` in `build-macos-arm64` |

## External Documentation
No new external actions introduced — uses existing `actions/checkout@v4`, `actions/setup-node@v4`, `actions/cache@v4`, `actions/upload-artifact@v4`, `actions/download-artifact@v4`, `dtolnay/rust-toolchain@stable`, `swatinem/rust-cache@v2`, and preinstalled `gh`.

---

## Patterns to Mirror

### IDEMPOTENT_GH_RELEASE
// SOURCE: `.github/workflows/build-windows.yml:105-140`
Distinguish `release not found` from auth/network/5xx errors before calling `gh release create`, and dot-normalize asset filenames (`space -> .`) in release notes.

### LF_ASCII_CHECKSUMS
// SOURCE: `.github/workflows/build-windows.yml:72-80`
Always emit LF-terminated ASCII `SHA256SUMS*.txt` (`hash  filename\n`).

---

## Files to Change

| File | Action | Justification |
| --- | --- | --- |
| `.github/workflows/ci.yml` | UPDATE | Add `backend-macos` (`macos-latest`) job |
| `.github/workflows/build-windows.yml` | UPDATE | Rename display `name:`, add `build-macos-arm64`, extract `publish-release` |
| `THIRD_PARTY_LICENSES.md` | UPDATE | Mark CI `otool -L` / `codesign` checklist item complete |

## NOT Building
- Renaming `.github/workflows/build-windows.yml` file itself (avoids unnecessary 350+ line rename churn against `diff-budget` and keeps URLs/history intact).
- Bumping action majors for Node 24 warnings (separate chore).
- Intel macOS (`x86_64`) matrix builds.

---

## Step-by-Step Tasks

### Task 1: Add `backend-macos` job to `.github/workflows/ci.yml`
- **ACTION**: Add `backend-macos` on `macos-latest` caching `src-tauri/macos-deps` keyed by `hashFiles('scripts/build-macos-libheif.sh')`, installing `cmake`/`pkg-config` if missing, building minimal `libheif` on cache miss, building `dist/`, installing Rust (`rustfmt`, `clippy`), running `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings`, and `cargo test` with `PKG_CONFIG_LIBDIR`, `PKG_CONFIG_PATH=""`, and `RUSTFLAGS="-C link-arg=-Wl,-rpath,$PWD/src-tauri/macos-deps/lib"`.
- **GOTCHA**: `RUSTFLAGS` rpath avoids macOS SIP stripping `DYLD_LIBRARY_PATH`.
- **VALIDATE**: `ruby -ryaml -e "YAML.load_file('.github/workflows/ci.yml')"` + Prettier check.

### Task 2: Upgrade `.github/workflows/build-windows.yml`
- **ACTION**:
  - Change workflow `name:` to `Build & Release Installers`.
  - Remove `permissions: contents: write` from `build-windows` (least privilege) and emit `SHA256SUMS-windows.txt` in `build-windows`.
  - Add `build-macos-arm64` (`macos-latest`) building cached minimal `libheif`, running `npm run tauri build -- --target aarch64-apple-darwin --bundles dmg` with `CI: true`, running `bash scripts/verify-macos-bundle.sh "$dmg"`, generating LF ASCII `SHA256SUMS-macos.txt`, and uploading artifact `heic-to-jpg-macos-arm64-dmg`.
  - Add `publish-release` (`ubuntu-latest`, `needs: [build-windows, build-macos-arm64]`, `if: startsWith(github.ref, 'refs/tags/v')`, `permissions: { contents: write }`) that downloads both artifacts, merges `SHA256SUMS-*.txt` into `SHA256SUMS.txt`, writes dual-OS release notes (Windows SmartScreen + macOS Gatekeeper + checksums), and runs idempotent `gh release view` / `upload --clobber` / `create`.
- **GOTCHA**: Escape backticks properly in bash heredoc (`<<EOF`) and avoid literal spaces breaking `gh release` commands (`"$win_exe"`, `"$mac_dmg"`). Keep diff budget `<= 200` lines!
- **VALIDATE**: `ruby -ryaml -e "YAML.load_file('.github/workflows/build-windows.yml')"`, bash syntax check on embedded scripts, `npm run verify`.

### Task 3: Update `THIRD_PARTY_LICENSES.md`
- **ACTION**: Note that `scripts/verify-macos-bundle.sh` is now wired into `.github/workflows/build-windows.yml`.
- **VALIDATE**: `npm run verify` exits `0`.

---

## Testing Strategy

| Check | Expected |
| --- | --- |
| `ruby -ryaml` parse both workflow files | Exit `0`, valid YAML |
| `bash -n` on embedded macOS bash step | Exit `0` |
| Prettier & `npm run verify` | Exit `0`, diff `<= 200` lines |
| Independent Checker audit | `APPROVED` (no race conditions, least privilege, no unescaped vars, LF checksums) |

---

## Validation Commands
```bash
ruby -ryaml -e "YAML.load_file('.github/workflows/ci.yml'); YAML.load_file('.github/workflows/build-windows.yml'); puts 'YAML OK'"
npm run verify
```
EXPECT: Exit `0`.

---

## Acceptance Criteria
- [ ] `ci.yml` includes `backend-macos` on `macos-latest` using minimal LGPL `libheif`
- [ ] `build-windows.yml` runs `build-windows` and `build-macos-arm64` in parallel and publishes atomically from `publish-release`
- [ ] Only `publish-release` has `permissions: { contents: write }`
- [ ] Combined `SHA256SUMS.txt` merges both OS hashes with LF endings
- [ ] `npm run verify` exits `0`
- [ ] Independent checker approves diff

## Risks
| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| `build-windows.yml` diff exceeds 200 lines | Medium | Low | Keep release notes concise and reuse exact existing checks |
| `macos-latest` missing `pkg-config` or `cmake` | Low | Medium | Guard with `command -v ... \|\| brew install ...` |
