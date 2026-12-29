# Feature: UI design system

<!-- Last updated: 2026-12-29 -->

## Where it lives

- Rules: `design.md`
- Components: `src/App.tsx`, `src/components/DropZone.tsx`, `src/components/SettingsBar.tsx`, `src/components/QueueList.tsx`, `src/components/ActionBar.tsx`, `src/components/AboutDialog.tsx`
- Icons: `lucide-react` (ISC, always `aria-hidden="true"`, `currentColor`)
- Tokens and base styles: `src/tokens.css`, `src/base.css`, imported by `src/index.css`
- Fonts: imported in `src/main.tsx`
- Checks: `scripts/vendor/hallmark/sloplint.mjs`, `src/design-system.test.ts`

## Key flows

- Edit a UI file → format hook → design check → findings go back to the agent.

## Conventions / gotchas

- Bundled families end in "Variable" (`"Instrument Sans Variable"`). Without it the app silently uses a system font.
- `base.css` must stay in `layer(base)`, or its element rules override Tailwind utilities.
- The first line of `src/index.css` is the Hallmark stamp. The linter fails without it.
- The linter reads `text-[#888]` and dashes in copy as failures.
- Tailwind scans only `src/` and `index.html` (`source('.')` in `index.css`), so class names quoted in docs or vendored code add no CSS. A class used elsewhere needs its own `@source`.
- `base.css` clips horizontal overflow, so a page-width check passes even when text runs out of a panel. Compare the element's `scrollWidth` with its `clientWidth`.
- Text that can hold a file path needs `wrap-break-word`.
- Screenshots in a plain browser show the health check failing, because Tauri is absent.
- Copy in `DropZone.tsx` and `AboutDialog.tsx` is OS-neutral (`"your computer"`, both `.dll` and `.dylib` LGPL-3.0 notices).

## Related decisions

- [[005-hallmark-design-system]]
