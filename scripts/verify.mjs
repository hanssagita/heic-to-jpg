#!/usr/bin/env node
// Objective gate for /loop-engineering. Exit 0 = every lane passed and the diff is within budget.
// Usage: npm run verify [-- frontend|backend] [--no-budget]
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, lstatSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { delimiter, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(import.meta.dirname, '..');
const CARGO_BIN = join(homedir(), '.cargo', 'bin');
const MANIFEST = '--manifest-path src-tauri/Cargo.toml';

// 4 iterations x 50 lines, measured against HEAD.
export const MAX_CHANGED_LINES = 200;
const BUDGET_EXEMPT = [/(^|\/)(package-lock\.json|Cargo\.lock)$/, /\.md$/];

// Tools are called directly, so editing a package.json script cannot switch a check off.
const BUILD = ['vite build', 'vite build'];

// The Hallmark linter, vendored so CI and every machine run the same design check.
export const DESIGN_LINT = [
  'scripts/vendor/hallmark/sloplint.mjs',
  'src',
  'index.html',
  '--scope',
  'app',
  '--genre',
  'modern-minimal',
];

// Lanes run concurrently. clippy and test share the target dir lock, so they stay in one lane.
export const LANES = {
  frontend: [
    ['typecheck', 'tsc --noEmit'],
    ['lint', 'eslint . --max-warnings 0'],
    ['format', 'prettier --check .'],
    ['design', `node ${DESIGN_LINT.join(' ')}`],
    // --allowOnly=false fails on `.only`, as CI does.
    ['vitest', 'vitest run --allowOnly=false --exclude=".claude/**"'],
  ],
  backend: [
    ['rustfmt', `cargo fmt ${MANIFEST} --check`],
    [
      'clippy+test',
      `cargo clippy ${MANIFEST} --all-targets -- -D warnings && cargo test ${MANIFEST}`,
    ],
  ],
};
const KNOWN_ARGS = [...Object.keys(LANES), '--no-budget'];

export function isExempt(file) {
  return BUDGET_EXEMPT.some((pattern) => pattern.test(file));
}

/** Sums added + removed lines from `git diff --numstat`, skipping exempt and binary files. */
export function countChangedLines(numstat) {
  return numstat
    .split('\0')
    .map((row) => row.split('\t'))
    .filter(([added, , file]) => file && added !== '-' && !isExempt(file))
    .reduce((total, [added, removed]) => total + Number(added) + Number(removed), 0);
}

/** Lines in a new file. Binary files count as 0, as in `git diff --numstat`. */
export function countNewFileLines(content) {
  if (content.length === 0 || content.includes(0)) return 0;
  const lines = content.toString('utf8').split('\n').length;
  return content.at(-1) === 0x0a ? lines - 1 : lines;
}

function git(...args) {
  const result = spawnSync('git', args, { cwd: ROOT, encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${result.stderr}`);
  return result.stdout;
}

function checkBudget() {
  const tracked = countChangedLines(git('diff', 'HEAD', '--numstat', '--no-renames', '-z'));
  const untracked = git('ls-files', '--others', '--exclude-standard', '-z')
    .split('\0')
    // Symlinks and nested checkouts are listed too, and cannot be read as files.
    .filter((file) => file && !isExempt(file) && lstatSync(join(ROOT, file)).isFile())
    .reduce((sum, file) => sum + countNewFileLines(readFileSync(join(ROOT, file))), 0);
  const total = tracked + untracked;
  return {
    name: `diff-budget (${total}/${MAX_CHANGED_LINES} changed lines)`,
    ok: total <= MAX_CHANGED_LINES,
    output: 'Too large for one loop: split the goal, or ask the human to commit verified work.',
  };
}

function runLane([name, command]) {
  // rustup's cargo must win over a Homebrew cargo, which ignores rust-toolchain.toml.
  const PATH = [CARGO_BIN, join(ROOT, 'node_modules', '.bin'), process.env.PATH].join(delimiter);
  const started = Date.now();
  return new Promise((done) => {
    const child = spawn(command, { cwd: ROOT, shell: true, env: { ...process.env, PATH } });
    const chunks = [];
    child.stdout.on('data', (chunk) => chunks.push(chunk));
    child.stderr.on('data', (chunk) => chunks.push(chunk));
    child.on('close', (code) => {
      const seconds = ((Date.now() - started) / 1000).toFixed(1);
      const output = Buffer.concat(chunks).toString('utf8');
      done({ name: `${name} (${seconds}s)`, ok: code === 0, output });
    });
  });
}

function report(results) {
  for (const { name, ok, output } of results) {
    console.log(`${ok ? '[PASS]' : '[FAIL]'} ${name}`);
    if (!ok) console.log(output.trim());
  }
  return results.every(({ ok }) => ok) ? 0 : 1;
}

async function main(args) {
  const unknown = args.filter((arg) => !KNOWN_ARGS.includes(arg));
  if (unknown.length > 0) {
    console.error(`Unknown argument: ${unknown.join(' ')}. Use: ${KNOWN_ARGS.join(', ')}`);
    return 2;
  }
  const scopes = Object.keys(LANES).filter((scope) => args.includes(scope));
  const selected = scopes.length > 0 ? scopes : Object.keys(LANES);

  // The build runs first: tauri::generate_context! reads dist/ while the Rust lanes compile.
  const first = [];
  if (selected.includes('frontend') || !existsSync(join(ROOT, 'dist'))) {
    first.push(await runLane(BUILD));
  }

  const lanes = await Promise.all(selected.flatMap((scope) => LANES[scope]).map(runLane));
  const budget = args.includes('--no-budget') ? [] : [checkBudget()];
  const status = report([...first, ...lanes, ...budget]);
  if (args.length > 0)
    console.log(`[PARTIAL] ran with ${args.join(' ')}: not a completion result.`);
  return status;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await main(process.argv.slice(2));
}
