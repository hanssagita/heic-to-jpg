# Plan: Microsoft Store MSIX Packaging & Go-Live Sync (`HEIC to JPG Lite (Offline)`)

## Summary

Sync the repository with the reserved Microsoft Partner Center product **HEIC to JPG Lite (Offline)** (`hanssoe.HEICtoJPGLiteOffline`, Store ID `9PJT0XDXLMNV`) so GitHub Actions (`windows-latest`) builds and verifies a Store-ready, unsigned `.msix` package alongside the existing NSIS installer and macOS ARM64 DMG — with zero new npm/Cargo dependencies and full workflow coverage from macOS all the way to live Microsoft Store certification.

## User Story

As a Windows user who wants to convert iPhone `.heic` photos to `.jpg` offline,
I want to install **HEIC to JPG Lite (Offline)** directly from the Microsoft Store with one click and zero SmartScreen warnings,
So that I can convert photos safely and get automatic Store updates without manual installer downloads.

## Problem → Solution

Currently the repo builds an unsigned Windows NSIS `-setup.exe` at version `0.2.0` (`src-tauri/tauri.conf.json`), which triggers Windows SmartScreen warnings and cannot be uploaded as an MSIX package to Partner Center (Microsoft Store rejects `Major == 0` versions and requires an `AppxManifest.xml` matching the exact reserved product identity and display name). → Bump the app cleanly to `1.0.0` (MSIX `1.0.0.0`), add a tested pure-Node `AppxManifest.xml` generator (`scripts/msix-manifest.mjs`), extend `.github/workflows/build-windows.yml` to stage binaries/LGPL DLLs/Store icons and pack + verify `.msix` with Windows SDK `makeappx.exe`, publish a dedicated `PRIVACY.md`, and complete Partner Center submission to go live at `https://apps.microsoft.com/detail/9PJT0XDXLMNV`.

## Metadata

- **Complexity**: Medium
- **Source PRD**: N/A (standalone Store launch plan)
- **PRD Phase**: N/A
- **Estimated Files**: 12 files (2 new JS/test files, 1 new privacy doc, 1 new ADR, 8 targeted updates; ~165 non-Markdown changed lines — fits within `scripts/verify.mjs` 200-line diff budget)

---

## Microsoft Partner Center Product Identity (Locked Source of Truth)

| Field | Exact Value |
| --- | --- |
| **Reserved Display Name** | `HEIC to JPG Lite (Offline)` |
| **Package/Identity/Name** | `hanssoe.HEICtoJPGLiteOffline` |
| **Package/Identity/Publisher** | `CN=9182CBEE-A349-4499-869C-8DB9AA14C620` |
| **Package/Properties/PublisherDisplayName** | `hanssoe` |
| **Package Family Name (PFN)** | `hanssoe.HEICtoJPGLiteOffline_hr1b5zy4qkx2w` |
| **Package SID** | `S-1-15-2-2129064331-4049060407-4161976252-786172189-1235337293-1314595605-4154294043` |
| **Store ID** | `9PJT0XDXLMNV` |
| **Store Web URL** | `https://apps.microsoft.com/detail/9PJT0XDXLMNV` |
| **Store Protocol Link** | `ms-windows-store://pdp/?productid=9PJT0XDXLMNV` |
| **MSA App ID** | `5a538657-f06c-4359-a7bd-69fe85fb104a` |
| **Target Package Version** | `1.0.0.0` (derived from `1.0.0`; `Major >= 1`, `Revision == 0`) |

---

## Human Approval Gates (`AGENTS.md` Compliance)

Before executing implementation tasks, explicit human approval is required for:

1. **Protected file edits**: `.github/workflows/build-windows.yml` and `src-tauri/tauri.conf.json`.
2. **Version bump to `1.0.0`**: Required because Microsoft Store rejects MSIX `Major == 0` (`0.2.0.0` fails Partner Center ingestion).
3. **Git commit & push**: Pushing to `main` triggers `.github/workflows/build-windows.yml`; pushing tag `v1.0.0` publishes a GitHub Release.

---

## UX Design

### Before

```text
Windows User → GitHub Releases → Download 4.6 MB .exe
  → SmartScreen "Windows protected your PC" warning
  → Click "More info" → "Run anyway" → NSIS installer wizard
  → Manual re-download for future updates
```

### After

```text
Windows User → Microsoft Store ("HEIC to JPG Lite (Offline)" / 9PJT0XDXLMNV)
  → Click "Get" (Free) → Microsoft-signed MSIX install (zero SmartScreen warning)
  → Launch from Start Menu → Same Hallmark Dose offline UI (v1.0.0)
  → Automatic silent updates via Microsoft Store (NSIS + macOS DMG remain on GitHub Releases)
```

### Interaction Changes

| Touchpoint | Before | After | Notes |
| --- | --- | --- | --- |
| Windows acquisition | GitHub Release NSIS `.exe` only | Microsoft Store MSIX + GitHub NSIS `.exe` | Store signs MSIX automatically — zero SmartScreen warning |
| App version shown in About dialog | `Version 0.2.0` | `Version 1.0.0` | Synced with `package.json`, `Cargo.toml`, `tauri.conf.json`, and MSIX `1.0.0.0` |
| Start Menu / Taskbar display name (MSIX) | `HEIC to JPG` (NSIS shortcut) | `HEIC to JPG Lite (Offline)` (MSIX tile) | Must match reserved Partner Center name verbatim |
| In-app header & UI | `HEIC to JPG` | Unchanged (`HEIC to JPG`) | Preserves Hallmark Dose layout & `src/App.test.tsx` assertions |
| Privacy Policy link | Embedded in `SECURITY.md` | Dedicated `PRIVACY.md` + `SECURITY.md` | Mandatory HTTPS URL for Partner Center `runFullTrust` submission |

---

## Mandatory Reading

Files that MUST be read before implementing:

