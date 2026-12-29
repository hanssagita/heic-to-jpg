# Plan: Posting Kit, Hygiene Verification & Re-Render Guide

## Summary
Create the copy-paste owner publishing guide (`.local/marketing/videos/posting-kit.md`) with exact file sizes/durations, platform-tuned captions, hashtags, Reply-1 / Comment-1 link rules, upload checklists, and truthful `v0.2.0` claims. Add a concise 1-command regeneration guide (`.local/marketing/video-studio/README.md`). Confirm `.local/` gitignore isolation, verify `npm run verify` passes untouched, and run an independent Loop Checker subagent audit across every deliverable.

## Acceptance Criteria
- [ ] `.local/marketing/videos/posting-kit.md` covers IG Reels, TikTok, YT Shorts, X, LinkedIn, and IG Feed.
- [ ] `.local/marketing/video-studio/README.md` documents re-running the pipeline for `v0.3.0+`.
- [ ] `git status` shows zero `.local/` leakage and zero changes to `src/`, `src-tauri/`, `package.json`, or CI.
- [ ] `npm run verify` exits `0`.
- [ ] Independent Loop Checker approves all deliverables & truthfulness claims.
