# Plan: Engaging Dual-Platform `README.md` Overhaul

## Summary
Upgrade `README.md` into an engaging dual-platform (Windows 10/11 x64 + macOS Apple Silicon M1–M6) storefront featuring paired visual proof (`app-home.jpg` + `v0-2-0-app-home.jpg`), updated `v0.2.0` About dialog (`v0-2-0-about-lgpl.jpg`), and an expanded comparison table adding **macOS Preview / Quick Actions** alongside Paid Converters, Online Websites, and Microsoft's HEVC Codec.

## Files to Change
- `README.md` (UPDATE)
- `docs/marketing/show-hn-and-product-hunt.md` (UPDATE — align slide filenames to `v0-2-0-app-home.jpg` & `v0-2-0-about-lgpl.jpg`)

## Acceptance Criteria
- [ ] Hero, paired screenshots, and comparison table give equal clarity to Windows & macOS Apple Silicon
- [ ] Honest size ratios (`11–48× smaller` for `4.1–4.6 MB` vs `50–200+ MB`)
- [ ] Zero broken relative links/images
- [ ] Prettier + `npm run verify` pass
- [ ] Independent checker approves
