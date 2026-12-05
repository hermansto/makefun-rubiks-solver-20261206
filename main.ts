// make.fun rubiks-cube-solver entry: two-phase search that keeps looking after its first
// solution, spending a fixed node budget per instance (node counts, never the clock, so two
// runs write the same bytes). Derived from cubejs 1.3.2 (MIT) as shipped in the kit's
// baselines/two-phase; see two-phase/NOTICE.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './two-phase/cube.mjs';
import { initTables, solve } from './two-phase/twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const NODES_PER_INSTANCE = 30_000_000;

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);

  // Improve on the first solution the whole budget allows; a second, cheap pass with the
  // first-solution driver only if the short one found nothing (never on the practice set).
  let { moves } = solve(cube, { maxLength: 22, nodes: NODES_PER_INSTANCE });
  if (!moves) ({ moves } = solve(cube, { maxLength: 22, nodes: NODES_PER_INSTANCE * 4, first: true }));

  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}