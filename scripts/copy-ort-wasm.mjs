// Copy onnxruntime-web's WASM assets into public/ort so the gate loader can load them
// via ort.env.wasm.wasmPaths = '/ort/'. Runs on postinstall. Mirrors
// apresolver/gate/demo/scripts/copy-ort-wasm.mjs.
//
// We copy BOTH the .wasm binaries and their sibling `ort-wasm-*.mjs` glue modules
// (e.g. ort-wasm-simd-threaded.jsep.mjs). Modern onnxruntime-web dynamically imports
// that .mjs next to the .wasm at runtime; omitting it yields a 404 and
// "no available backend found". The top-level `ort.*.mjs` library bundles are the
// package entry (resolved via the npm import) and are intentionally NOT copied.
import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = dirname(here); // partlogiq-fe/
const dist = join(root, 'node_modules', 'onnxruntime-web', 'dist');
const outDir = join(root, 'public', 'ort');

if (!existsSync(dist)) {
  console.warn('[copy-ort-wasm] onnxruntime-web not installed yet; skipping.');
  process.exit(0);
}

mkdirSync(outDir, { recursive: true });
let n = 0;
for (const f of readdirSync(dist)) {
  const isWasm = f.endsWith('.wasm');
  const isGlue = f.startsWith('ort-wasm-') && f.endsWith('.mjs');
  if (isWasm || isGlue) {
    copyFileSync(join(dist, f), join(outDir, f));
    n++;
  }
}
console.log(`[copy-ort-wasm] copied ${n} wasm/glue file(s) -> public/ort`);
