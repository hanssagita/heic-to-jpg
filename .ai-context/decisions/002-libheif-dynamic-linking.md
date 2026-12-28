# ADR 002: Decode HEIC with dynamically linked libheif

- Date: 2026-12-28
- Status: Accepted, not implemented yet
- Source: `docs/architecture.md`, `THIRD_PARTY_LICENSES.md`

## Context

The app must decode HEIC offline, also on PCs without Microsoft's paid HEVC extension. `libheif` and `libde265` are LGPL-3.0, and the app is meant to be sold.

## Decision

Use `libheif-rs` linked dynamically to `libheif.dll` and `libde265.dll`, built with vcpkg and shipped through Tauri `bundle.resources`. Put the decoder behind a `HeicDecoder` trait in `src-tauri/src/core/`.

## Alternatives rejected

- Static linking — conflicts with the LGPL plan for a closed-source build.
- Windows WIC only — depends on the HEVC extension. It stays possible as a fallback behind the trait.
- Magick.NET, WASM `libheif-js`, paid SDK — considered in the PRD and not chosen.

## Affected files / modules

- `src-tauri/src/core/`, `src-tauri/tauri.conf.json`, `THIRD_PARTY_LICENSES.md`
