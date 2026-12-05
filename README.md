# Rubik's Cube solver (make.fun)

`main.ts` answers every instance of a set (`/input/<id>/cube.txt`, a 54-letter facelet string)
with `/output/<id>/solution.txt`, a move string in the half-turn metric.

It runs Kociemba's two-phase algorithm — phase 1 to the `<U, D, R2, F2, L2, B2>` subgroup, then
phase 2 inside the moves left — and instead of stopping at its first answer it keeps searching
for shorter ones until a fixed node budget (`NODES_PER_INSTANCE`) is spent. The budget counts
search nodes, never the clock, so two executions write byte-identical output.

Run: `MAKEFUN_INPUT_DIR=in MAKEFUN_OUTPUT_DIR=out node main.ts` (Node 22.18+).

`two-phase/` is cubejs 1.3.2's two-phase implementation (MIT, see `two-phase/NOTICE`), as the
competition kit ships it; the driver in `main.ts` is this entry's own.