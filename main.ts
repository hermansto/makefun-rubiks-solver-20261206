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

  // Improve on the first solution the whole budget allows, from two directions: the cube and
  // its group inverse reach different search trajectories, so the shorter of the two wins.
  // A second, cheap pass with the first-solution driver only if both found nothing.
  let { moves } = solve(cube, { maxLength: 22, nodes: NODES_PER_INSTANCE });
  const back = solve(cube.inverted(), { maxLength: 22, nodes: NODES_PER_INSTANCE });
  if (back.moves) {
    const bm = back.moves.map((m) => (((m / 3) | 0) * 3) + (m % 3 === 1 ? 1 : 2 - (m % 3))).reverse();
    if (!moves || bm.length < moves.length) moves = bm;
  }
  if (!moves) ({ moves } = solve(cube, { maxLength: 22, nodes: NODES_PER_INSTANCE * 4, first: true }));

  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}