# Plan: Hallmark Design System by Default

## Summary

Lock one Hallmark design (theme "Dose", app-screen rules) into the repo, so every agent builds UI from the same tokens and rules. Add a design check to the gate, CI, and the Claude Code edit hook. Restyle the current health-check screen as proof.

## User Story

As the owner of this app, I want agents to design with Hallmark by default, so that the UI looks deliberate and does not drift into generic generated styling.

## Problem → Solution

Nothing tells an agent how the app should look; the screen is a default dark slate card, and no check notices → `design.md` and `src/tokens.css` define the look, agent files point to them, and `npm run verify` fails on common generated-UI defaults.

## Metadata

- **Complexity**: Medium (small hand-written change, plus one vendored file of about 4,400 lines)
- **Source PRD**: N/A
- **PRD Phase**: N/A
- **Estimated Files**: 23 (9 new, 14 changed)
- **Base commit**: `ba5b57f` on `main`. The diffs below apply to that commit.

## Owner Decisions (locked)

| Question | Answer |
| --- | --- |
| Theme | Dose |
| Fonts | Bundle the theme's two fonts (offline) |
| Scope | Design setup and check, plus restyle of the current screen |

Running `/prp-implement` on this plan is the approval that `AGENTS.md` → "Ask a Human First" requires for: the two font dependencies, `scripts/verify.mjs`, `package.json` scripts, `.prettierignore`, `scripts/vendor/`, and the two files under `.claude/`. Commit and push are **not** covered.

---

## UX Design

### Before

```
┌──────────────── dark slate page ────────────────┐
│          ┌──────── bordered card ──────┐        │
│          │         HEIC to JPG         │        │
│          │  Offline … — Setup Shell    │        │
│          │  [ Check Backend Connection]│ sky    │
│          └─────────────────────────────┘        │
└─────────────────────────────────────────────────┘
```

### After

```
┌──────────────── warm white page ────────────────┐
│ HEIC to JPG                       Works offline │ top bar
├─────────────────────────────────────────────────┤
│   ┌─ soft green panel, no border ───────────┐   │
│   │ Conversion is not ready yet             │   │
│   │ This version is the app shell. …        │   │
│   │ (Check Backend Connection)  green pill  │   │
│   └─────────────────────────────────────────┘   │
└─────────────────────────────────────────────────┘
```

### Interaction Changes

| Touchpoint | Before | After | Notes |
| --- | --- | --- | --- |
| Theme | Dark | Light | Dose is a light theme; no dark mode in this plan |
| Focus | Browser default | 2px accent outline | From `base.css` |
| Press | None | Moves 1px | Reduced motion respected |
| Button, status, alert | Same names and roles | Same names and roles | Existing three tests pass unchanged |

---

## Mandatory Reading

| Priority | File | Lines | Why |
| --- | --- | --- | --- |
| P0 | `AGENTS.md` | all | Gate, protected files, architecture rules |
| P0 | `scripts/verify.mjs` | 1-40 | Where the design lane goes |
| P0 | `src/App.tsx` | all | Screen being restyled; logic must not change |
| P0 | `.claude/hooks/format-edited-file.mjs` | all | Hook gaining the design check |
| P1 | `src/App.test.tsx` | all | Behaviour that must survive the restyle |
| P1 | `~/.agents/skills/hallmark/SKILL.md` | app-screen parts | Source of the rules in `design.md` |
| P2 | `.ai-context/decisions/` | all | ADR style and past choices |

## External Documentation

| Topic | Source | Key takeaway |
| --- | --- | --- |
| Tailwind CSS v4 theme and layers | Context7 `/tailwindlabs/tailwindcss.com` | `@theme static` emits every token; import element styles with `layer(base)` or they override utilities |
| Fontsource with Vite | Context7 `/fontsource/fontsource` | Import `@fontsource-variable/<name>/wght.css`; the family name ends in "Variable" |
| Hallmark 2.0.0 (MIT) | `github.com/nutlope/hallmark`, installed at `~/.agents/skills/hallmark` | `scripts/sloplint.mjs` uses Node built-ins only; a root `design.md` overrides the skill's own choices |

```
KEY_INSIGHT: The linter fails a stylesheet that has no Hallmark stamp on line 1.
APPLIES_TO: src/index.css
GOTCHA: Keep the comment block above @import.

KEY_INSIGHT: Exit code 1 on FAIL or REFLEX; WARN passes.
APPLIES_TO: gate lane, CI script, hook
GOTCHA: A `Hallmark · waive` comment silences a finding, so the checker rejects new ones.

KEY_INSIGHT: Hallmark's own install-hook.mjs writes an absolute home path into project settings.
APPLIES_TO: hook design
GOTCHA: Do not run it. Extend the repo's existing hook.
```

---

## Patterns to Mirror

### NAMING_CONVENTION
// SOURCE: scripts/verify.mjs:15-19
```js
export const MAX_CHANGED_LINES = 200;
const BUDGET_EXEMPT = [/(^|\/)(package-lock\.json|Cargo\.lock)$/, /\.md$/];
...
const BUILD = ['vite build', 'vite build'];
```

### ERROR_HANDLING
// SOURCE: src/App.tsx:9-22 (unchanged by this plan)
```tsx
async function handleCheckHealth() {
  setLoading(true);
  setError(null);

  try {
    const result = await checkBackendHealth();
    setHealth(result);
  } catch (err) {
    setHealth(null);
    setError(err instanceof Error ? err.message : String(err));
  } finally {
    setLoading(false);
  }
}
```

