// PostToolUse hook: formats the file Claude just edited, then design-checks UI files.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, relative, resolve, sep } from 'node:path';
import { DESIGN_LINT } from '../../scripts/verify.mjs';

// Real paths, so a symlinked or differently cased project path still matches.
const root = realpathSync.native(resolve(import.meta.dirname, '../..'));
const edited = JSON.parse(readFileSync(0, 'utf8')).tool_input?.file_path;
const file = edited && existsSync(edited) ? realpathSync.native(edited) : undefined;

function run(command, args, input) {
  const { status, stdout, stderr, error } = spawnSync(command, args, {
    cwd: root,
    input,
    encoding: 'utf8',
  });
  if (status === 0) return stdout;
  console.error(`Formatting ${file} failed: ${error?.message ?? stderr}`);
  process.exitCode = 2;
  return undefined;
}

if (file?.startsWith(root + sep)) {
  if (file.endsWith('.rs')) {
    // Through stdin, rustfmt leaves child modules alone and accepts a `mod` not yet written.
    const rustfmt = join(homedir(), '.cargo', 'bin', 'rustfmt');
    const source = readFileSync(file, 'utf8');
    const formatted = run(rustfmt, ['--edition', '2021'], source);
    if (formatted && formatted !== source) writeFileSync(file, formatted);
  } else {
    const prettier = join(root, 'node_modules/prettier/bin/prettier.cjs');
    run(process.execPath, [prettier, '--write', '--ignore-unknown', '--log-level=warn', file]);
    if (/^(index\.html|src[\\/].+\.(tsx|css))$/.test(relative(root, file))) checkDesign();
  }
}

// Advice, not a block: the findings reach Claude while the screen is still being written.
function checkDesign() {
  const { status, stdout, stderr } = spawnSync(process.execPath, DESIGN_LINT, {
    cwd: root,
    encoding: 'utf8',
  });
  if (status === 0) return;
  console.error(`Design check failed. Follow design.md.\n${stdout || stderr}`);
  process.exitCode = 2;
}
