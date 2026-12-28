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

  it('looks for class names only in the app, so docs and vendored code add no CSS', () => {
    const css = read('src/index.css');

    expect(css).toContain("@import 'tailwindcss' source('.');");
    expect(css).toContain("@source '../index.html';");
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
