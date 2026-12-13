// Run after build:web with node scripts/measure-web-js.mjs [export-directory] [max-gzip-bytes]
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const [directory = 'dist', budget] = process.argv.slice(2);
if (budget !== undefined && (!Number.isSafeInteger(Number(budget)) || Number(budget) <= 0)) {
  throw new Error('Expected a positive integer gzip budget in bytes.');
}

const root = join(directory, '_expo/static/js/web');
const files = (await readdir(root, { recursive: true })).filter(file => file.endsWith('.js')).sort();
if (!files.length) throw new Error(`No web bundles found in ${root}`);

let raw = 0;
let gzip = 0;
for (const file of files) {
  const data = await readFile(join(root, file));
  const compressed = gzipSync(data, { level: 6 }).length;
  console.log(`${file}  ${data.length} bytes  ${compressed} gzip bytes`);
  raw += data.length;
  gzip += compressed;
}

// Count all chunks, including lazy routes. Actual CDN transfer sizes may vary.
console.log(`Total exported web JS  ${raw} bytes  ${gzip} gzip bytes`);
if (budget !== undefined && gzip > Number(budget)) {
  console.error(`Exceeded gzip budget of ${budget} bytes by ${gzip - Number(budget)} bytes.`);
  process.exitCode = 1;
}
