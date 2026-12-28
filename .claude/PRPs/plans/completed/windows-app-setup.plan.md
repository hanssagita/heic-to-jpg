# Plan: Windows App Foundation & Project Setup (Phases 1–4)

## Summary
Set up the complete, clean, testable **Tauri v2** (React + TypeScript + Vite + Tailwind CSS v4 + Rust) Windows desktop app foundation for `heic-to-jpg`. This plan delivers a runnable Hello World desktop shell with typed React ↔ Rust IPC, dual frontend/backend unit test harnesses (`Vitest` + `cargo test`), lint/format/typecheck gates, GitHub Actions CI that builds a downloadable Windows NSIS `-setup.exe` installer on `windows-latest`, and commercial licensing/architecture docs — with zero HEIC conversion implementation yet.

## User Story
As a developer building a commercial offline HEIC-to-JPG Windows app for low-spec laptops,
I want a clean, lightweight, tested Tauri v2 project foundation with automated Windows installer builds,
So that I can verify installation on my Windows laptop immediately and implement HEIC conversion cleanly in the next phase.

## Problem → Solution
Empty GitHub repository with only `README.md` and an outdated Homebrew `rustc 1.84.0` ahead of `rustup` in `$PATH` → Production-ready Tauri v2 Hello World repository with verified Rust toolchain, typed React ↔ Rust bridge, passing FE + BE unit tests, lint/typecheck scripts, and automated GitHub Actions Windows NSIS `.exe` builds.

## Metadata
- **Complexity**: Large (greenfield multi-layer scaffold: frontend, Rust backend, test harnesses, CI, docs)
- **Source PRD**: `.claude/PRPs/prds/windows-app-setup.prd.md`
- **PRD Phase**: Phases 1–4 (Repo & Toolchain Prep, Tauri v2 App Scaffold, Unit Tests & Quality Gates, Windows CI & Licensing Docs)
- **Estimated Files**: ~26 files (+ generated Tauri icon assets)

---

## UX Design

### Before
```
┌──────────────────────────────────────────────┐
│  Empty repo (README.md only)                 │
│  No desktop app, no tests, no Windows build  │
└──────────────────────────────────────────────┘
```

