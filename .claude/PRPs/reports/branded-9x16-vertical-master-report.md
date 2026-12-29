# Implementation Report: Branded Kinetic Scenes, Audio & `9:16` Vertical Master

## Summary
Built reusable Hallmark `Dose` kinetic scene & cover renderer (`render_scenes.py`) using bundled Fontsource `.woff2` fonts and real `src-tauri/icons/icon.png`. Synthesized a 28.0s 48kHz stereo soundtrack (`audio-9x16.wav`, `-3.01 dBFS` peak, `-22.1 dBFS` RMS), assembled the multi-track `9x16-reels-tiktok` timeline in ChatCut Desktop project `HEIC to JPG v0.2.0 Campaign`, and exported `.local/marketing/videos/promo-howto-9x16.mp4` + `cover-9x16.png`.

## Tasks Completed
| # | Task | Status | Notes |
|---|---|---|---|
| 1 | `render_scenes.py` | Done | Renders `s1-hook`, `s2-reveal`, `s3-bg`, `s4-proof`, `s5-cta` + `cover-{fmt}.png` for `9x16`, `16x9`, `4x5` |
| 2 | Synced `audio-9x16.wav` | Done | 28.0s, 48kHz stereo, `-3.01 dBFS` peak, `-22.1 dBFS` RMS |
| 3 | ChatCut `9x16-reels-tiktok` export | Done | V1 kinetic scenes, V2 floating real UI (`768×864`, `left: 88, top: 378`, `borderRadius: 24`), A1 audio → `promo-howto-9x16.mp4` |
| 4 | Safe-zone & spec QA | Done | `9.74 MB`, `1080×1920`, `30.0fps`, `h264`, `840` frames, `0` black frames; 100% inside IG Reels/TikTok safe zones |

## Deviations from Plan
- **IIFE isolation in `render_scenes.py`:** Reused `page.set_content()` threw duplicate `const` syntax error and leaked `window.__CUSTOM_TICK__`. Fixed by isolating `ANIM_RUNTIME` in an IIFE, running it before `{body}`, and creating a fresh page per scene.
- **Extra safe-zone margin:** Nudged V2 app UI box from `left: 70, top: 405, 810×911` to `left: 88, top: 378, 768×864` so all content clears even TikTok's strict ad safe zone.

## Validation Results
- `verify_videos.py --safe-zone 9x16`: Exit `0`, `0` black frames, visual inspection passed across all 8 sampled moments.
- ChatCut `preview_timeline`: mix `-19.8 LUFS`, peak `-3.0 dBFS`.
- `read_billing`: transient `fetch failed` on one call; zero paid generation tools were invoked (`0` credit spend). Re-verify in Phase 4.
