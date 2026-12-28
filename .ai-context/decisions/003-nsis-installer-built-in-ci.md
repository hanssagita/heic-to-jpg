# ADR 003: NSIS installer built on GitHub Actions

- Date: 2026-12-28
- Status: Accepted
- Source: `.claude/PRPs/prds/windows-app-setup.prd.md`

## Context

Development happens on macOS, but the product is a Windows installer.

## Decision

Build an NSIS `-setup.exe` on `windows-latest`. Install per user (`currentUser`) so there is no admin prompt, and embed the WebView2 bootstrapper.

## Alternatives rejected

- Cross-compiling from macOS — fragile, and more so once the libheif DLLs are added.
- WiX `.msi`, MSIX — more setup, and not needed for the first release.

## Affected files / modules

- `.github/workflows/build-windows.yml`, `src-tauri/tauri.conf.json`