### After
```
┌──────────────────────────────────────────────────────────┐
│  HEIC to JPG (Hello World Setup Shell)             _ □ X │
├──────────────────────────────────────────────────────────┤
│                                                          │
│   HEIC to JPG                                            │
│   Offline Windows HEIC → JPG Converter (Setup Shell)     │
│                                                          │
│   [ Check Backend Connection ]                           │
│                                                          │
│   Status: Connected — heic-to-jpg v0.1.0 (windows/macos) │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

### Interaction Changes
| Touchpoint | Before | After | Notes |
|---|---|---|---|
| Local Dev (`npm run tauri dev`) | None | Launches lightweight Hello World desktop window | Works on macOS (dev) and Windows |
| Backend Health Button | None | Calls Rust `health_check` command via Tauri IPC and renders app version + OS | Proves end-to-end FE ↔ BE bridge without adding conversion code |
| Windows Delivery | None | GitHub Actions `windows-latest` produces downloadable `*-setup.exe` (NSIS) | Ready for Phase 5 Windows laptop smoke test |

---

## Mandatory Reading

Files that MUST be read before implementing:

| Priority | File | Lines | Why |
|---|---|---|---|
| P0 (critical) | `.claude/PRPs/prds/windows-app-setup.prd.md` | 1–240 | Source of truth for scope, constraints, stack decisions, and non-goals |
| P1 (important) | `README.md` | 1–5 | Existing initial file to expand with dev/build instructions |

## External Documentation

| Topic | Source | Key Takeaway |
|---|---|---|
| Tauri v2 Project Structure & Vite | `tauri-apps/tauri-docs` (`v2/start/project-structure.mdx`, `v2/start/frontend/vite.mdx`) | Frontend at repo root (`src/`), Rust in `src-tauri/` with `src/main.rs` + `src/lib.rs`, `capabilities/default.json`, `build.frontendDist: "../dist"`, `build.devUrl: "http://localhost:1420"` |
| Tauri v2 Windows NSIS & WebView2 | `tauri-apps/tauri-docs` (`v2/distribute/windows-installer.mdx`) | Set `bundle.targets: ["nsis"]` and `bundle.windows.webviewInstallMode: { "type": "embedBootstrapper" }` (~1.8 MB overhead; auto-installs WebView2 if missing on Win10) |
| Tauri v2 GitHub Actions | `tauri-apps/tauri-docs` (`v2/distribute/Pipelines/github.mdx`) | Use `actions/setup-node`, `dtolnay/rust-toolchain@stable`, `swatinem/rust-cache@v2` (`workspaces: './src-tauri -> target'`), and `npm run tauri build -- --bundles nsis` on `windows-latest` |
| Tauri v2 Frontend Mocking | `tauri-apps/tauri-docs` (`v2/develop/Tests/mocking.mdx`) | Use `@tauri-apps/api/mocks` (`mockIPC`, `clearMocks`) in Vitest; polyfill `window.crypto.getRandomValues` via `node:crypto` `randomFillSync` in `jsdom` setup |
| Vitest + React Testing Library | `vitest-dev/vitest` (`docs/config/globals.md`, `examples/projects/packages/client/vitest.config.ts`) | Separate `vitest.config.ts` importing `defineConfig` from `vitest/config`, `environment: 'jsdom'`, `globals: true`, `setupFiles: './src/test/setup.ts'`, and `"types": ["vitest/globals"]` in `tsconfig.json` |
| Tailwind CSS v4 + Vite | `tailwindlabs/tailwindcss.com` (`src/docs/upgrade-guide.mdx`) | Install `tailwindcss` + `@tailwindcss/vite`, register `tailwindcss()` in `vite.config.ts`, single `@import "tailwindcss";` in `src/index.css` (no `tailwind.config.js` needed) |

---

## Patterns to Mirror

*Greenfield repository — these are the canonical project conventions established by this setup plan and mirrored in all subsequent feature phases.*

### NAMING_CONVENTION
```text
Frontend (TypeScript/React):
- Components: PascalCase files & exports (`src/App.tsx`, `src/components/DropZone.tsx`)
- Utilities / IPC wrappers: camelCase files (`src/lib/tauri.ts`)
- Types / Interfaces: PascalCase (`HealthStatus`)
- Co-located tests: `<FileName>.test.ts(x)` (`src/App.test.tsx`)

Backend (Rust in `src-tauri/src/`):
- Modules & files: snake_case (`commands/health.rs`, `core/mod.rs`)
- Structs & Traits: PascalCase (`HealthStatus`, future `HeicDecoder`)
- Tauri commands: snake_case Rust fns returning `Result<T, String>` or typed `Serialize` structs (`health_check`), with `#[serde(rename_all = "camelCase")]` on IPC DTOs
- Unit tests: inline `#[cfg(test)] mod tests` inside each Rust module
```

### ERROR_HANDLING
```typescript
// Frontend IPC boundary pattern (src/lib/tauri.ts)
export async function checkBackendHealth(): Promise<HealthStatus> {
  try {
    return await invoke<HealthStatus>('health_check');
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(`Backend health check failed: ${message}`);
  }
}
```
```rust
// Backend command pattern (src-tauri/src/commands/health.rs)
// Commands return structured DTOs or Result<T, String> with clear messages; never panic/.unwrap() on user/runtime paths.
#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HealthStatus {
    pub app_name: String,
    pub version: String,
    pub target_os: String,
    pub status: String,
}
```

### LOGGING_PATTERN
```text
Setup phase keeps runtime logging minimal (no heavy logging plugin yet):
- Frontend: display user-friendly error text in UI state; avoid noisy console.log in production code.
- Backend: avoid println! debug spam in commands; structured logging (`tauri-plugin-log` / `tracing`) deferred until conversion pipeline phase.
```

### IPC_LAYER_PATTERN
```text
UI Components (`src/App.tsx`)
    ↓ calls typed wrapper
IPC Client (`src/lib/tauri.ts`) — single place importing `@tauri-apps/api/core`
    ↓ invoke('health_check')
Tauri Command (`src-tauri/src/commands/health.rs`) — thin adapter
    ↓ calls pure function / core module
Core Domain (`src-tauri/src/core/`) — pure Rust, zero Tauri runtime dependency, fast `cargo test`
```

### TEST_STRUCTURE
```typescript
// src/test/setup.ts
import '@testing-library/jest-dom/vitest';
import { randomFillSync } from 'node:crypto';
import { afterEach, beforeAll } from 'vitest';
import { clearMocks } from '@tauri-apps/api/mocks';

