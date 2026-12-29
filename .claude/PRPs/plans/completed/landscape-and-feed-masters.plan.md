# Plan: Landscape (`16:9`) & Feed (`4:5`) Platform Masters

## Summary
Import the already-rendered `16x9` and `4x5` Hallmark `Dose` kinetic scenes and synced 30.0s 48kHz stereo audio tracks into the existing ChatCut Desktop project (`3feeb42a-4752-4c1e-bfc9-d1298d5ea9f5`), assemble multi-track timelines (`16x9-x-launch` and `4x5-linkedin-feed`) pairing real app UI captures cleanly, preview both with `preview_timeline`, export `launch-demo-16x9.mp4` (`1920×1080`, `30s`) and `feed-walkthrough-4x5.mp4` (`1080×1350`, `30s`) to `.local/marketing/videos/`, and verify all outputs + cover PNGs visually.

## Metadata
- **Complexity**: Small
- **Source PRD**: `.claude/PRPs/prds/marketing-video-campaign.prd.md`
- **PRD Phase**: Phase 3 — Landscape (`16:9`) & Feed (`4:5`) Platform Masters
- **Target Outputs**: `launch-demo-16x9.mp4`, `feed-walkthrough-4x5.mp4`, `cover-16x9.png`, `cover-4x5.png`

## Timeline Layouts (30.0s = 900 frames @ 30fps each)
- **Scene timing (both timelines):** `s1-hook` `0–96f` (`3.2s`) → `s2-reveal` `96–210f` (`3.8s`) → `s3-bg` `210–660f` (`15.0s`) → `s4-proof` `660–786f` (`4.2s`) → `s5-cta` `786–900f` (`3.8s`).
- **`16x9-x-launch` (`ebb9fea4c3`, `1920×1080`):** V2 places `ui-desktop-walkthrough.mp4` (`1680×1360`, ratio `1.2353`) at `left: 720, top: 86, width: 1120, height: 907`, `borderRadius: 24`, `startFrame: 210, durationFrames: 450`. A1 = `audio-16x9.wav` (`0–900f`).
- **`4x5-linkedin-feed` (`e43694d531`, `1080×1350`):** V2 places `ui-compact-walkthrough.mp4` (`960×1080`, ratio `0.8889`) at `left: 116, top: 196, width: 848, height: 954`, `borderRadius: 24`, `startFrame: 210, durationFrames: 450`. A1 = `audio-4x5.wav` (`0–900f`).

## Acceptance Criteria
- [ ] `launch-demo-16x9.mp4` (`1920×1080`, `30fps`, `h264`, AAC stereo, `30.0s`, `0` black frames).
- [ ] `feed-walkthrough-4x5.mp4` (`1080×1350`, `30fps`, `h264`, AAC stereo, `30.0s`, `0` black frames).
- [ ] Both contact sheets inspected via `read_file`; zero clipping, zero overlaps, clean copy.
