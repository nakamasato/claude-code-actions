import { build } from 'esbuild';
import { readdirSync } from 'fs';
import { join } from 'path';

const stepsDir = join(import.meta.dirname, 'src', 'steps');
const stepEntryPoints = readdirSync(stepsDir)
  .filter(f => f.endsWith('.ts'))
  .map(f => join(stepsDir, f));

const cliEntryPoint = join(import.meta.dirname, 'src', 'index.ts');

const banner = { js: "import { createRequire } from 'module'; const require = createRequire(import.meta.url);" };

// Build steps (flat output to dist/)
await build({
  entryPoints: stepEntryPoints,
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'esm',
  outdir: join(import.meta.dirname, 'dist'),
  outbase: join(import.meta.dirname, 'src', 'steps'),
  banner,
  external: [],
});

// Build CLI entry point
await build({
  entryPoints: [cliEntryPoint],
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'esm',
  outdir: join(import.meta.dirname, 'dist'),
  outbase: join(import.meta.dirname, 'src'),
  banner,
  external: [],
});

console.log(`Built ${stepEntryPoints.length + 1} entry points to dist/`);
