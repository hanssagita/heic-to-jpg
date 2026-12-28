# heic-to-jpg

Lightweight, offline **Windows HEIC to JPG** desktop app built with **Tauri v2** (React + TypeScript + Vite + Tailwind CSS v4 + Rust).

> **Current milestone:** App setup & foundation shell (Hello World + IPC health check + unit tests + Windows NSIS CI). HEIC decoding and JPG conversion are intentionally deferred to the next implementation phase.

## Prerequisites

- **Node.js** 20+ (LTS recommended) and `npm`
- **Rust** stable toolchain via [`rustup`](https://rustup.rs/) (`rustfmt` and `clippy` pinned via `rust-toolchain.toml`)
- **Platform requirements:**
  - **Windows:** Microsoft Edge WebView2 (pre-installed on Windows 10/11) + Visual Studio Build Tools (C++ workload)
  - **macOS (dev only):** Xcode Command Line Tools

> **macOS note:** If Homebrew `rust` is installed, it may shadow `~/.cargo/bin`. Prefix cargo commands with `PATH="$HOME/.cargo/bin:$PATH"` or unlink Homebrew Rust so `rustup` and `rust-toolchain.toml` are used.

## Quick Start

```bash
# Install frontend & Tauri CLI dependencies
npm install

# Run the desktop app in development mode
npm run tauri dev
```

## Testing & Quality Checks

```bash
# Frontend: typecheck, lint, format check, and Vitest unit tests
npm run check

# Individual frontend commands
npm run typecheck
npm run lint
npm run format:check
npm test

# Backend (Rust): format, clippy, and unit tests
cargo fmt --manifest-path src-tauri/Cargo.toml --check
cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings
cargo test --manifest-path src-tauri/Cargo.toml
```

## Building the Windows Installer (NSIS `.exe`)

### Via GitHub Actions (recommended from macOS)

1. Push to `main` (or trigger **Build Windows Installer** manually in the GitHub **Actions** tab).
2. Download the `heic-to-jpg-windows-nsis` artifact (`*-setup.exe`).
3. Install on Windows 10/11 (current-user mode, no admin UAC prompt required).

> **SmartScreen note:** Until commercial code-signing is configured, Windows may display an unsigned app warning — click **More info → Run anyway** for personal dev testing.

### Locally on Windows

```bash
npm run tauri build -- --bundles nsis
```

Output is written to `src-tauri/target/release/bundle/nsis/`.

## Project Structure

```text
heic-to-jpg/
├── .github/workflows/       # CI checks & Windows NSIS installer builds
├── docs/architecture.md     # Architecture, IPC conventions, future HEIC lib plan
├── src/                     # React + TypeScript + Tailwind v4 UI
│   ├── lib/tauri.ts         # Centralized typed Tauri IPC client
│   ├── test/setup.ts        # Vitest + Testing Library + mockIPC setup
│   ├── App.tsx              # Setup shell UI
│   └── App.test.tsx         # Frontend unit tests
├── src-tauri/               # Tauri v2 Rust backend
│   ├── capabilities/        # Tauri window permission capabilities
│   ├── icons/               # Multi-size PNG/ICO/ICNS app icons
│   ├── src/
│   │   ├── commands/        # Thin Tauri IPC command adapters
│   │   ├── core/            # Reserved pure-Rust conversion engine boundary
│   │   ├── lib.rs           # App builder & command registration
│   │   └── main.rs          # Desktop binary entry point
│   ├── Cargo.toml
│   └── tauri.conf.json      # Window & Windows NSIS installer config
├── rust-toolchain.toml      # Pinned Rust channel & components
└── THIRD_PARTY_LICENSES.md  # License inventory & future LGPL-3.0 rules
```

## License & Compliance

See [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md) for current dependency licenses and upcoming LGPL-3.0 / HEVC compliance requirements before commercial distribution.
