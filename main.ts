// make.fun rubiks-cube-solver entry: two-phase search that keeps looking after its first
// solution, spending a fixed node budget per instance (node counts, never the clock, so two
// runs write the same bytes). Derived from cubejs 1.3.2 (MIT) as shipped in the kit's
// baselines/two-phase; see two-phase/NOTICE.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName, rotation } from './two-phase/cube.mjs';
import { initTables, solve } from './two-phase/twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const NODES_PER_INSTANCE = 8_000_000; // ponytail: measured on the practice set — 8M scores 706394 in 17.5 s, 10M scores 712089 in 26.5 s (46% of the 60 s wall). Spend 2.5 s of score for a 3.4x wall margin, since a timeout earns nothing; raise only if a draw answers far faster than this one.

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);

  // A best-of search over eight trajectories: the cube, its group inverse (work/inv_check.mjs)
  // and six whole-cube rotations (work/rot_check.mjs, conjugations mapped back via map^-1) each
  // walk a different search path, so the shortest solution wins. Node budgets, not clocks, keep
  // it deterministic; the first-solution driver is the fallback when nothing found anything.
  const invPow = (m: number) => (((m / 3) | 0) * 3) + (m % 3 === 1 ? 1 : 2 - (m % 3));
  const shortest = (ms: number[] | null | undefined) => {
    if (ms && ms.length > 0 && (moves === null || ms.length < moves.length)) moves = ms;
  };
  let moves: number[] | null = null;
  shortest((solve(cube, { maxLength: 22, nodes: NODES_PER_INSTANCE }) as { moves: number[] | null }).moves);
  const inv = (solve(cube.inverted(), { maxLength: 22, nodes: NODES_PER_INSTANCE }) as { moves: number[] | null }).moves;
  if (inv) shortest(inv.map(invPow).reverse());
  for (const [axis, turns] of [['y', 1], ['y', 2], ['y', 3], ['x', 1], ['x', 2], ['x', 3]] as [string, number][]) {
    const { map, conjugate } = rotation(axis, turns);
    const g = Cube.fromFacelets(conjugate(cube.toFacelets()));
    const ms = (solve(g, { maxLength: 22, nodes: NODES_PER_INSTANCE }) as { moves: number[] | null }).moves;
    if (ms) shortest(ms.map((m: number) => map.indexOf((m / 3) | 0) * 3 + (m % 3)));
  }
  if (moves === null) moves = (solve(cube, { maxLength: 22, nodes: NODES_PER_INSTANCE * 4, first: true }) as { moves: number[] | null }).moves ?? [];

  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}