### LOGGING_PATTERN
// SOURCE: .claude/hooks/format-edited-file.mjs (the app itself has no logging)
```js
  if (status === 0) return stdout;
  console.error(`Formatting ${file} failed: ${error?.message ?? stderr}`);
  process.exitCode = 2;
```

### SERVICE_PATTERN
// SOURCE: src/lib/tauri.ts:10-17 (the only IPC caller; not touched)
```ts
export async function checkBackendHealth(): Promise<HealthStatus> {
  try {
    return await invoke<HealthStatus>('health_check');
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(`Backend health check failed: ${message}`, { cause: err });
  }
}
```

### REPOSITORY_PATTERN
N/A: no data access.

### TEST_STRUCTURE
// SOURCE: src/App.test.tsx:7-13
```tsx
describe('App', () => {
  it('renders the app title and health check button', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'HEIC to JPG' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Check Backend Connection' })).toBeEnabled();
  });
```

---

## Files to Change

| File | Action | Why |
| --- | --- | --- |
| `design.md` | CREATE | The locked design system |
| `src/tokens.css`, `src/base.css` | CREATE | Dose tokens and base element styles |
| `src/design-system.test.ts` | CREATE | What the linter does not catch: default palette, font names, CI parity |
| `scripts/vendor/hallmark/{sloplint.mjs,LICENSE,README.md}` | CREATE | Same check on every machine and in CI |
| `.ai-context/decisions/005-hallmark-design-system.md` | CREATE | ADR |
| `.ai-context/features/ui-design.md` | CREATE | Gotchas for later sessions |
| `src/App.tsx`, `index.html` | UPDATE | Restyle |
| `src/index.css`, `src/main.tsx` | UPDATE | Stamp, token and font imports |
| `package.json`, `package-lock.json` | UPDATE | Fonts; `design` script inside `check`, which CI runs |
| `scripts/verify.mjs` | UPDATE | `design` lane |
| `.prettierignore` | UPDATE | Keep vendored code byte-identical |
| `.claude/hooks/format-edited-file.mjs` | UPDATE | Findings reach Claude right after each UI edit |
| `AGENTS.md`, `CLAUDE.md`, `.claude/agents/loop-checker.md` | UPDATE | "Hallmark by default" rule |
| `README.md`, `THIRD_PARTY_LICENSES.md` | UPDATE | Docs and licences |

## NOT Building

- Drop zone, file queue, or any conversion UI (no fake features)
- Dark mode
- Hallmark's global edit hook
- Vendoring the whole Hallmark skill (about 7 MB)
- Render-tier linting (needs `puppeteer-core`)
- A fix for the old success banner staying visible while a new check runs (known bug, separate task)
- Friendlier error copy
- CI workflow changes (CI already runs `npm run check`)

---

## Step-by-Step Tasks

**How to apply the blocks:** save a `diff` block to a file and run `git apply <file>`, or make the same edit by hand. Each new file is given in full. The content is already Prettier-formatted.

### Task 1: Branch and baseline

- **ACTION**: Create `feat/hallmark-design-system` from `main`; record a green baseline.
- **IMPLEMENT**:
  ```bash
  git status --porcelain      # only this plan file may show
  git checkout -b feat/hallmark-design-system
  npm ci && npm run verify
  ```
- **MIRROR**: `LOOP.md` pre-flight.
- **IMPORTS**: none.
- **GOTCHA**: Do not push; a push to `main` builds the Windows installer.
- **VALIDATE**: Gate exits 0.

### Task 2: Design check first (RED)

- **ACTION**: Vendor the linter, add its lane and script, and write the failing test.
- **IMPLEMENT**:
  ```bash
  mkdir -p scripts/vendor/hallmark
  cp ~/.agents/skills/hallmark/scripts/sloplint.mjs ~/.agents/skills/hallmark/LICENSE scripts/vendor/hallmark/
  shasum -a 256 scripts/vendor/hallmark/sloplint.mjs
  # expected: 047c5377779a1fc6dd7fa186dfe345a3223362966dd99ee460410907a3fe5d83
  ```

  `scripts/vendor/hallmark/README.md`:

<!-- create: scripts/vendor/hallmark/README.md -->
```md
# Vendored: Hallmark linter

`sloplint.mjs` from [nutlope/hallmark](https://github.com/nutlope/hallmark) 2.0.0, MIT (see `LICENSE`). It is a build-time check and is not shipped in the app.

Do not edit it. To update, copy the new `sloplint.mjs` and `LICENSE` from the Hallmark release, record the hash below, and run `npm run verify`.

SHA-256: `047c5377779a1fc6dd7fa186dfe345a3223362966dd99ee460410907a3fe5d83`
```

  `src/design-system.test.ts`:

