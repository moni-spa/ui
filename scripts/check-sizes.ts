/**
 * Fails when a part goes over its budget, before anyone downloads it.
 *
 *   bun run build && bun run size
 */
import { resolve } from 'node:path';
import { measureSizes, type SizeRow } from './sizes.ts';

const sizes = await measureSizes(resolve(import.meta.dir, '..'));
const cell = (value: number) => value.toFixed(2).padStart(7);

function print(title: string, rows: readonly SizeRow[]) {
  console.log(`\n${title.padEnd(57)}     raw    gzip  brotli / budget (KB)`);
  for (const { en, raw, gzip, brotli, budget } of rows) {
    console.log(`  ${brotli > budget ? 'OVER' : 'ok  '} ${en.padEnd(50)} ${cell(raw)} ${cell(gzip)} ${cell(brotli)} / ${budget}`);
  }
}

print('CSS', sizes.css);
print('JavaScript, each one alone', sizes.js);
print('Without a bundler, at the start', sizes.start);

const over = [...sizes.css, ...sizes.js, ...sizes.start].filter(({ brotli, budget }) => brotli > budget);
if (over.length) {
  console.error(`\n${over.length} over budget. Make it lighter, or raise its budget in scripts/sizes.ts and say why.`);
  process.exit(1);
}
console.log('\nEverything is within its budget.');
