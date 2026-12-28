# ADR 001: Tauri v2 with React and Rust

- Date: 2026-12-28
- Status: Accepted
- Source: `.claude/PRPs/prds/windows-app-setup.prd.md`

## Context

The app targets low-spec Windows 10/11 laptops, so installer size and idle memory matter.

## Decision

Use Tauri v2 with a React + TypeScript frontend and a Rust backend. It runs on the WebView2 runtime already in Windows. Use npm as the package manager.

## Alternatives rejected

- Electron — bundles Chromium, so the installer and memory use are several times larger.
- Avalonia, WPF, PySide6 — considered in the PRD; Tauri had the smallest footprint, and Rust and Node were already installed.

## Affected files / modules

- `src/`, `src-tauri/`