<!-- create: src/design-system.test.ts -->
```ts
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(path, 'utf8');

// Tailwind's built-in colours bypass the tokens in src/tokens.css.
const DEFAULT_PALETTE =
  /\b(?:bg|text|border|ring|outline|fill|stroke|from|via|to|decoration|divide|shadow|caret|accent|placeholder)-(?:(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}|white|black)\b/g;

describe('design system', () => {
  it('uses only token colours, never the default Tailwind palette', () => {
    const files = readdirSync('src', { recursive: true, encoding: 'utf8' })
      .filter((file) => /\.tsx?$/.test(file) && !file.includes('.test.'))
      .concat('../index.html');

    const offenders = files.flatMap((file) =>
      (read(`src/${file}`).match(DEFAULT_PALETTE) ?? []).map((name) => `${file}: ${name}`),
    );

    expect(offenders).toEqual([]);
  });

  it('runs the same design check in `npm run check` (CI) as in `npm run verify`', () => {
    const { scripts } = JSON.parse(read('package.json')) as { scripts: Record<string, string> };
    const gate = read('scripts/verify.mjs').match(/DESIGN_LINT = \[([^\]]+)\]/)?.[1] ?? '';
    const args = [...gate.matchAll(/'([^']+)'/g)].map(([, arg]) => arg);

    expect(scripts.design).toBe(`node ${args.join(' ')}`);
    expect(scripts.check).toContain('npm run design');
  });

  it('names each bundled font exactly, so none falls back to a system face', () => {
    const faces = (read('src/tokens.css').match(/--font-[a-z]+: [^;]+;/g) ?? []).join(' ');
    const fonts = [...read('src/main.tsx').matchAll(/'(@fontsource-variable\/[^/]+)\/wght\.css'/g)];

    expect(fonts).toHaveLength(2);
    for (const [, name] of fonts) {
      const css = read(`node_modules/${name}/wght.css`);
      const family = css.match(/font-family: '([^']+)'/)?.[1];

      expect(faces).toMatch(new RegExp(`["']${family}["']`));
    }
  });
});
```

  `package.json`:

<!-- apply -->
```diff
--- a/package.json
+++ b/package.json
@@ -14,8 +14,9 @@
     "lint": "eslint .",
     "format": "prettier --write .",
     "format:check": "prettier --check .",