beforeAll(() => {
  Object.defineProperty(window, 'crypto', {
    value: {
      getRandomValues: <T extends ArrayBufferView>(buffer: T): T => {
        randomFillSync(buffer as NodeJS.ArrayBufferView);
        return buffer;
      },
    },
    configurable: true,
  });
});

afterEach(() => {
  clearMocks();
});
```

---

## Files to Change

| File | Action | Justification |
|---|---|---|
| `.gitignore` | CREATE | Ignore `node_modules/`, `dist/`, `src-tauri/target/`, OS & editor artifacts |
| `.editorconfig` | CREATE | Consistent LF line endings and indentation across macOS & Windows |
| `rust-toolchain.toml` | CREATE | Pin `stable` Rust channel + `rustfmt` & `clippy` components consistently across local & CI |
| `package.json` | CREATE | Frontend & Tauri CLI dependencies + standardized dev/test/lint/typecheck/build scripts |
| `index.html` | CREATE | Vite SPA entry point |
| `vite.config.ts` | CREATE | Vite + React + Tailwind v4 plugin configured for Tauri v2 (`port: 1420`, `strictPort: true`) |
| `vitest.config.ts` | CREATE | Vitest + React + `jsdom` unit test configuration |
| `tsconfig.json` | CREATE | Strict TypeScript config for `src/` with `vitest/globals` |
| `tsconfig.node.json` | CREATE | TypeScript config for Vite/Vitest config files |
| `eslint.config.js` | CREATE | ESLint 9 flat config for React + TypeScript + Hooks |
| `.prettierrc` | CREATE | Formatting rules aligned with ESLint & `.editorconfig` |
| `src/index.css` | CREATE | Tailwind CSS v4 entry (`@import "tailwindcss";`) |
| `src/main.tsx` | CREATE | React 19 root mount |
| `src/lib/tauri.ts` | CREATE | Typed IPC wrapper (`HealthStatus`, `checkBackendHealth`) |
| `src/App.tsx` | CREATE | Clean Hello World shell demonstrating Tailwind UI + `health_check` IPC call |
| `src/test/setup.ts` | CREATE | Testing Library matchers + `jsdom` WebCrypto polyfill + Tauri `clearMocks()` |
| `src/App.test.tsx` | CREATE | Frontend unit tests covering render, IPC success, and IPC error states |
| `src-tauri/Cargo.toml` | CREATE | Rust crate manifest (`tauri = "2"`, `serde`, `serde_json`, `lib` + `bin` targets) |
| `src-tauri/build.rs` | CREATE | Standard `tauri_build::build()` script |
| `src-tauri/tauri.conf.json` | CREATE | Tauri v2 app, window, and Windows NSIS + WebView2 bootstrapper config |
| `src-tauri/capabilities/default.json` | CREATE | Minimal default window capability (`core:default`) |
| `src-tauri/icons/*` | CREATE | Valid multi-size PNG/ICO/ICNS icon set generated via `npx tauri icon` from minimal placeholder SVG |
| `src-tauri/src/main.rs` | CREATE | Thin Windows-subsystem entry point calling `heic_to_jpg_lib::run()` |
| `src-tauri/src/lib.rs` | CREATE | Tauri builder wiring `commands::health::health_check` |
| `src-tauri/src/commands/mod.rs` | CREATE | Commands module index |
| `src-tauri/src/commands/health.rs` | CREATE | `health_check` Tauri command + pure builder helper + Rust unit tests |
| `src-tauri/src/core/mod.rs` | CREATE | Documented empty boundary module for future conversion engine (no impl) |
| `.github/workflows/ci.yml` | CREATE | Push/PR CI running FE lint, format, typecheck, Vitest, Vite build + Rust fmt, clippy, `cargo test` |
| `.github/workflows/build-windows.yml` | CREATE | `windows-latest` workflow building & uploading NSIS `-setup.exe` artifact |
| `README.md` | UPDATE | Full developer setup, Mac/Windows notes, scripts, CI artifact download instructions |
| `THIRD_PARTY_LICENSES.md` | CREATE | Commercial license compliance tracker (MIT/Apache-2.0 deps + future LGPL-3.0 `libheif` rules) |
| `docs/architecture.md` | CREATE | Concise architecture map, folder conventions, and locked HEIC library strategy for next phase |

## NOT Building

- No HEIC decoding, JPG encoding, `libheif-rs` dependency, or `vcpkg` setup in `Cargo.toml` or CI yet.
- No file/folder picker, drag-and-drop zone, progress bar, or batch queue UI.
- No payment/license key logic, auto-updater, or Windows code-signing certificates.
- No Playwright E2E harness yet (unit tests only in setup phase; E2E added once user flows exist).

---

## Step-by-Step Tasks

### Task 1: Repo Hygiene & Rust Toolchain Readiness (Phase 1)
- **ACTION**: Create `.gitignore`, `.editorconfig`, `rust-toolchain.toml`, and ensure the local Rust toolchain meets Tauri v2 MSRV (1.90+).
- **IMPLEMENT**:
  - `.gitignore`: ignore `node_modules/`, `dist/`, `coverage/`, `src-tauri/target/`, `src-tauri/gen/schemas/`, `.DS_Store`, `Thumbs.db`, `*.log`, `.env*`.
  - `.editorconfig`: `root = true`, UTF-8, LF, insert final newline, 2 spaces for `*.{ts,tsx,js,json,yml,yaml,css,html,md}`, 4 spaces for `*.rs`.
  - `rust-toolchain.toml`:
    ```toml
    [toolchain]
    channel = "stable"
    components = ["rustfmt", "clippy"]
    ```
  - Upgrade local `rustup` stable toolchain (`~/.cargo/bin/rustup update stable`) and note PATH precedence when invoking `cargo`/`rustc` locally.
- **MIRROR**: N/A (repo baseline).
- **IMPORTS**: None.
- **GOTCHA**: On this macOS host, `/opt/homebrew/bin/rustc` (1.84.0) precedes `~/.cargo/bin` in `$PATH`. Always run Cargo commands with `PATH="$HOME/.cargo/bin:$PATH"` (or update shell profile / unlink Homebrew `rust`) so `rust-toolchain.toml` is honored and `rustc` is latest stable (>=1.90) with `clippy` and `rustfmt`.
- **VALIDATE**:
  ```bash
  PATH="$HOME/.cargo/bin:$PATH" rustc --version && PATH="$HOME/.cargo/bin:$PATH" cargo clippy --version && PATH="$HOME/.cargo/bin:$PATH" cargo fmt --version
  ```
  EXPECT: Rust >= 1.90 stable, `clippy` and `rustfmt` available.

### Task 2: Frontend Package, TypeScript, Vite & Tailwind v4 Setup (Phase 2A)
- **ACTION**: Initialize `package.json`, install React 19, Vite, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), `@tauri-apps/api`, and `@tauri-apps/cli`, and configure `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`, `index.html`, and `src/index.css`.
- **IMPLEMENT**:
  - `package.json`: `"type": "module"`, `"private": true`, `"version": "0.1.0"`, scripts:
    - `"dev": "vite"`
    - `"build": "tsc -b && vite build"` (or `"tsc --noEmit && vite build"`)
    - `"preview": "vite preview"`
    - `"tauri": "tauri"`
    - `"test": "vitest run"`
    - `"test:watch": "vitest"`
    - `"typecheck": "tsc --noEmit"`
    - `"lint": "eslint ."`
    - `"format:check": "prettier --check ."`
    - `"check": "npm run typecheck && npm run lint && npm run format:check && npm test"`
  - `vite.config.ts`: register `react()` and `tailwindcss()`; set `clearScreen: false`, `server: { port: 1420, strictPort: true, watch: { ignored: ['**/src-tauri/**'] } }`, `envPrefix: ['VITE_', 'TAURI_ENV_*']`.
  - `tsconfig.json`: strict mode (`strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`), `jsx: "react-jsx"`, `moduleResolution: "bundler"`, `noEmit: true`, `types: ["vitest/globals"]`, `include: ["src"]`.
  - `src/index.css`: `@import "tailwindcss";`.
- **MIRROR**: External Docs — Tauri v2 Vite guide & Tailwind v4 Vite guide.
- **IMPORTS**: `@vitejs/plugin-react`, `@tailwindcss/vite`, `vite`.
- **GOTCHA**: Keep `vite.config.ts` free of `vitest/config` imports by placing Vitest settings in `vitest.config.ts` so Vite build types never collide with Vitest types.
- **VALIDATE**: `npm run typecheck && npm run build` → EXPECT: clean `dist/` output, 0 TS errors.

### Task 3: Hello World UI & Typed IPC Client (Phase 2B)
- **ACTION**: Create `src/lib/tauri.ts`, `src/App.tsx`, and `src/main.tsx`.
- **IMPLEMENT**:
  - `src/lib/tauri.ts`: export `HealthStatus` interface (`appName`, `version`, `targetOs`, `status`) and `checkBackendHealth()` calling `invoke<HealthStatus>('health_check')` with clean error wrapping.
  - `src/App.tsx`: clean, minimal, accessible Tailwind UI displaying app title ("HEIC to JPG"), subtitle ("Offline Windows HEIC to JPG Converter — Setup Shell"), a "Check Backend Connection" button that calls `checkBackendHealth()`, loading state, success badge showing returned version & OS, and clear error banner on failure.
  - `src/main.tsx`: mounts `<React.StrictMode><App /></React.StrictMode>` onto `#root` and imports `./index.css`.
- **MIRROR**: `ERROR_HANDLING` and `IPC_LAYER_PATTERN` above.
- **IMPORTS**: `@tauri-apps/api/core` (`invoke`), `react` (`useState`).
- **GOTCHA**: Never call `invoke()` directly inside JSX event handlers — always go through `src/lib/tauri.ts` so future conversion commands stay centralized and testable.
- **VALIDATE**: `npm run typecheck && npm run build` → EXPECT: clean compile.

### Task 4: Tauri v2 Rust Backend & Windows NSIS Configuration (Phase 2C)
- **ACTION**: Create `src-tauri/` structure (`Cargo.toml`, `build.rs`, `tauri.conf.json`, `capabilities/default.json`, `src/main.rs`, `src/lib.rs`, `src/commands/mod.rs`, `src/commands/health.rs`, `src/core/mod.rs`) and generate valid icon set.
- **IMPLEMENT**:
  - `src-tauri/Cargo.toml`:
    - `[package]` `name = "heic-to-jpg"`, `version = "0.1.0"`, `edition = "2021"`, `rust-version = "1.77.2"`
    - `[lib]` `name = "heic_to_jpg_lib"`, `crate-type = ["staticlib", "cdylib", "rlib"]`
    - `[build-dependencies]` `tauri-build = { version = "2", features = [] }`
    - `[dependencies]` `tauri = { version = "2", features = [] }`, `serde = { version = "1", features = ["derive"] }`, `serde_json = "1"`
  - `src-tauri/tauri.conf.json`:
    - `productName: "HEIC to JPG"`, `version: "0.1.0"`, `identifier: "com.hanssagita.heictojpg"`
    - `build`: `beforeDevCommand: "npm run dev"`, `devUrl: "http://localhost:1420"`, `beforeBuildCommand: "npm run build"`, `frontendDist: "../dist"`
    - `app.windows`: single window (`title: "HEIC to JPG"`, `width: 800`, `height: 600`, `minWidth: 640`, `minHeight: 480`, `resizable: true`)
    - `bundle`: `active: true`, `targets: ["nsis"]`, `icon: ["icons/32x32.png", "icons/128x128.png", "icons/128x128@2x.png", "icons/icon.icns", "icons/icon.ico"]`, `windows: { webviewInstallMode: { type: "embedBootstrapper" }, nsis: { installMode: "currentUser" } }`
  - `src-tauri/capabilities/default.json`: identifier `"default"`, `windows: ["main"]`, `permissions: ["core:default"]`.
  - `src-tauri/src/commands/health.rs`: pure `build_health_status()` helper + `#[tauri::command] pub fn health_check() -> HealthStatus` + `#[cfg(test)] mod tests` validating non-empty `app_name`, valid `version` matching `env!("CARGO_PKG_VERSION")`, valid `target_os`, `status == "ok"`, and JSON `camelCase` serialization.
  - `src-tauri/src/core/mod.rs`: doc comment reserving this module for pure-Rust conversion logic (e.g., `HeicDecoder` trait) in the next phase.
  - `src-tauri/src/lib.rs`: `pub mod commands; pub mod core;` and `pub fn run()` registering `tauri::generate_handler![commands::health::health_check]`.
  - `src-tauri/src/main.rs`: `#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]` calling `heic_to_jpg_lib::run()`.
  - Icons: create a crisp minimal 1024x1024 PNG placeholder (e.g., via Python/Node script or SVG→PNG) and run `npx tauri icon <source.png>` to generate exact `src-tauri/icons/{32x32.png,128x128.png,128x128@2x.png,icon.icns,icon.ico}` required by Tauri's Windows NSIS bundler!
- **MIRROR**: `NAMING_CONVENTION`, `ERROR_HANDLING`, `IPC_LAYER_PATTERN`.
- **IMPORTS**: `serde::Serialize`, `tauri`.
- **GOTCHA**:
  1. `tauri::generate_context!()` validates that every icon listed in `tauri.conf.json` exists AND is a valid RGBA PNG / ICO at compile time — missing or non-RGBA icons fail `cargo check` / `cargo test` immediately! Always generate via `npx tauri icon`.
  2. `nsis.installMode: "currentUser"` avoids UAC admin prompts on restricted/corporate Windows laptops and makes installs frictionless.
- **VALIDATE**:
  ```bash
  PATH="$HOME/.cargo/bin:$PATH" cargo test --manifest-path src-tauri/Cargo.toml
  PATH="$HOME/.cargo/bin:$PATH" cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings
  ```
  EXPECT: All Rust unit tests pass, zero clippy warnings.

### Task 5: Frontend Unit Tests, ESLint & Prettier (Phase 3)
- **ACTION**: Install and configure Vitest, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`, ESLint 9 (`@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`), and Prettier; write `vitest.config.ts`, `src/test/setup.ts`, `src/App.test.tsx`, `eslint.config.js`, `.prettierrc`, `.prettierignore`.
- **IMPLEMENT**:
  - `vitest.config.ts`: `defineConfig` from `vitest/config` with `plugins: [react()]`, `test: { globals: true, environment: 'jsdom', setupFiles: './src/test/setup.ts' }`.
  - `src/test/setup.ts`: follow `TEST_STRUCTURE` pattern verbatim (`jest-dom/vitest`, `window.crypto.getRandomValues` polyfill, `afterEach(() => clearMocks())`).
  - `src/App.test.tsx`: 3 focused tests:
    1. Renders app title and Check Backend Connection button.
    2. Clicking button invokes `health_check` via `mockIPC` and displays returned version & OS.
    3. Clicking button when `mockIPC` rejects displays an accessible error alert (`role="alert"`) without crashing.
  - `eslint.config.js`: flat config ignoring `dist/`, `src-tauri/target/`, `node_modules/`, enabling recommended TS + React Hooks rules.
  - `.prettierrc` & `.prettierignore`: 2-space indent, single quotes, trailing commas, ignore `dist/`, `src-tauri/`, `package-lock.json`, `.claude/`.
- **MIRROR**: `TEST_STRUCTURE` above.
- **IMPORTS**: `@testing-library/react`, `@testing-library/user-event`, `@tauri-apps/api/mocks`, `vitest`.
- **GOTCHA**: Include `.claude/` and `src-tauri/` in `.prettierignore` and `eslint.config.js` ignores so linting/formatting checks stay focused on app source files.
- **VALIDATE**: `npm run check` → EXPECT: `typecheck`, `lint`, `format:check`, and `vitest run` all pass with exit code 0.

### Task 6: GitHub Actions CI & Windows NSIS Installer Workflow (Phase 4A)
- **ACTION**: Create `.github/workflows/ci.yml` and `.github/workflows/build-windows.yml`.
- **IMPLEMENT**:
  - `.github/workflows/ci.yml` (triggers: `push` to `main`, `pull_request`):
    - Job `frontend` (`ubuntu-latest`): checkout, `actions/setup-node@v4` (Node 22/24, `cache: 'npm'`), `npm ci`, `npm run check`, `npm run build`.
    - Job `backend` (`windows-latest` — validates real Windows MSVC compilation + Rust tests!): checkout, `actions/setup-node@v4`, `npm ci`, `npm run build` (needed so `frontendDist` exists for `tauri::generate_context!()`), `dtolnay/rust-toolchain@stable` with `components: rustfmt, clippy`, `swatinem/rust-cache@v2` (`workspaces: './src-tauri -> target'`), `cargo fmt --manifest-path src-tauri/Cargo.toml --check`, `cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings`, `cargo test --manifest-path src-tauri/Cargo.toml`.
  - `.github/workflows/build-windows.yml` (triggers: `workflow_dispatch`, `push` to `main`, `push` tags `v*`):
    - Job `build-windows` (`windows-latest`): checkout, `actions/setup-node@v4` (`cache: 'npm'`), `dtolnay/rust-toolchain@stable`, `swatinem/rust-cache@v2` (`workspaces: './src-tauri -> target'`), `npm ci`, `npm run tauri build -- --bundles nsis`, upload `src-tauri/target/release/bundle/nsis/*.exe` via `actions/upload-artifact@v4` (`name: heic-to-jpg-windows-nsis`, `retention-days: 30`).
- **MIRROR**: External Docs — Tauri v2 GitHub Actions guide.
- **IMPORTS**: GitHub Actions `actions/checkout@v4`, `actions/setup-node@v4`, `dtolnay/rust-toolchain@stable`, `swatinem/rust-cache@v2`, `actions/upload-artifact@v4`.
- **GOTCHA**:
  1. `tauri::generate_context!()` checks that `frontendDist` (`../dist`) exists during `cargo test`/`cargo clippy` in CI — running `npm run build` BEFORE `cargo clippy`/`cargo test` in the `backend` job prevents build-script failure!
  2. Running the `backend` CI job on `windows-latest` avoids Linux-only `libwebkit2gtk` apt-get boilerplate while verifying our actual target OS (Windows MSVC).
- **VALIDATE**: Inspect YAML syntax cleanly; verify workflow triggers and artifact paths match `src-tauri/tauri.conf.json`.

### Task 7: Documentation & Commercial Licensing Scaffolding (Phase 4B)
- **ACTION**: Update `README.md` and create `THIRD_PARTY_LICENSES.md` and `docs/architecture.md`.
- **IMPLEMENT**:
  - `README.md`: concise overview, prerequisites (Node 20+, Rust stable via `rustup`), quick start (`npm install`, `npm run tauri dev`), testing & quality commands (`npm run check`, `cargo test`), building Windows NSIS installer (via GitHub Actions artifact or locally on Windows `npm run tauri build -- --bundles nsis`), and project directory overview.
  - `THIRD_PARTY_LICENSES.md`: documents current MIT/Apache-2.0 stack dependencies + explicit checklist for the upcoming conversion phase (`libheif` / `libde265` LGPL-3.0 dynamic `.dll` linking via `vcpkg`, side-by-side distribution in Tauri `bundle.resources`, license text inclusion, and pre-launch HEVC patent review).
  - `docs/architecture.md`: 1-page architecture reference showing Frontend (`src/`) ↔ IPC (`src/lib/tauri.ts`) ↔ Rust Commands (`src-tauri/src/commands/`) ↔ Pure Core (`src-tauri/src/core/`), locked library decisions (`libheif-rs` dynamic DLL + `jpeg-encoder`/`image` + `rayon`), and low-spec performance guardrails.
- **MIRROR**: PRD Decisions Log & Technical Approach.
- **IMPORTS**: None.
- **GOTCHA**: Keep docs lean and factual — only describe what actually exists now vs clearly labeled "Planned (Next Phase)".
- **VALIDATE**: Verify all markdown links and commands match actual files and `package.json` scripts.

---

## Testing Strategy

### Unit Tests

| Test | Input | Expected Output | Edge Case? |
|---|---|---|---|
| FE: `App` initial render | Default mount | Shows "HEIC to JPG" heading and enabled "Check Backend Connection" button | No |
| FE: `App` IPC health success | `mockIPC('health_check')` returns `{ appName: 'heic-to-jpg', version: '0.1.0', targetOs: 'windows', status: 'ok' }` | Renders connected status with version `0.1.0` and OS `windows` | No |
| FE: `App` IPC error handling | `mockIPC('health_check')` throws `"IPC unavailable"` | Displays `role="alert"` error message containing `"IPC unavailable"` and re-enables button | Yes |
| BE: `build_health_status` | Default call | `app_name == "heic-to-jpg"`, `version == CARGO_PKG_VERSION`, non-empty `target_os`, `status == "ok"` | No |
| BE: `HealthStatus` JSON contract | `serde_json::to_value(status)` | Serializes with exact `camelCase` keys (`appName`, `version`, `targetOs`, `status`) matching TS interface | Yes |

### Edge Cases Checklist
- [x] IPC failure / backend error propagated cleanly to UI (`role="alert"`)
- [x] TS ↔ Rust JSON key casing mismatch (`#[serde(rename_all = "camelCase")]` tested explicitly)
- [x] `jsdom` missing WebCrypto (`window.crypto.getRandomValues` polyfilled in `src/test/setup.ts`)
- [x] Missing `dist/` directory during Rust CI checks (mitigated by building FE first in CI)
- [x] macOS Homebrew `rustc` shadowing `rustup` (documented + explicit `PATH` check)

---

## Validation Commands

### Static Analysis
```bash
npm run typecheck && npm run lint && npm run format:check
PATH="$HOME/.cargo/bin:$PATH" cargo fmt --manifest-path src-tauri/Cargo.toml --check
PATH="$HOME/.cargo/bin:$PATH" cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings
```
EXPECT: Zero type, lint, format, or clippy errors.

### Unit Tests
```bash
npm test
PATH="$HOME/.cargo/bin:$PATH" cargo test --manifest-path src-tauri/Cargo.toml
```
EXPECT: All Vitest (3+) and Rust `cargo test` (2+) tests pass.

### Build Verification
```bash
npm run build
PATH="$HOME/.cargo/bin:$PATH" cargo check --manifest-path src-tauri/Cargo.toml
```
EXPECT: Frontend `dist/` builds cleanly and Rust Tauri binary compiles with zero errors.

### Local Dev Smoke Test (macOS)
```bash
PATH="$HOME/.cargo/bin:$PATH" npm run tauri dev
```
EXPECT: Desktop window opens cleanly; clicking "Check Backend Connection" displays live Rust `health_check` status.

### Manual Validation (Phase 5 — after pushing to GitHub)
- [ ] GitHub Actions `CI` workflow passes green on `main`
- [ ] GitHub Actions `Build Windows` workflow passes green and publishes `heic-to-jpg-windows-nsis` artifact
- [ ] Download `*-setup.exe` on Windows laptop, install (no admin UAC prompt required), launch cleanly in <2s, click "Check Backend Connection" → displays `windows`, check Task Manager RAM (<100 MB), verify clean uninstall

---

## Acceptance Criteria
- [ ] All 7 tasks completed
- [ ] All validation commands pass locally (`npm run check`, `npm run build`, `cargo fmt --check`, `cargo clippy`, `cargo test`)
- [ ] Zero HEIC conversion implementation code added (setup milestone strictly respected)
- [ ] Clean, readable folder structure with documented `src-tauri/src/core/` boundary
- [ ] GitHub Actions workflows ready to produce Windows NSIS `-setup.exe` on push
- [ ] Changes cleanly committed and ready to push to `https://github.com/hanssagita/heic-to-jpg`

## Completion Checklist
- [ ] Code follows established naming, IPC, error, and test patterns
- [ ] No hardcoded machine-specific paths in repo files
- [ ] `README.md`, `THIRD_PARTY_LICENSES.md`, and `docs/architecture.md` accurate and concise
- [ ] No unnecessary dependencies or speculative abstractions
- [ ] Self-contained — ready for single-pass `/ecc-prp-implement`

## Risks
| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Homebrew `rustc 1.84.0` picked up instead of `rustup` stable | High | High | Update `rustup stable`, pin `rust-toolchain.toml`, invoke with `PATH="$HOME/.cargo/bin:$PATH"` and document in README |
| `npx tauri icon` or missing icon asset breaks compile | Medium | Medium | Generate complete RGBA PNG/ICO/ICNS icon set from clean 1024x1024 source PNG in Task 4 |
| GitHub Actions `windows-latest` first Rust build takes ~5–8 min | Low | Low | `swatinem/rust-cache@v2` caches Cargo build artifacts for fast subsequent builds |
| Unsigned NSIS `.exe` triggers Windows SmartScreen on laptop | High | Low | Document "More info → Run anyway" for personal dev testing; code-signing deferred to pre-launch |

## Notes
- Keeping `src-tauri/tauri.conf.json` `bundle.targets` as `["nsis"]` keeps CI fast and avoids WiX/VBSCRIPT setup quirks; `.msi` can be added anytime by changing to `["nsis", "msi"]`.
- `npm` (v11.9.0) is used consistently across local dev and GitHub Actions (`package-lock.json` committed for deterministic `npm ci`).