| Priority | File | Lines | Why |
| --- | --- | --- | --- |
| P0 (critical) | `.github/workflows/build-windows.yml` | 1-95 | Windows build job (`vcpkg`, DLL staging, NSIS build, `dumpbin` check, checksums, artifact upload) |
| P0 (critical) | `src-tauri/tauri.conf.json` | 1-49 | App version (`0.2.0`), `productName`, `bundle.resources`, icons |
| P0 (critical) | `scripts/verify.mjs` | 1-143 | Gate rules: `MAX_CHANGED_LINES = 200`, Prettier/ESLint/Vitest/Rust lanes, ESM script style |
| P1 (important) | `package.json` | 1-54 | Frontend version + scripts (`check`, `verify`, `test`) |
| P1 (important) | `src-tauri/Cargo.toml` | 1-29 | Rust crate name (`heic-to-jpg` → `heic-to-jpg.exe`) and version (`0.2.0`) |
| P1 (important) | `src/components/AboutDialog.tsx` | 55-95 | Hardcoded `Version 0.2.0` text and LGPL notice |
| P1 (important) | `scripts/verify.test.mjs` | 1-94 | Vitest unit-test pattern for Node ESM scripts in `scripts/` |
| P2 (reference) | `scripts/verify-macos-bundle.sh` | 1-68 | Bundle verification pattern (binary, LGPL libs, `LICENSES.md`, zero `x265`) |
| P2 (reference) | `src-tauri/resources/LICENSES.md` | 1-31 | Bundled third-party license text shipped inside installers & MSIX |
| P2 (reference) | `THIRD_PARTY_LICENSES.md` | 1-47 | Compliance checklist and LGPL notes |
| P2 (reference) | `SECURITY.md` | 1-56 | Existing privacy guarantees referenced by `PRIVACY.md` |
| P2 (reference) | `.ai-context/features/windows-packaging.md` | 1-26 | Durable project context note to update in Promote step |

## External Documentation

| Topic | Source | Key Takeaway |
| --- | --- | --- |
| MSIX Package Version Numbering | Microsoft Learn (`AppxManifest` Identity) | Must be `Major.Minor.Build.Revision` with `Major` in `1..65535` (**cannot be `0`**) and `Revision` (4th field) set to `0` for Microsoft Store. |
| Reserved DisplayName Matching | Microsoft Learn (Package acceptance validation) | `<Properties><DisplayName>` and `<uap:VisualElements DisplayName="...">` MUST match a reserved product name in Partner Center verbatim (`HEIC to JPG Lite (Offline)`), or Store ingestion rejects the package. |
| Desktop Win32 MSIX Manifest (`runFullTrust`) | Microsoft Learn (`packagedClassicApp` / `mediumIL`) | Use `TargetDeviceFamily Name="Windows.Desktop" MinVersion="10.0.19041.0" MaxVersionTested="10.0.26100.0"`, `uap10:RuntimeBehavior="packagedClassicApp"`, `uap10:TrustLevel="mediumIL"`, and `<rescap:Capability Name="runFullTrust" />`. Omit `internetClient` to preserve zero-network posture. |
| WebView2 in MSIX & Store | Microsoft Learn (WebView2 Distribution) + Tauri v2 Docs (`distribute/microsoft-store.mdx`) | Tauri's `webviewInstallMode: offlineInstaller` applies only to EXE/MSI installers. For MSIX targeting Windows 10 2004+ (19041) & Windows 11, Evergreen WebView2 Runtime is OS-managed and MSIX auto-redirects WebView2 UDF into `%LOCALAPPDATA%\Packages\<PFN>\LocalCache\Local\...` — no Rust path overrides needed. |
| Code Signing for Store MSIX | Microsoft Learn (`makeappx.exe` / Partner Center) | Store re-signs `.msix` packages on ingestion; upload an **unsigned** `.msix` built by Windows SDK `makeappx.exe` (no paid EV cert required). |
| Existing Store Icons | `src-tauri/icons/*.png` (verified via `sips`) | Exact required PNGs already exist: `StoreLogo.png` (50×50), `Square44x44Logo.png` (44×44), `Square71x71Logo.png` (71×71), `Square150x150Logo.png` (150×150), `Square310x310Logo.png` (310×310), `icon.png` (512×512). |

---

## Patterns to Mirror

Code patterns discovered in the codebase. Follow these exactly.

### NAMING_CONVENTION

```javascript
// SOURCE: scripts/verify.mjs:1-15
#!/usr/bin/env node
// Objective gate for /loop-engineering. Exit 0 = every lane passed and the diff is within budget.
// Usage: npm run verify [-- frontend|backend] [--no-budget]
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, lstatSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { delimiter, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(import.meta.dirname, '..');
```

- Node scripts in `scripts/` use `.mjs` (repo has `"type": "module"` in `package.json:5`), `node:` built-in imports, exported pure helpers, and a CLI entry guard `if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))` (`scripts/verify.mjs:141-143`).
- Prettier formats `scripts/*.mjs` (`.prettierignore:1-7` ignores only `scripts/vendor/`, NOT `scripts/`). ESLint (`eslint.config.js:10`) only targets `**/*.{ts,tsx}`.

### ERROR_HANDLING

```javascript
// SOURCE: scripts/verify.mjs:75-79, 118-123
function git(...args) {
  const result = spawnSync('git', args, { cwd: ROOT, encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${result.stderr}`);
  return result.stdout;
}