-    "check": "npm run typecheck && npm run lint && npm run format:check && npm test",
-    "verify": "node scripts/verify.mjs"
+    "check": "npm run typecheck && npm run lint && npm run format:check && npm run design && npm test",
+    "verify": "node scripts/verify.mjs",
+    "design": "node scripts/vendor/hallmark/sloplint.mjs src index.html --scope app --genre modern-minimal"
   },
   "dependencies": {
     "@tauri-apps/api": "^2.13.0",
```

  `scripts/verify.mjs`:

<!-- apply -->
```diff
diff --git a/scripts/verify.mjs b/scripts/verify.mjs
index 225c0ce..8006277 100644
--- a/scripts/verify.mjs
+++ b/scripts/verify.mjs
@@ -18,12 +18,24 @@ const BUDGET_EXEMPT = [/(^|\/)(package-lock\.json|Cargo\.lock)$/, /\.md$/];
 // Tools are called directly, so editing a package.json script cannot switch a check off.
 const BUILD = ['vite build', 'vite build'];
 
+// The Hallmark linter, vendored so CI and every machine run the same design check.
+export const DESIGN_LINT = [
+  'scripts/vendor/hallmark/sloplint.mjs',
+  'src',
+  'index.html',
+  '--scope',
+  'app',
+  '--genre',
+  'modern-minimal',
+];
+
 // Lanes run concurrently. clippy and test share the target dir lock, so they stay in one lane.
 const LANES = {
   frontend: [
     ['typecheck', 'tsc --noEmit'],
     ['lint', 'eslint . --max-warnings 0'],
     ['format', 'prettier --check .'],
+    ['design', `node ${DESIGN_LINT.join(' ')}`],
     // --allowOnly=false fails on `.only`, as CI does.
     ['vitest', 'vitest run --allowOnly=false --exclude=".claude/**"'],
   ],
```

  `.prettierignore`:

<!-- apply -->
```diff
diff --git a/.prettierignore b/.prettierignore
index 04ce9bf..8eec700 100644
--- a/.prettierignore
+++ b/.prettierignore
@@ -4,3 +4,4 @@ node_modules/
 package-lock.json
 src-tauri/
 .claude/
+scripts/vendor/
```

- **MIRROR**: NAMING_CONVENTION; the existing lane tuples in `LANES.frontend`.
- **IMPORTS**: as shown.
- **GOTCHA**: If the hash differs, the installed skill changed. Stop and ask; do not edit the vendored file.
- **VALIDATE** (all must fail this way):
  ```bash
  npm run design                       # 3 FAIL: gates 19, 20, 26a
  npm test -- src/design-system.test.ts   # 2 failed (palette, fonts), 1 passed (CI parity)
  ```

### Task 3: Add the fonts

- **ACTION**: Install both font packages.
- **IMPLEMENT**:
  ```bash
  npm install @fontsource-variable/instrument-sans@^6.0.0 @fontsource-variable/schibsted-grotesk@^6.0.1
  ```
- **MIRROR**: Existing caret ranges in `dependencies`.
- **IMPORTS**: none yet.
- **GOTCHA**: Both are OFL-1.1. No web font links; the app is offline.
- **VALIDATE**: Both appear under `dependencies`; `node_modules/@fontsource-variable/instrument-sans/wght.css` exists.

### Task 4: Tokens, base styles, imports

- **ACTION**: Create the two stylesheets and wire them in.
- **IMPLEMENT**:

  `src/tokens.css`:

<!-- create: src/tokens.css -->
```css
@theme static {
  --text-xs: 0.75rem;
  --text-sm: 0.875rem;
  --text-md: 1rem;
  --text-lg: 1.2rem;
  --text-xl: 1.44rem;
  --text-2xl: 1.728rem;
  --text-3xl: 2.074rem;
  --text-display-s: 1.44rem;
  --text-display: 1.728rem;
  --text-section: 1.2rem;
  --text-title: 1rem;
  --text-lead: 1rem;
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in: cubic-bezier(0.7, 0, 0.84, 0);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --color-error: oklch(52% 0.19 27);
  --color-success: oklch(50% 0.12 150);
  --color-paper: oklch(97.6% 0.011 88);
  --color-paper-2: oklch(96.5% 0.02 160);
  --color-paper-3: oklch(93% 0.036 160);
  --color-ink: oklch(21% 0.025 170);
  --color-ink-2: oklch(31% 0.02 170);
  --color-muted: oklch(49% 0.024 165);
  --color-rule: oklch(86.5% 0.022 140);
  --color-accent: oklch(50% 0.13 160);
  --color-accent-deep: oklch(42% 0.11 162);
  --color-accent-soft: oklch(88% 0.08 160);
  --color-accent-ink: oklch(99% 0.006 160);
  --color-focus: oklch(45% 0.14 160);
  --font-display: 'Schibsted Grotesk Variable', ui-sans-serif, sans-serif;
  --font-body: 'Instrument Sans Variable', ui-sans-serif, sans-serif;
  --font-outlier: ui-monospace, monospace;
  --radius-card: 14px;
  --radius-input: 10px;
  --radius-pill: 999px;
  --shadow-card: 0 1px 2px oklch(30% 0.03 165 / 0.08), 0 24px 48px -24px oklch(40% 0.08 165 / 0.35);
  --shadow-lift:
    0 1px 1px oklch(30% 0.03 165 / 0.1), 8px 18px 28px -14px oklch(36% 0.06 165 / 0.32),
    18px 40px 60px -30px oklch(40% 0.08 165 / 0.3);
  --tracking-display: -0.03em;
}
:root {
  color-scheme: light;
  --space-3xs: 2px;
  --space-2xs: 4px;
  --space-xs: 8px;
  --space-sm: 12px;
  --space-md: 16px;
  --space-lg: 24px;
  --space-xl: 40px;
  --space-2xl: 64px;
  --space-3xl: 96px;
  --space-4xl: 144px;
  --dur-micro: 120ms;
  --dur-short: 220ms;
  --dur-long: 420ms;
  --container: 1440px;
  --gutter: 64px;
  --gap-columns: 32px;
  --section-gap-s: 120px;
  --section-gap: 144px;
  --section-gap-l: 176px;
  --z-base: 1;
  --z-raised: 10;
  --z-dropdown: 100;
  --z-sticky: 200;
  --z-sticky-nav: 300;
  --z-modal: 400;
  --z-toast: 500;
  --z-tooltip: 600;
  --rule-hair: 1px;
  --display-weight: 700;
}
@media (max-width: 60rem) {
  :root {
    --gutter: 24px;
    --section-gap-s: 80px;
    --section-gap: 96px;
    --section-gap-l: 120px;
  }
}
@media (max-width: 40rem) {
  :root {
    --gutter: 16px;
    --section-gap-s: 56px;
    --section-gap: 72px;
    --section-gap-l: 96px;
    --gap-columns: 16px;
  }
}
```

  `src/base.css`:

<!-- create: src/base.css -->
```css
*,
*::before,
*::after {
  box-sizing: border-box;
}
html,
body {
  overflow-x: clip;
}
html {
  scrollbar-color: var(--color-muted) var(--color-paper);
  scroll-padding-top: var(--space-3xl);
}
body {
  margin: 0;
  background: var(--color-paper);
  color: var(--color-ink);
  font-family: var(--font-body);
  font-size: var(--text-md);
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
  caret-color: var(--color-accent);
}
::selection {
  background: color-mix(in oklab, var(--color-accent) 22%, transparent);
  color: var(--color-ink);
}
:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}
a {
  color: inherit;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.16em;
}
h1,
h2,
h3 {
  margin: 0;
  font-family: var(--font-display);
  font-weight: var(--display-weight, 700);
  font-synthesis: none;
  letter-spacing: var(--tracking-display);
  line-height: 1.05;
  overflow-wrap: break-word;
  min-width: 0;
  text-wrap: balance;
}
h1 {
  max-width: 20ch;
  font-size: var(--text-display);
}
h2 {
  max-width: 30ch;
  font-size: var(--text-section);
}
h3 {
  max-width: 40ch;
  font-size: var(--text-title);
  line-height: 1.2;
}
.lead {
  font-size: var(--text-lead);
  line-height: 1.45;
  max-width: 52ch;
}
p {
  margin: 0;
  text-wrap: pretty;
}
p:not([class]) {
  max-width: 65ch;
}
img,
video {
  max-width: 100%;
  height: auto;
  display: block;
}
svg {
  display: block;
}
[hidden] {
  display: none !important;
}
button,
input,
select,
textarea {
  font: inherit;
}
.container {
  width: 100%;
  max-width: var(--container);
  margin-inline: auto;
  padding-inline: var(--gutter);
  box-sizing: border-box;
}
.num,
.figure,
td.num {
  font-variant-numeric: tabular-nums;
}
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
[data-slot] {
  position: relative;
  overflow: hidden;
  background: linear-gradient(
    160deg,
    var(--color-paper-2, var(--color-paper)),
    var(--color-paper-3, var(--color-paper))
  );
}
[data-slot] > img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: 1;
}
[data-slot]:has(> img) > :not(img):not([data-keep]) {
  display: none !important;
}
@media (prefers-reduced-motion: reduce) {
  *:not(.keep-motion),
  *:not(.keep-motion)::before,
  *:not(.keep-motion)::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
/* photographs: natural sat=-15 con=-6 */
[data-slot] > img {
  filter: saturate(0.85) contrast(0.94);
}
```

  `src/index.css`:

<!-- apply -->
```diff
diff --git a/src/index.css b/src/index.css
index d4b5078..cb48580 100644
--- a/src/index.css
+++ b/src/index.css
@@ -1 +1,7 @@
+/* Hallmark · shape: app screen · genre: modern-minimal · theme: Dose (by request)
+ * nav: top bar · signature: the connection check · states: idle, loading, connected, error · dose: white
+ * axes: light/grotesk-sans/chromatic-green · posture: committed · contrast: pass · v2.0.0 */
+/* Hallmark · pre-emit critique: P4 H4 E4 S3 R4 V3 · weakest: S, the shell has no queue yet, so copy says so plainly */
 @import 'tailwindcss';
+@import './tokens.css';
+@import './base.css' layer(base);
```

  `src/main.tsx`:

<!-- apply -->
```diff
diff --git a/src/main.tsx b/src/main.tsx
index f7c32b7..a5c903c 100644
--- a/src/main.tsx
+++ b/src/main.tsx
@@ -1,5 +1,7 @@
 import { StrictMode } from 'react';
 import { createRoot } from 'react-dom/client';
+import '@fontsource-variable/instrument-sans/wght.css';
+import '@fontsource-variable/schibsted-grotesk/wght.css';
 import { App } from './App';
 import './index.css';
 
```

- **MIRROR**: Hallmark's Dose scaffold (`theme.mjs scaffold dose --scope app`); the files above are that output with bundled font names and unused variables removed.
- **IMPORTS**: the two `wght.css` imports, before `./App`.
- **GOTCHA**: `base.css` must use `layer(base)`. Family names end in "Variable".
- **VALIDATE**: `npm test -- src/design-system.test.ts` → only the palette test fails.

### Task 5: Restyle the screen (GREEN)

- **ACTION**: Replace the JSX in `App.tsx` and remove the palette classes from `index.html`.
- **IMPLEMENT**:

  `src/App.tsx`:

<!-- apply -->
```diff
diff --git a/src/App.tsx b/src/App.tsx
index 2f96fd1..17336e1 100644
--- a/src/App.tsx
+++ b/src/App.tsx
@@ -22,43 +22,46 @@ export function App() {
   }
 
   return (
-    <main className="flex min-h-screen flex-col items-center justify-center px-6 py-12">
-      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-xl">
-        <div className="mb-6 text-center">
-          <h1 className="text-3xl font-semibold tracking-tight text-white">HEIC to JPG</h1>
-          <p className="mt-2 text-sm text-slate-400">
-            Offline Windows HEIC to JPG Converter — Setup Shell
-          </p>
+    <div className="flex min-h-screen flex-col">
+      <header className="border-b border-rule">
+        <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between px-6">
+          <h1 className="text-lg">HEIC to JPG</h1>
+          <p className="text-sm text-muted">Works offline</p>
         </div>
+      </header>
 
-        <button
-          type="button"
-          onClick={handleCheckHealth}
-          disabled={loading}
-          className="w-full cursor-pointer rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-medium text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
-        >
-          {loading ? 'Checking...' : 'Check Backend Connection'}
-        </button>
+      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
+        <section aria-labelledby="engine-title" className="rounded-card bg-paper-2 p-10">
+          <h2 id="engine-title" className="text-2xl">
+            Conversion is not ready yet
+          </h2>
+          <p className="mt-3 max-w-prose text-ink-2">
+            This version is the app shell. Check that the window can reach the converter engine.
+          </p>
 
-        {health && (
-          <div
-            role="status"
-            className="mt-5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
+          <button
+            type="button"
+            onClick={handleCheckHealth}
+            disabled={loading}
+            className="mt-6 inline-flex h-11 cursor-pointer items-center rounded-pill bg-accent px-6 font-medium text-accent-ink transition-[background-color,translate] duration-(--dur-micro) ease-out hover:bg-accent-deep active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
           >
-            Connected — <span className="font-medium">{health.appName}</span> v{health.version} (
-            {health.targetOs})
-          </div>
-        )}
+            {loading ? 'Checking...' : 'Check Backend Connection'}
+          </button>
 
-        {error && (
-          <div
-            role="alert"
-            className="mt-5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
-          >
-            {error}
-          </div>
-        )}
-      </div>
-    </main>
+          {health && (
+            <p role="status" className="mt-4 text-accent-deep">
+              Connected to <span className="font-medium">{health.appName}</span> v{health.version} (
+              {health.targetOs})
+            </p>
+          )}
+
+          {error && (
+            <p role="alert" className="mt-4 text-error">
+              {error}
+            </p>
+          )}
+        </section>
+      </main>
+    </div>
   );
 }
```

  `index.html`:

<!-- apply -->
```diff
diff --git a/index.html b/index.html
index 36c9e64..30beb6c 100644
--- a/index.html
+++ b/index.html
@@ -3,9 +3,10 @@
   <head>
     <meta charset="UTF-8" />
     <meta name="viewport" content="width=device-width, initial-scale=1.0" />
+    <meta name="description" content="Offline HEIC to JPG converter for Windows." />
     <title>HEIC to JPG</title>
   </head>
-  <body class="bg-slate-950 text-slate-100 antialiased">
+  <body>
     <div id="root"></div>
     <script type="module" src="/src/main.tsx"></script>
   </body>
```

- **MIRROR**: ERROR_HANDLING (logic and state untouched); TEST_STRUCTURE (names and roles kept).
- **IMPORTS**: unchanged.
- **GOTCHA**: Keep `role="status"`, `role="alert"`, the heading name, and the button label.
- **VALIDATE**: `npm run design` → `0 FAIL, 0 REFLEX, 0 WARN`; `npm test` → 14 passed.

### Task 6: Lock the design

- **ACTION**: Create `design.md` in the repo root.
- **IMPLEMENT**:

<!-- create: design.md -->
```md
# Design: HEIC to JPG

The locked system. Every UI change and every Hallmark run reads this first. Change it on purpose; the file is the rule.