async function main(args) {
  const unknown = args.filter((arg) => !KNOWN_ARGS.includes(arg));
  if (unknown.length > 0) {
    console.error(`Unknown argument: ${unknown.join(' ')}. Use: ${KNOWN_ARGS.join(', ')}`);
    return 2;
  }
```

- Pure helper functions throw descriptive `Error` messages on invalid inputs/mismatches.
- CLI entrypoint catches/reports concise error messages to `stderr` and exits non-zero (`process.exitCode = 1` or `2`).

### CI_PWSH_PATTERN

```powershell
# SOURCE: .github/workflows/build-windows.yml:40-50, 56-68, 70-79
      - name: Verify dynamic LGPL linkage with dumpbin
        shell: pwsh
        run: |
          $vs = & "${env:ProgramFiles(x86)}\Microsoft Visual Studio\Installer\vswhere.exe" -latest -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath
          $dumpbin = Get-ChildItem "$vs\VC\Tools\MSVC" -Recurse -Filter "dumpbin.exe" | Select-Object -First 1 -ExpandProperty FullName
          if (-not $dumpbin) { throw "dumpbin.exe not found" }
          ...

      - name: Generate SHA-256 checksums
        shell: pwsh
        run: |
          $dir = "src-tauri\target\release\bundle\nsis"
          $exe = Get-ChildItem -Path $dir -Filter "*-setup.exe" | Select-Object -First 1
          if (-not $exe) { throw "NSIS installer *-setup.exe not found in $dir" }
          $hash = (Get-FileHash -Path $exe.FullName -Algorithm SHA256).Hash.ToLower()
          $sumsPath = Join-Path (Resolve-Path $dir).Path "SHA256SUMS-windows.txt"
          [IO.File]::WriteAllText($sumsPath, "$hash  $($exe.Name)`n", [Text.Encoding]::ASCII)
          Get-Content $sumsPath
```

- Windows CI steps use `shell: pwsh`, explicit `if (-not ...)` fail-fast `throw` guards, `$LASTEXITCODE` checks after native EXEs, and ASCII LF-terminated SHA-256 files (`[Text.Encoding]::ASCII`).

### TEST_STRUCTURE

```javascript
// SOURCE: scripts/verify.test.mjs:1-20
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { countChangedLines, countNewFileLines, DESIGN_LINT, isExempt, LANES } from './verify.mjs';

describe('countChangedLines', () => {
  it('sums added and removed lines across source files', () => {
    expect(countChangedLines(numstat('10\t5\tsrc/App.tsx', '3\t0\tsrc-tauri/src/lib.rs'))).toBe(18);
  });
```

- Script tests sit adjacent as `scripts/<name>.test.mjs`, use `vitest` (`describe`, `expect`, `it`), and are automatically executed by both `npm test` and `npm run verify`.

### VERSION_SYNC_PATTERN

```text
// SOURCE: .ai-context/features/windows-packaging.md:21
The version number is in `package.json`, `src-tauri/Cargo.toml`, and `src-tauri/tauri.conf.json`. Change all three together.
// Plus hardcoded UI display in src/components/AboutDialog.tsx:66:
<p className="num mt-1 text-sm text-muted">Version 0.2.0</p>
```

---

## Files to Change

### Phase A — Repo Code & Manifest Sync (Commit 1, ~110 non-MD lines)

| File | Action | Justification |
| --- | --- | --- |
| `package.json` | UPDATE | Bump `"version"` from `"0.2.0"` → `"1.0.0"` (Store requires `Major >= 1`) |
| `src-tauri/Cargo.toml` | UPDATE | Bump `version` from `"0.2.0"` → `"1.0.0"` (keeps Cargo, binary metadata, and `Cargo.lock` synced) |
| `src-tauri/Cargo.lock` | UPDATE | Auto-updated package entry for `heic-to-jpg` `1.0.0` (`npm run verify` budget-exempt) |
| `package-lock.json` | UPDATE | Auto-updated root package version to `1.0.0` (`npm run verify` budget-exempt) |
| `src-tauri/tauri.conf.json` | UPDATE | Bump `"version"` from `"0.2.0"` → `"1.0.0"` (requires human approval per `AGENTS.md`) |
| `src/components/AboutDialog.tsx` | UPDATE | Update `Version 0.2.0` → `Version 1.0.0` (matches shipped version) |
| `scripts/msix-manifest.mjs` | CREATE | Pure-Node ESM generator & validator for `AppxManifest.xml` using exact Partner Center identity and repo versions |
| `scripts/msix-manifest.test.mjs` | CREATE | Vitest unit tests validating version sync across repo files, `Major >= 1` / `Revision == 0` guard, XML escaping/schema, required icons, and CLI output |

### Phase B — CI MSIX Packaging & Compliance Docs (Commit 2, ~55 non-MD lines)

| File | Action | Justification |
| --- | --- | --- |
| `.github/workflows/build-windows.yml` | UPDATE | Add MSIX staging (`heic-to-jpg.exe`, DLLs, `LICENSES.md`, Store icons, `AppxManifest.xml`), `makeappx.exe` pack, ZIP/LGPL verification, SHA-256 checksum, and `heic-to-jpg-windows-msix` artifact upload (requires human approval per `AGENTS.md`) |
| `PRIVACY.md` | CREATE | Dedicated public Privacy Policy URL (`https://github.com/hanssagita/heic-to-jpg/blob/main/PRIVACY.md`) required by Partner Center for `runFullTrust` |
| `src-tauri/resources/LICENSES.md` | UPDATE | Mention Microsoft Store MSIX package alongside Windows NSIS and macOS DMG for LGPL-3.0 transparency |
| `THIRD_PARTY_LICENSES.md` | UPDATE | Add Microsoft Store MSIX compliance note (MIT open-source rebuildability + dynamic DLLs bundled in MSIX) |
| `.ai-context/features/windows-packaging.md` | UPDATE | Document MSIX pipeline, Store identity, and `scripts/msix-manifest.mjs` |
| `.ai-context/decisions/007-microsoft-store-msix-packaging.md` | CREATE | ADR recording why `makeappx.exe` in CI + `1.0.0` bump was chosen over `winapp`/EXE Store path/external npm packagers |

### Phase C — Post-Certification Go-Live Sync (Commit 3, after Store approves)

| File | Action | Justification |
| --- | --- | --- |
| `README.md` | UPDATE | Add Microsoft Store badge & install instructions (`https://apps.microsoft.com/detail/9PJT0XDXLMNV`) and update version references `0.2.0` → `1.0.0` |
| `SECURITY.md` | UPDATE | Add `1.0.x` to Supported Versions table and note Microsoft Store-signed MSIX (zero SmartScreen warning) |
| `CHANGELOG.md` | UPDATE | Add `## [1.0.0]` release notes covering Microsoft Store MSIX launch |

## NOT Building

- **No automated Partner Center CI upload (`StoreBroker` / `microsoft/store-submission`)** — requires Azure AD app registration & secrets; manual web upload of the GitHub Actions `.msix` artifact is simpler and safer for v1.0.0 launch.
- **No paid Windows EV code-signing certificate** — Microsoft Store re-signs `.msix` packages automatically upon ingestion.
- **No Windows ARM64 MSIX build** — `vcpkg` currently targets `x64-windows`; Windows 11 ARM64 runs x64 MSIX apps seamlessly via Prism emulation.
- **No `tauri.microsoftstore.conf.json` `offlineInstaller` (+127 MB WebView2)** — that Tauri doc applies only to Win32 EXE/MSI Store submissions, not MSIX packages targeting Windows 10 2004+ / Windows 11 where Evergreen WebView2 is OS-provided.
- **No changes to Rust conversion logic, IPC bridge, `capabilities/default.json`, or UI layout/styling** — zero risk to existing core behavior or Hallmark Dose design compliance.
- **No `Wide310x150Logo.png` generation** — optional in `AppxManifest.xml` when omitted from `<uap:DefaultTile>`, avoiding unnecessary image manipulation scripts.
- **No publishing `.msix` onto GitHub Releases** — unsigned `.msix` cannot be double-click installed by end users without trusting a cert; keep GitHub Releases clean with NSIS `.exe` + macOS `.dmg`, and deliver the Store-signed MSIX exclusively via Microsoft Store.

---

## Step-by-Step Tasks

### Task 1: Bump App Version to `1.0.0` Across All Four Sources

- **ACTION**: Synchronize version from `0.2.0` → `1.0.0` so MSIX satisfies Microsoft Store's `Major >= 1` rule with zero version drift between UI, installers, and Store.
- **IMPLEMENT**:
  1. `package.json`: change `"version": "0.2.0"` → `"version": "1.0.0"`. Run `npm install --package-lock-only` so `package-lock.json` syncs cleanly.
  2. `src-tauri/Cargo.toml`: change `version = "0.2.0"` → `version = "1.0.0"`.
  3. `src-tauri/tauri.conf.json`: change `"version": "0.2.0"` → `"version": "1.0.0"` *(get human approval first)*.
  4. `src/components/AboutDialog.tsx`: change `Version 0.2.0` → `Version 1.0.0`.
  5. Refresh `src-tauri/Cargo.lock` by running `PATH="$HOME/.cargo/bin:$PATH" cargo check --manifest-path src-tauri/Cargo.toml`.
- **MIRROR**: `.ai-context/features/windows-packaging.md:21` version sync rule.
- **IMPORTS**: None.
- **GOTCHA**: Check `src/App.test.tsx` to confirm no test asserts `'0.2.0'` (verified: `src/App.test.tsx:177-202` checks `'your computer'`, `'heif.dll'`, `'LGPL 3.0'`, `'LICENSES.md'`, not the version string). Do NOT touch `package.json` `"scripts"` (`AGENTS.md` protected).
- **VALIDATE**:
  ```bash
  node -e "const p=require('./package.json'),t=require('./src-tauri/tauri.conf.json'); console.log(p.version, t.version)"
  ```
  EXPECT: `1.0.0 1.0.0`

---

### Task 2: Write Failing Tests First — `scripts/msix-manifest.test.mjs` (TDD RED)

- **ACTION**: Create `scripts/msix-manifest.test.mjs` BEFORE `scripts/msix-manifest.mjs` (following `/loop-engineering` TDD rule) to lock every Store requirement and repo sync invariant.
- **IMPLEMENT**:
  Test cases in `scripts/msix-manifest.test.mjs`:
  1. `toMsixVersion('1.0.0')` → `'1.0.0.0'`, `toMsixVersion('2.3.14')` → `'2.3.14.0'`.
  2. `toMsixVersion` rejects `Major == 0` (`'0.2.0'`), pre-release strings (`'1.0.0-beta.1'`), non-semver (`'1.0'`), and out-of-range segments (`'65536.0.0'`).
  3. `readRepoVersions(ROOT)` confirms live repo files (`package.json`, `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json`, `src/components/AboutDialog.tsx`) all agree on the same `Major >= 1` version!
  4. `renderAppxManifest({ version: '1.0.0' })` produces valid UTF-8 XML containing:
     - `Name="hanssoe.HEICtoJPGLiteOffline"`
     - `Publisher="CN=9182CBEE-A349-4499-869C-8DB9AA14C620"`
     - `Version="1.0.0.0"` and `ProcessorArchitecture="x64"`
     - `<DisplayName>HEIC to JPG Lite (Offline)</DisplayName>` and `DisplayName="HEIC to JPG Lite (Offline)"`
     - `<PublisherDisplayName>hanssoe</PublisherDisplayName>`
     - `Executable="heic-to-jpg.exe"`
     - `uap10:RuntimeBehavior="packagedClassicApp"` and `uap10:TrustLevel="mediumIL"`
     - `<TargetDeviceFamily Name="Windows.Desktop" MinVersion="10.0.19041.0" MaxVersionTested="10.0.26100.0" />`
     - `<rescap:Capability Name="runFullTrust" />`
     - **Does NOT contain** `internetClient` or `privateNetworkClientServer` (offline guarantee!)
     - References `Assets\StoreLogo.png`, `Assets\Square44x44Logo.png`, `Assets\Square71x71Logo.png`, `Assets\Square150x150Logo.png`, `Assets\Square310x310Logo.png`.
  5. `REQUIRED_MSIX_ICONS` all exist in `src-tauri/icons/` as non-empty PNG files (checks PNG magic bytes `89 50 4E 47`).
  6. CLI execution (`spawnSync(process.execPath, ['scripts/msix-manifest.mjs', '--out', tmpFile])`) writes `AppxManifest.xml` cleanly and exits `0`.
- **MIRROR**: `scripts/verify.test.mjs:1-94` (`vitest`, `mkdtempSync`, `spawnSync`, `try/finally rmSync`).
- **IMPORTS**: `node:child_process`, `node:fs`, `node:os`, `node:path`, `vitest`, `./msix-manifest.mjs`.
- **GOTCHA**: Keep test file formatted with Prettier (`singleQuote`, 2 spaces, trailing commas) so `npm run verify` passes `format` lane.
- **VALIDATE**: `npm test -- scripts/msix-manifest.test.mjs`
  EXPECT: Fails initially (RED — `./msix-manifest.mjs` does not exist yet).

---

### Task 3: Implement `scripts/msix-manifest.mjs` (TDD GREEN)

- **ACTION**: Create `scripts/msix-manifest.mjs` (~60 lines) exporting constants and pure helpers + CLI runner for CI.
- **IMPLEMENT**:
  - Export `STORE_IDENTITY` constant object:
    ```javascript
    export const STORE_IDENTITY = Object.freeze({
      name: 'hanssoe.HEICtoJPGLiteOffline',
      publisher: 'CN=9182CBEE-A349-4499-869C-8DB9AA14C620',
      publisherDisplayName: 'hanssoe',
      displayName: 'HEIC to JPG Lite (Offline)',
      description:
        '100% offline HEIC and HEIF to JPG batch photo converter. Preserves EXIF metadata, orientation, and ICC color profiles with zero uploads or tracking.',
      executable: 'heic-to-jpg.exe',
      architecture: 'x64',
      minVersion: '10.0.19041.0',
      maxVersionTested: '10.0.26100.0',
    });

    export const REQUIRED_MSIX_ICONS = Object.freeze([
      'StoreLogo.png',
      'Square44x44Logo.png',
      'Square71x71Logo.png',
      'Square150x150Logo.png',
      'Square310x310Logo.png',
    ]);
    ```
  - Export `toMsixVersion(semver)`:
    - Regex `/^(\d+)\.(\d+)\.(\d+)$/`
    - Reject if `major < 1 || major > 65535 || minor > 65535 || patch > 65535` with clear error mentioning Microsoft Store `Major >= 1` rule.
    - Return `${major}.${minor}.${patch}.0`.
  - Export `readRepoVersions(root = ROOT)`:
    - Parse `package.json` (`version`), `src-tauri/tauri.conf.json` (`version`), `src-tauri/Cargo.toml` (`/^version\s*=\s*"([^"]+)"/m`), `src/components/AboutDialog.tsx` (`/Version (\d+\.\d+\.\d+)/`).
    - Return `{ packageJson, tauriConf, cargoToml, aboutDialog }`.
  - Export `assertSyncedVersion(root = ROOT)`:
    - Calls `readRepoVersions(root)`, verifies all 4 values are identical, calls `toMsixVersion(version)` to validate Store compatibility, and returns `{ semver, msixVersion }`.
  - Export `renderAppxManifest({ version, identity = STORE_IDENTITY })`:
    - Calls `toMsixVersion(version)` and renders the exact UTF-8 `AppxManifest.xml` (using `uap`, `uap10`, `rescap`, `Windows.Desktop`, `runFullTrust`, `packagedClassicApp`, `mediumIL`, and the 5 `Assets\*.png` logos).
  - CLI entrypoint (`if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))`):
    - Accepts `--out <path>` (writes UTF-8 XML without BOM, creates parent dir if needed) or prints to stdout if omitted.
    - Also supports `--print-version` to output `<msixVersion>` (used in CI for deterministic `.msix` filename `HEIC-to-JPG-Lite-Offline_<msixVersion>_x64.msix`).
- **MIRROR**: `scripts/verify.mjs:1-143` (ESM, `import.meta.dirname`, `fileURLToPath`, clean error exit codes).
- **IMPORTS**: `node:fs`, `node:path`, `node:url`.
- **GOTCHA**:
  - Do NOT add XML BOM (`\uFEFF`); `makeappx.exe` expects clean UTF-8.
  - Ensure `DisplayName` is literally `HEIC to JPG Lite (Offline)` in BOTH `<Properties><DisplayName>` and `<uap:VisualElements DisplayName="...">`.
  - Keep `scripts/msix-manifest.mjs` + `scripts/msix-manifest.test.mjs` compact and clean so total diff stays well under 200 lines.
- **VALIDATE**:
  ```bash
  npm test -- scripts/msix-manifest.test.mjs && npm run verify
  ```
  EXPECT: All tests pass, `npm run verify` exits `0`.

---

### Task 4: Add Dedicated Privacy Policy (`PRIVACY.md`) & Update License/Context Docs

- **ACTION**: Create `PRIVACY.md` for Partner Center's mandatory Privacy Policy URL, and update license/context docs so MSIX is accurately documented.
- **IMPLEMENT**:
  1. Create `PRIVACY.md` at repo root:
     - Explicitly names **HEIC to JPG Lite (Offline)** (`hanssoe.HEICtoJPGLiteOffline`, Store ID `9PJT0XDXLMNV`).
     - States clearly: **Zero Data Collection** — all photo decoding and JPEG conversion runs 100% locally on the user's device; no photos, filenames, EXIF metadata, analytics, crash logs, or telemetry are collected, transmitted, or shared with third parties.
     - Notes local preferences: only the user's chosen JPEG quality (`60–100`) and output folder preference are stored locally on the device (`localStorage`).
     - Notes zero network capabilities in both Tauri (`src-tauri/capabilities/default.json`) and MSIX (`AppxManifest.xml` omits `internetClient`).
     - Provides contact/support URL (`https://github.com/hanssagita/heic-to-jpg/issues`) and effective date.
  2. Update `src-tauri/resources/LICENSES.md`:
     - Under **Dynamic LGPL-3.0 Libraries**, add bullet noting Windows Microsoft Store MSIX ships `heif.dll` and `libde265.dll` alongside `heic-to-jpg.exe`, and full MIT app source + build scripts are publicly available at `https://github.com/hanssagita/heic-to-jpg` for LGPL-3.0 §4(d) relinking/rebuilding.
  3. Update `THIRD_PARTY_LICENSES.md`:
     - Add MSIX packaging line under `LGPL-3.0 Compliance Notes` and checklist.
  4. Update `.ai-context/features/windows-packaging.md` and create `.ai-context/decisions/007-microsoft-store-msix-packaging.md`.
- **MIRROR**: `SECURITY.md:1-56` tone and clarity; `.ai-context/decisions/006-macos-arm64-dmg-minimal-libheif.md` ADR structure.
- **IMPORTS**: None.
- **GOTCHA**: `.md` files are exempt from the 200-line diff budget in `scripts/verify.mjs:15`, and Prettier checks `.md` files — run `npx prettier --write PRIVACY.md src-tauri/resources/LICENSES.md THIRD_PARTY_LICENSES.md` if needed.
- **VALIDATE**: `npm run format:check`
  EXPECT: Exit `0`.

---

### Task 5: Extend `.github/workflows/build-windows.yml` with MSIX Build, Verification & Artifact Upload

*(Human approval required before editing `.github/workflows/build-windows.yml` per `AGENTS.md`.)*

- **ACTION**: Append 3 clean steps to the existing `build-windows` job right after `Upload Windows installer artifact` (`build-windows.yml:81-89`), reusing the already-compiled `src-tauri\target\release\heic-to-jpg.exe` and already-verified `src-tauri\resources\*.dll`!
- **IMPLEMENT**:
  Add these steps to `jobs.build-windows.steps` in `.github/workflows/build-windows.yml`:
  1. **`Package and verify Windows MSIX (Microsoft Store)`** (`shell: pwsh`):
     ```powershell
     $ErrorActionPreference = 'Stop'
     $ver = (node scripts/msix-manifest.mjs --print-version).Trim()
     if ($LASTEXITCODE -ne 0 -or -not $ver) { throw "Failed to resolve MSIX version" }

     $stage = "src-tauri\target\release\msix-staging"
     $outDir = "src-tauri\target\release\bundle\msix"
     Remove-Item -Recurse -Force $stage, $outDir -ErrorAction SilentlyContinue
     New-Item -ItemType Directory -Force -Path "$stage\Assets", $outDir | Out-Null

     Copy-Item "src-tauri\target\release\heic-to-jpg.exe" "$stage\" -Force
     Copy-Item "src-tauri\resources\*.dll" "$stage\" -Force
     Copy-Item "src-tauri\resources\LICENSES.md" "$stage\" -Force
     foreach ($icon in @("StoreLogo.png", "Square44x44Logo.png", "Square71x71Logo.png", "Square150x150Logo.png", "Square310x310Logo.png")) {
       Copy-Item "src-tauri\icons\$icon" "$stage\Assets\$icon" -Force
     }

     node scripts/msix-manifest.mjs --out "$stage\AppxManifest.xml"
     if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

     $sdkRoot = "${env:ProgramFiles(x86)}\Windows Kits\10\bin"
     $makeAppx = Get-ChildItem $sdkRoot -Directory |
       Where-Object { $_.Name -match '^10\.' } |
       Sort-Object { [version]$_.Name } -Descending |
       ForEach-Object { Join-Path $_.FullName "x64\makeappx.exe" } |
       Where-Object { Test-Path $_ } |
       Select-Object -First 1
     if (-not $makeAppx) { throw "makeappx.exe not found under $sdkRoot" }
     Write-Host "Using makeappx: $makeAppx"

     $msixName = "HEIC-to-JPG-Lite-Offline_${ver}_x64.msix"
     $msixPath = Join-Path $outDir $msixName
     & $makeAppx pack /v /d $stage /p $msixPath /o
     if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

     Add-Type -AssemblyName System.IO.Compression.FileSystem
     $zip = [IO.Compression.ZipFile]::OpenRead((Resolve-Path $msixPath).Path)
     try {
       $entries = $zip.Entries | ForEach-Object { $_.FullName -replace '\\', '/' }
       foreach ($req in @("AppxManifest.xml", "heic-to-jpg.exe", "heif.dll", "libde265.dll", "LICENSES.md", "Assets/StoreLogo.png", "Assets/Square44x44Logo.png", "Assets/Square150x150Logo.png")) {
         if ($entries -notcontains $req) { throw "Missing required MSIX entry: $req" }
       }
       if ($entries | Where-Object { $_ -match 'x265' }) { throw "Unexpected GPL x265 file inside MSIX" }
     } finally {
       $zip.Dispose()
     }

     $hash = (Get-FileHash -Path $msixPath -Algorithm SHA256).Hash.ToLower()
     $sumsPath = Join-Path (Resolve-Path $outDir).Path "SHA256SUMS-msix.txt"
     [IO.File]::WriteAllText($sumsPath, "$hash  $msixName`n", [Text.Encoding]::ASCII)
     Get-Content $sumsPath
     ```
  2. **`Upload Windows MSIX artifact (Microsoft Store)`**:
     ```yaml
     - name: Upload Windows MSIX artifact (Microsoft Store)
       uses: actions/upload-artifact@v4
       with:
         name: heic-to-jpg-windows-msix
         path: |
           src-tauri/target/release/bundle/msix/*.msix
           src-tauri/target/release/bundle/msix/SHA256SUMS-msix.txt
         if-no-files-found: error
         retention-days: 30
     ```
- **MIRROR**: `.github/workflows/build-windows.yml:56-89` (`dumpbin` check, SHA-256 generation, `upload-artifact@v4`).
- **IMPORTS**: None (uses preinstalled Windows SDK `makeappx.exe` and .NET `System.IO.Compression.FileSystem` on `windows-latest`).
- **GOTCHA**:
  - Sort Windows SDK directories by `[version]$_.Name` (NOT string sort — `"10.0.9999.0"` would sort after `"10.0.22621.0"` lexicographically!).
  - Always check `$LASTEXITCODE` after `node` and `& $makeAppx` because `$ErrorActionPreference = 'Stop'` does NOT stop on native EXE non-zero exit codes in PowerShell.
  - Keep `publish-release` job unchanged so GitHub Releases continue publishing only the NSIS `.exe` + macOS `.dmg` + merged `SHA256SUMS.txt`.
  - Prettier checks `.yml` files too — ensure 2-space indentation matches existing `build-windows.yml`.
- **VALIDATE**:
  1. Local: `npm run verify` (checks Prettier on YAML + all frontend/backend tests + diff budget).
  2. Remote (after human-approved commit & push): trigger/watch `Build & Release Installers` workflow on GitHub Actions → confirm `Windows NSIS (x64)` job is green → download `heic-to-jpg-windows-msix` artifact containing `HEIC-to-JPG-Lite-Offline_1.0.0.0_x64.msix`.

---

### Task 6: Prepare Partner Center Visual Assets (from macOS)

- **ACTION**: Ensure Store listing screenshots and Store icon meet Partner Center dimensions (minimum `1366x768` recommended for desktop screenshots; `300x300` PNG for Store app icon).
- **IMPLEMENT** (local scratch/export in `.local/store-assets/` — `.local/` is already gitignored in `.gitignore:11`!):
  - Check existing assets:
    - `src-tauri/icons/icon.png` is `512x512` → resize copy to `300x300` PNG (`sips -z 300 300 src-tauri/icons/icon.png --out .local/store-assets/store-icon-300x300.png`).
    - Existing screenshots (`docs/screenshots/app-home.jpg`, `batch-queue.jpg`, `v0-2-0-about-lgpl.jpg`) are `1192x938` / `1200x886`. Partner Center accepts JPEG/PNG up to 50 MB and recommends 16:9 (`1366x768` or `1920x1080`) or clean desktop captures (`>= 1366x768`). Upscale/pad or capture fresh `1366x768` / `1600x1000` v1.0.0 screenshots on macOS via `npm run tauri dev` (or pad cleanly onto `#fafaf7` Hallmark paper canvas at `1366x768` PNG) into `.local/store-assets/`:
      1. `01-home-dropzone.png` — Empty Hallmark Dose workspace showing "Works offline", Quality `92%`, and destination picker
      2. `02-batch-queue.png` — Active multi-photo batch queue converting HEIC photos
      3. `03-about-offline-lgpl.png` — About dialog showing `Version 1.0.0`, offline guarantee, and LGPL-3.0 notices
- **MIRROR**: `.gitignore:11` (`.local/` keeps marketing/Store upload exports out of git).
- **GOTCHA**: Make sure Screenshot 3 reflects `Version 1.0.0` (not `0.2.0`) so Store reviewers see matching version numbers.
- **VALIDATE**: `sips -g pixelWidth -g pixelHeight .local/store-assets/*.png`
  EXPECT: `store-icon-300x300.png` = `300x300`, screenshots >= `1366x768`.

---

### Task 7: Complete Microsoft Partner Center Submission (Until Live)

- **ACTION**: Fill out the submission for **HEIC to JPG Lite (Offline)** in Microsoft Partner Center (`https://partner.microsoft.com/`) and submit for certification.
- **IMPLEMENT** (exact section-by-section values):
  1. **Pricing and availability**:
     - Markets: All markets (default)
     - Visibility: Public (discoverable in Store)
     - Schedule: Publish as soon as certified
     - Base price: **Free**
     - Free trial / In-app purchases: None
  2. **Properties**:
     - Category: **Photo & video** (or **Utilities & tools**)
     - Subcategory: Photo editing / File converters
     - Privacy policy URL: `https://github.com/hanssagita/heic-to-jpg/blob/main/PRIVACY.md`
     - Website URL: `https://github.com/hanssagita/heic-to-jpg`
     - Support contact info: `https://github.com/hanssagita/heic-to-jpg/issues`
     - System requirements (Minimum): Windows 10 version 2004 (19041.0) or higher, x64 architecture
     - Product declarations: No hardware-specific exclusions; check "Has been tested to meet accessibility guidelines" only if verified, otherwise leave optional accessibility unchecked for initial release.
  3. **Age ratings (IARC)**:
     - Category: **Utility / Productivity**
     - Answer **No** to violence, sexual content, language, controlled substances, gambling, user-to-user sharing, personal location sharing, in-app purchases, and unrestricted internet access → generates **Everyone / 3+ / All Ages** rating automatically.
  4. **Packages**:
     - Upload `HEIC-to-JPG-Lite-Offline_1.0.0.0_x64.msix` (downloaded from GitHub Actions artifact `heic-to-jpg-windows-msix`).
     - Wait for Partner Center automated package validation to show green checkmarks (`x64`, `1.0.0.0`, `hanssoe.HEICtoJPGLiteOffline`).
     - Device families: **Windows Desktop** only (uncheck Xbox/HoloLens/Team if shown).
  5. **Store listings → English (United States)**:
     - **Product name**: `HEIC to JPG Lite (Offline)`
     - **Short description**:
       > Free, 100% offline HEIC & HEIF to JPG batch photo converter. Drag, drop, and convert iPhone photos locally with zero uploads or paywalls.
     - **Description**:
       > Convert iPhone and iPad HEIC/HEIF photos to clean JPG files directly on your PC — 100% offline, completely free, and with no extra HEVC codec purchase required.
       >
       > Drop individual photos or entire nested vacation folders. Non-HEIC files (.MOV Live Photos, .AAE sidecars, existing .JPG files) are automatically skipped, and your original photos are never modified or overwritten.
       >
       > Built with Rust and native Windows WebView2 for fast, lightweight multi-core conversion that keeps your PC responsive.
     - **Product features (bullets)**:
       - 100% offline processing — zero uploads, zero telemetry, zero accounts
       - No paid HEVC Video Extension required (bundles open-source libheif & libde265)
       - Batch-convert single files or nested folders with automatic duplicate & non-HEIC skipping
       - Preserves EXIF Date Taken, upright orientation, and Display P3 ICC color profiles
       - Adjustable JPG quality slider (60%–100%) with same-folder or custom-folder export
       - Non-destructive atomic saves (never overwrites originals; auto-renames collisions)
     - **Search terms (max 7)**: `heic to jpg`, `heic converter`, `iphone photo`, `heif to jpg`, `offline converter`, `batch convert`, `image converter`
     - **Screenshots**: Upload `.local/store-assets/01-home-dropzone.png`, `02-batch-queue.png`, `03-about-offline-lgpl.png`.
     - **Store logos**: Upload `.local/store-assets/store-icon-300x300.png` (300×300 PNG) if prompted for optional Store listing poster/icon.
  6. **Submission options → Notes for certification** *(CRITICAL for `runFullTrust`)*:
     > This is a free, open-source (MIT) offline desktop utility built with Tauri v2 (Rust + WebView2) that converts user-selected local .heic/.heif photos to .jpg.
     >
     > Why runFullTrust is required: The app runs as a packaged Win32 desktop application so users can select any local photo or folder via native Windows File/Folder Explorer dialogs, recursively scan nested folders for .heic/.heif files, write converted .jpg files to the user's chosen directory, and reveal saved files in File Explorer.
     >
     > Offline & privacy verification: No login or internet connection is required. The app contains zero network capabilities, zero telemetry, and makes zero outbound connections.
     >
     > How to test: Launch the app, click "Add photos" or "Add folder" (or drag-and-drop any .heic/.heif image), optionally adjust Quality (60%–100%) and destination folder, and click "Convert". Click "Show in folder" to view the converted .jpg output.
  7. Click **Submit to the Store**.
- **GOTCHA**:
  - Certification normally takes **1–3 business days** for a first `runFullTrust` submission.
  - If Partner Center flags any manifest/WACK issue, copy the exact error string back here — we can fix and bump patch to `1.0.1` (`1.0.1.0`) in minutes.
- **VALIDATE**: Partner Center status transitions `Pre-processing` → `Certification` → `Publishing` → **In the Store**.

---

### Task 8: Post-Certification Go-Live Sync (After Store Approves)

- **ACTION**: Verify the live Store listing, sync `README.md`, `SECURITY.md`, and `CHANGELOG.md`, and optionally tag `v1.0.0` for GitHub Releases *(with human approval)*.
- **IMPLEMENT**:
  1. Verify live Store page opens cleanly: `https://apps.microsoft.com/detail/9PJT0XDXLMNV`.
  2. Update `README.md`:
     - Add prominent **Get it from Microsoft Store** badge linking to `https://apps.microsoft.com/detail/9PJT0XDXLMNV` alongside the GitHub Releases Windows NSIS & macOS ARM64 badges.
     - Add **Option 1: Microsoft Store (Recommended — Zero SmartScreen Warning)** under `## Install in 30 Seconds` → `### Windows 10/11 (64-bit)`.
     - Update version references `0.2.0` → `1.0.0`.
  3. Update `SECURITY.md`: add `1.0.x` to Supported Versions and note Store-signed MSIX removes Windows SmartScreen warning.
  4. Update `CHANGELOG.md`: add `## [1.0.0]` entry.
  5. With human approval: commit, push to `main`, and push tag `v1.0.0` so GitHub Releases publishes synced `1.0.0` NSIS + macOS ARM64 DMG assets.
- **VALIDATE**:
  - `npm run verify` exits `0`.
  - Microsoft Store page `https://apps.microsoft.com/detail/9PJT0XDXLMNV` installs cleanly on Windows 10/11 and converts a real `.heic` photo offline.

---

## Testing Strategy

### Unit Tests (`scripts/msix-manifest.test.mjs`)

| Test | Input | Expected Output | Edge Case? |
| --- | --- | --- | --- |
| Valid semver → MSIX quad version | `'1.0.0'`, `'2.14.3'` | `'1.0.0.0'`, `'2.14.3.0'` | No |
| Reject `Major == 0` | `'0.2.0'` | Throws error (`Major must be >= 1`) | Yes (Store blocker) |
| Reject pre-release / malformed | `'1.0.0-rc.1'`, `'1.0'`, `'abc'` | Throws error | Yes |
| Reject > 65535 overflow | `'65536.0.0'`, `'1.65536.0'` | Throws error | Yes |
| Repo version sync check | Live workspace files | All 4 (`package.json`, `Cargo.toml`, `tauri.conf.json`, `AboutDialog.tsx`) equal `'1.0.0'` | Yes (drift guard) |
| Manifest identity & schema | `renderAppxManifest({ version: '1.0.0' })` | Exact `Name`, `Publisher`, `PublisherDisplayName`, `DisplayName`, `Executable`, `packagedClassicApp`, `mediumIL`, `runFullTrust`, `Windows.Desktop`, 5 icon paths | No |
| Offline capability invariant | Rendered XML | Does NOT contain `internetClient` or `privateNetworkClientServer` | Yes (privacy guard) |
| Required Store icon assets | `src-tauri/icons/*.png` | All 5 PNGs exist and begin with PNG header `89 50 4E 47` | Yes |
| CLI `--out` & `--print-version` | Temp file path | Exits `0`, writes UTF-8 XML without BOM, prints `1.0.0.0` | No |

### CI Integration Verification (`windows-latest`)

- `dumpbin /DEPENDENTS` confirms `heic-to-jpg.exe` dynamically imports `heif.dll` and zero `x265`.
- `makeappx.exe pack /v` validates `AppxManifest.xml` against the real Windows SDK schema (catches XML/namespace/asset path errors immediately!).
- PowerShell `ZipFile` inspection verifies every required file (`AppxManifest.xml`, `heic-to-jpg.exe`, `heif.dll`, `libde265.dll`, `LICENSES.md`, Store PNGs) is inside the `.msix` and zero `*x265*` files exist.

### Edge Cases Checklist

- [ ] `Major == 0` version blocked locally before ever reaching Partner Center
- [ ] Version drift between `package.json`, `Cargo.toml`, `tauri.conf.json`, and `AboutDialog.tsx` caught by Vitest
- [ ] Windows SDK folder sorting uses `[version]` (not lexicographic string sort)
- [ ] `makeappx.exe` non-zero exit code fails CI immediately (`$LASTEXITCODE`)
- [ ] No UTF-8 BOM written into `AppxManifest.xml`
- [ ] Zero GPL `x265` DLLs staged into MSIX
- [ ] Zero network capabilities (`internetClient`) declared in MSIX manifest
- [ ] `npm run verify` diff budget (`<= 200` non-MD lines) respected per commit

---

## Validation Commands

### Static Analysis & Frontend Checks

```bash
npm run check
```

EXPECT: Zero TypeScript errors, zero ESLint warnings, Prettier clean, Hallmark design lint clean, all Vitest tests (including `scripts/msix-manifest.test.mjs`) pass.

### Unit Tests (Targeted)

```bash
npm test -- scripts/msix-manifest.test.mjs
```

EXPECT: All MSIX manifest & version-sync unit tests pass.

### Full Gate (Decides "Done")

```bash
npm run verify
```

EXPECT: Exit code `0` — `vite build`, `typecheck`, `lint`, `format`, `design`, `vitest`, `rustfmt`, `clippy+test`, and `diff-budget (<= 200)` all `[PASS]`.

### Remote Windows CI Verification

```text
GitHub Actions → Build & Release Installers → Windows NSIS (x64)
```

EXPECT: Green build, `makeappx.exe` succeeds, ZIP content check passes, `heic-to-jpg-windows-msix` artifact contains `HEIC-to-JPG-Lite-Offline_1.0.0.0_x64.msix` and `SHA256SUMS-msix.txt`.

### Manual Validation (Store Certification & Live Install)

- [ ] Download `HEIC-to-JPG-Lite-Offline_1.0.0.0_x64.msix` from GitHub Actions artifact
- [ ] Upload to Partner Center → automated package acceptance passes with zero errors
- [ ] Verify `https://github.com/hanssagita/heic-to-jpg/blob/main/PRIVACY.md` loads publicly (HTTP 200)
- [ ] Submit in Partner Center with `runFullTrust` certification notes
- [ ] After certification approval, install on a Windows 10/11 PC from `https://apps.microsoft.com/detail/9PJT0XDXLMNV`
- [ ] Turn off Wi-Fi, drop a real `.heic` photo + folder, verify conversion, EXIF preservation, `Show in folder`, and `About` dialog (`Version 1.0.0`)

---

## Acceptance Criteria

- [ ] All 4 app version locations synced to `1.0.0` (MSIX `1.0.0.0`)
- [ ] `scripts/msix-manifest.mjs` and `scripts/msix-manifest.test.mjs` implemented and passing
- [ ] `npm run verify` exits `0`
- [ ] `PRIVACY.md` published on `main` and reachable via public HTTPS
- [ ] `.github/workflows/build-windows.yml` builds and verifies `HEIC-to-JPG-Lite-Offline_1.0.0.0_x64.msix` cleanly on `windows-latest`
- [ ] Partner Center accepts `.msix` with zero validation errors and certifies **HEIC to JPG Lite (Offline)**
- [ ] Live Store URL `https://apps.microsoft.com/detail/9PJT0XDXLMNV` works and `README.md` / `SECURITY.md` / `CHANGELOG.md` are synced

## Completion Checklist

- [ ] Code follows discovered patterns (`scripts/verify.mjs` ESM style, PowerShell CI guards)
- [ ] Error handling matches codebase style (fail-fast `Error` / `$LASTEXITCODE` / `throw`)
- [ ] Tests follow `scripts/verify.test.mjs` Vitest structure
- [ ] No new dependencies added (`package.json` / `Cargo.toml` deps untouched)
- [ ] Protected files edited only after explicit human approval
- [ ] `.ai-context/features/windows-packaging.md` and ADR `007` promoted
- [ ] No unnecessary scope additions
- [ ] Self-contained — zero codebase searches or questions needed during implementation

## Risks

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Partner Center questions `runFullTrust` capability | Medium | Medium (review delay 1–2 days) | Include detailed certification notes explaining local file/folder picker + 100% offline processing; omit `internetClient` capability |
| Partner Center requests `StoreLogo` / scale-200 assets or rejects PNG sizing | Low | Low | `src-tauri/icons/` already has exact `50x50`, `44x44`, `71x71`, `150x150`, `310x310` PNGs generated by `tauri icon`; if Store requests scale-200 variants, copy existing `Square89x89Logo.png` / `Square284x284Logo.png` or resize from `icon.png` (512×512) |
| WebView2 missing on stripped Windows 10 LTSC test VM | Low | Medium | Target `MinVersion="10.0.19041.0"` (Windows 10 2004+ / Windows 11 where Evergreen WebView2 is standard); Store certification runs on current Windows 11 desktop images |
| Single commit exceeds 200-line `scripts/verify.mjs` diff budget | Low | Low | Keep `msix-manifest.mjs` (~60 lines) + test (~70 lines) + workflow (~45 lines) compact (~175 total), or split into Commit 1 (Tasks 1–4) and Commit 2 (Task 5) |
| `makeappx.exe` path changes on future `windows-latest` image | Low | Medium | Dynamically locate latest `10.*` SDK via `[version]` sort under `Windows Kits\10\bin` with explicit fail-fast error |

## Notes

- **macOS development fully supported**: Every code edit, unit test, Prettier/ESLint/Hallmark check, and Rust check runs locally on macOS; only the final Windows binary + `makeappx.exe` step runs on GitHub Actions `windows-latest`.
- **Zero cost**: Individual Microsoft Store developer account is free, GitHub Actions public repo runners are free, and Microsoft Store code-signs the uploaded `.msix` for free.
- **No LGPL conflict**: App is MIT open-source on GitHub (`https://github.com/hanssagita/heic-to-jpg`), and `heif.dll` + `libde265.dll` + `LICENSES.md` are bundled dynamically inside the MSIX without GPL `x265`.