## System

- Genre: modern-minimal
- Shape: app screen (a tool someone works in, not a landing page)
- Theme: Dose, chosen by the owner
- Axes: light / grotesk-sans / chromatic-green · posture: committed

## Tokens

`src/tokens.css` is the source of truth. Use the Tailwind names it creates.

| Role      | Utilities                                                         |
| --------- | ----------------------------------------------------------------- |
| Surfaces  | `bg-paper`, `bg-paper-2`, `bg-paper-3`, `border-rule`             |
| Text      | `text-ink`, `text-ink-2`, `text-muted`                            |
| Action    | `bg-accent`, `hover:bg-accent-deep`, `text-accent-ink`            |
| State     | `text-error`, `text-success`                                      |
| Faces     | `font-display` (Schibsted Grotesk), `font-body` (Instrument Sans) |
| Radius    | `rounded-card`, `rounded-input`, `rounded-pill`                   |
| Elevation | `shadow-card`, `shadow-lift`                                      |

## Layout

- Top bar with the app name, then one centred column (`max-w-3xl`). A sidebar only past about seven destinations.
- One panel recipe: `rounded-card bg-paper-2`, no border, never a panel inside a panel.
- Must work at the minimum window, 640 × 480, and at the default, 800 × 600.

## Controls

- Primary: `bg-accent` pill, 44px high. One per screen.
- Secondary: text or outline, same radius and height.
- Every control has hover, focus-visible, active, disabled, and loading states.
- Every region that loads data has loading, empty, error, and full states.

## Voice

- Sentence case. Plain words for someone who is not technical. No dashes in copy, no emoji, no invented figures.

## Motion

- State changes only, `--dur-micro` or `--dur-short`, `transform`, `opacity`, or colour. Reduced motion ends everything at once.
```

- **MIRROR**: Token names in `src/tokens.css`.
- **IMPORTS**: none.
- **GOTCHA**: Root location matters; Hallmark looks for it there.
- **VALIDATE**: Every utility named in the table has a token behind it.

### Task 7: Design check in the edit hook

- **ACTION**: Run the linter after Claude edits a UI file.
- **IMPLEMENT**:

<!-- apply -->
```diff
diff --git a/.claude/hooks/format-edited-file.mjs b/.claude/hooks/format-edited-file.mjs
index 9494b35..5bedc1d 100644
--- a/.claude/hooks/format-edited-file.mjs
+++ b/.claude/hooks/format-edited-file.mjs
@@ -1,8 +1,9 @@
-// PostToolUse hook: formats the file Claude just edited so the format lanes stay green.
+// PostToolUse hook: formats the file Claude just edited, then design-checks UI files.
 import { spawnSync } from 'node:child_process';
 import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
 import { homedir } from 'node:os';
-import { join, resolve, sep } from 'node:path';
+import { join, relative, resolve, sep } from 'node:path';
+import { DESIGN_LINT } from '../../scripts/verify.mjs';
 
 // Real paths, so a symlinked or differently cased project path still matches.
 const root = realpathSync.native(resolve(import.meta.dirname, '../..'));
@@ -31,5 +32,17 @@ if (file?.startsWith(root + sep)) {
   } else {
     const prettier = join(root, 'node_modules/prettier/bin/prettier.cjs');
     run(process.execPath, [prettier, '--write', '--ignore-unknown', '--log-level=warn', file]);
+    if (/^(index\.html|src[\\/].+\.(tsx|css))$/.test(relative(root, file))) checkDesign();
   }
 }
+
+// Advice, not a block: the findings reach Claude while the screen is still being written.
+function checkDesign() {
+  const { status, stdout, stderr } = spawnSync(process.execPath, DESIGN_LINT, {
+    cwd: root,
+    encoding: 'utf8',
+  });
+  if (status === 0) return;
+  console.error(`Design check failed. Follow design.md.\n${stdout || stderr}`);
+  process.exitCode = 2;
+}
```

- **MIRROR**: LOGGING_PATTERN.
- **IMPORTS**: `relative` from `node:path`; `DESIGN_LINT` from `../../scripts/verify.mjs` (the gate runs only when invoked directly, so importing it is safe).
- **GOTCHA**: Exit 2 sends the text back to Claude; it does not undo the edit.
- **VALIDATE**:
  ```bash
  hook() { echo "{\"tool_input\":{\"file_path\":\"$PWD/src/App.tsx\"}}" | node .claude/hooks/format-edited-file.mjs; echo "rc $?"; }
  hook                                                   # rc 0
  keep=$(mktemp) && cp src/App.tsx "$keep"
  sed -i '' 's/bg-accent px-6/transition-all bg-[#888888] px-6/' src/App.tsx
  hook                                                   # "Design check failed", rc 2
  cp "$keep" src/App.tsx && hook                    # rc 0
  ```

### Task 8: Agent rules

- **ACTION**: Make "design with Hallmark" the default for every agent.
- **IMPLEMENT**:

<!-- apply -->
```diff
diff --git a/AGENTS.md b/AGENTS.md
index ea6e8a4..f63ea65 100644
--- a/AGENTS.md
+++ b/AGENTS.md
@@ -25,11 +25,19 @@ Offline Windows HEIC → JPG desktop app: Tauri v2, React 19 + TypeScript, Rust.
 
 More detail: `docs/architecture.md`.
 
+## Design
+
+- `design.md` is the locked design system. Read it before any UI change.
+- Colours, fonts, radii, and shadows come from `src/tokens.css`. No literal colours and no default Tailwind palette (`bg-slate-900`).
+- Changing an existing screen: follow `design.md`. A new screen or component: use the Hallmark skill (app-screen scope) if it is installed; it reads `design.md`.
+- Fonts are bundled. Never add a web font link or any remote asset.
+- `npm run verify` runs the design check. Fix findings; do not add a `Hallmark · waive` comment without a human's approval.
+
 ## Ask a Human First
 
 - Adding a dependency. Check `THIRD_PARTY_LICENSES.md`; LGPL libraries must be linked dynamically.
 - Editing `.github/workflows/`, `src-tauri/tauri.conf.json`, or `src-tauri/capabilities/`.
-- Editing what the gate relies on: `scripts/verify.mjs`, `package.json` scripts, lint, format, type, or test config, `.gitignore`, `.gitattributes`, or `.claude/`.
+- Editing what the gate relies on: `scripts/verify.mjs`, `package.json` scripts, lint, format, type, or test config, `.gitignore`, `.gitattributes`, `scripts/vendor/`, or `.claude/`.
 - Weakening, skipping, or deleting a test to get a green gate.
 - Committing or pushing. A push to `main` builds the Windows installer.
 
```

<!-- apply -->
```diff
diff --git a/CLAUDE.md b/CLAUDE.md
index 855de0a..425d0c6 100644
--- a/CLAUDE.md
+++ b/CLAUDE.md
@@ -3,5 +3,6 @@
 ## Claude Code
 
 - `/loop-engineering <goal>` runs the loop.
+- For a new screen or component, run the `hallmark` skill first. For any UI change, follow `design.md`.
 - Use the `loop-checker` subagent for the final check. The session that wrote the code does not approve it.
 - A hook formats each file you edit with Prettier or rustfmt, so do not run formatters by hand.
```

<!-- apply -->
```diff
diff --git a/.claude/agents/loop-checker.md b/.claude/agents/loop-checker.md
index 7f36c8c..c76da71 100644
--- a/.claude/agents/loop-checker.md
+++ b/.claude/agents/loop-checker.md
@@ -17,8 +17,9 @@ Reject the work if any of these is true:
 - The gate exits non-zero.
 - No test would fail if the new behaviour were removed.
 - A test or lint rule was weakened, skipped, or deleted.
-- The diff changes what the gate relies on (`scripts/verify.mjs`, `package.json` scripts, tool config, `.gitignore`, `.gitattributes`, `.claude/`) and the goal did not ask for it.
+- The diff changes what the gate relies on (`scripts/verify.mjs`, `package.json` scripts, tool config, `.gitignore`, `.gitattributes`, `scripts/vendor/`, `.claude/`) and the goal did not ask for it.
 - An architecture rule in `AGENTS.md` is broken.
+- A UI change departs from `design.md`, or adds a `Hallmark · waive`, `answered`, or `dismissed` comment the goal did not ask for.
 - The diff contains changes the goal does not need.
 
 Reply with `APPROVED` or `REJECTED` on the first line, then the gate exit code, then each problem as `file:line`, what is wrong, and the evidence. Report only problems you confirmed in the code.
```

- **MIRROR**: Existing short imperative bullets.
- **IMPORTS**: none.
- **GOTCHA**: The Hallmark skill is installed per machine, so rules say "if it is installed". `design.md` and the linter work without it.
- **VALIDATE**: `npm run verify -- frontend --no-budget` → format passes.

### Task 9: Records and docs

- **ACTION**: Add the ADR, feature note, licence rows, and README note.
- **IMPLEMENT**:

  `.ai-context/decisions/005-hallmark-design-system.md`:

<!-- create: .ai-context/decisions/005-hallmark-design-system.md -->
```md
# ADR 005: Hallmark design system, checked by the gate

- Date: 2026-12-28
- Status: Accepted

## Context

UI written by coding agents drifts toward generic defaults. The owner wants a consistent, designed look by default.

## Decision

Lock the Hallmark theme "Dose" in `design.md` and `src/tokens.css`, bundle its two faces with Fontsource, and run the vendored Hallmark linter in `npm run verify` and `npm run check`.

## Alternatives rejected

- Relying on the globally installed skill — CI and other machines would not have it, so the check would be skipped.
- Vendoring the whole skill — 7 MB of themes for one locked theme.
- Google Fonts links — the app works offline.
- The Windows system font — no dependency, but the owner chose the theme's faces.
- `install-hook.mjs` from Hallmark — writes an absolute home folder path into the shared settings.

## Affected files / modules

- `design.md`, `src/tokens.css`, `src/base.css`, `scripts/vendor/hallmark/`, `scripts/verify.mjs`, `.claude/hooks/format-edited-file.mjs`
```

  `.ai-context/features/ui-design.md`:

<!-- create: .ai-context/features/ui-design.md -->
```md
# Feature: UI design system

<!-- Last updated: 2026-12-28 -->

## Where it lives

- Rules: `design.md`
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
- Screenshots in a plain browser show the health check failing, because Tauri is absent.

## Related decisions

- [[005-hallmark-design-system]]
```

<!-- apply -->
```diff
diff --git a/THIRD_PARTY_LICENSES.md b/THIRD_PARTY_LICENSES.md
index 227d349..d9bb4c8 100644
--- a/THIRD_PARTY_LICENSES.md
+++ b/THIRD_PARTY_LICENSES.md
@@ -10,6 +10,8 @@ All dependencies currently included in the setup shell use permissive open-sourc
 | React / React DOM                                                       | MIT                                   | UI library                                        |
 | Vite / Vitest                                                           | MIT                                   | Build tool & unit test runner                     |
 | Tailwind CSS v4                                                         | MIT                                   | Styling                                           |
+| Schibsted Grotesk, Instrument Sans (Fontsource)                         | OFL-1.1                               | Bundled UI fonts                                  |
+| Hallmark linter (`scripts/vendor/hallmark/`)                            | MIT                                   | Build-time design check, not shipped              |
 | `serde` / `serde_json`                                                  | MIT / Apache-2.0                      | IPC serialization                                 |
 | WebView2 Bootstrapper (Windows NSIS)                                    | Microsoft Proprietary Redistributable | Embedded installer bootstrapper for Windows 10/11 |
 
```

<!-- apply -->
```diff
diff --git a/README.md b/README.md
index 4964b5b..d70001d 100644
--- a/README.md
+++ b/README.md
@@ -64,6 +64,8 @@ Give the loop a goal that a test can prove. Keep design choices and visual polis
 | `.agents/skills/loop-engineering` | The `/loop-engineering` skill                        |
 | `.claude/`                        | Claude Code permissions, format hook, and checker    |
 
+UI work follows `design.md` (Hallmark theme "Dose"). `npm run verify` and `npm run check` fail on common generated-UI defaults; `npm run design` runs that check alone.
+
 The gate fails on a diff over 200 lines. Commit verified work, then start the next loop. For large changes you made by hand, use `npm run verify -- --no-budget`.
 
 ## Building the Windows Installer (NSIS `.exe`)
```

- **MIRROR**: Earlier ADRs and feature notes.
- **IMPORTS**: none.
- **GOTCHA**: Change the date if you implement on another day.
- **VALIDATE**: `npm run format:check` passes.

### Task 10: Look at it, then check it

- **ACTION**: Review the screen by eye, run the full gate, and get an independent check.
- **IMPLEMENT**: Run `npm run tauri dev`. At 800×600 and at 640×480 confirm: top bar and panel fit with no sideways scroll; Tab shows a green outline on the button; clicking shows the connected line. Then run the validation commands and ask `loop-checker` to review, telling it the change is over the line budget on purpose.
- **MIRROR**: `AGENTS.md` loop protocol.
- **IMPORTS**: none.
- **GOTCHA**: `npm run verify` without the flag fails on `diff-budget` until this is committed. Do not add `scripts/vendor/` to the exemptions.
- **VALIDATE**: See below. Leave the work uncommitted and ask the owner to commit.

---

## Testing Strategy

### Unit Tests

| Test | Input | Expected | Edge case? |
| --- | --- | --- | --- |
| No default palette | `src/**/*.tsx`, `index.html` | No matches | Catches what the linter only warns about |
| Font names match packages | `tokens.css`, `main.tsx`, package CSS | Each bundled family named exactly | Silent system-font fallback |
| CI parity | `package.json`, `verify.mjs` | Same command; `check` includes it | Gate and CI drifting apart |
| Existing `App` tests (3) | Render and mocked IPC | Pass unchanged | Restyle keeps behaviour |

### Edge Cases Checklist

- [ ] 640×480 window: no sideways scroll
- [ ] Long error text wraps inside the panel
- [ ] No network requests for fonts
- [ ] Reduced motion: no movement
- [ ] Keyboard only: focus is visible
- [ ] Empty input, sizes, concurrency, permissions: N/A (no new input)

---

## Validation Commands

### Static Analysis
```bash
npm run design
npm run verify -- --no-budget
```
EXPECT: `0 FAIL, 0 REFLEX`; every lane passes. The run is labelled `[PARTIAL]` because of the flag.

### Unit Tests
```bash
npm test
```
EXPECT: 14 passed

### Full Test Suite (what CI runs on the frontend)
```bash
npm run check
```
EXPECT: exit 0

### Database Validation
N/A

### Browser Validation
`npm run tauri dev`. In a plain browser (`npm run dev`) the health check fails because Tauri is absent; that is expected.

### Manual Validation
- [ ] Owner looks at the screen and accepts the look

---

## Acceptance Criteria

- [ ] All tasks done
- [ ] `npm run verify -- --no-budget` and `npm run check` exit 0
- [ ] The hook reports a planted violation and stays quiet on clean code
- [ ] `design.md` exists and `AGENTS.md`, `CLAUDE.md`, and `loop-checker` point to it
- [ ] Fonts load from the bundle
- [ ] After commit, `npm run verify` (no flag) exits 0

## Completion Checklist

- [ ] App logic unchanged
- [ ] No literal colours or default palette in `src/`
- [ ] No waiver comments
- [ ] Licences recorded
- [ ] Nothing committed or pushed without the owner

## Risks

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| A static linter cannot judge whether a screen looks good | High | Medium | Eye check in Task 10; `design.md` rules |
| Linter false positive blocks a good change | Medium | Low | Human approves a waiver comment |
| Vendored linter falls behind upstream | Medium | Low | Version and hash recorded; update on purpose |
| Looks different in WebView2 on Windows | Medium | Medium | Check the built installer on Windows; only macOS was tried |
| Permission check blocks an edit under `.claude/` | Low | Medium | Stop and ask the owner; do not work around it |

## Notes

- **Verified before writing:** these blocks were replayed in order on a fresh clone of `ba5b57f`. See the RED results in Task 2 and the GREEN results above.
- Fonts add 5 `.woff2` files, about 116 KB, to the build.
- `base.css` carries a few unused helpers from the scaffold. It is kept as generated.
