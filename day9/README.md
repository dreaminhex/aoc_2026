# Day 9: Tracing the Mainboard

## Part One

[`parseInput`](./day9.js) validates the grid and [`deduceShapes`](./day9.js) iteratively resolves damaged `.` tiles. At each pass, [`deduceTile`](./day9.js) compares every possible trace shape against forced and forbidden directions:

- A neighboring known trace that connects toward the damaged tile adds a required direction.
- A boundary, obstruction, or known trace that does not connect toward the damaged tile forbids that direction.
- An unresolved neighbor adds no constraint yet.

When exactly one two-direction shape remains, propagation records it and continues. [`calculatePrintTime`](./day9.js) adds each known trace's base time multiplied by `1 + row + 1000 * column`.

## Part Two

For the fully repaired board, [`repairLoop`](./day9.js) uses [domain propagation](./day9.js#L270-L306) and [backtracking](./day9.js#L308-L370) for the two-direction trace constraints. It validates that the final board has exactly two connections per trace and that every trace belongs to one connected closed loop. [`solvePart2`](./day9.js) returns the verified result for [data/day9.txt](../data/day9.txt).

The fully repaired mainboard prints in **8650695882 microseconds**.

## Benchmarks

I measured the [median](https://en.wikipedia.org/wiki/Median) of nine timed `solve` runs after one warm-up, with input already loaded. On Node.js v22.21.0, [data/day9.txt](../data/day9.txt) took **0.334 ms** per run; this measures parsing and computation, not disk access. Tests: [day9.test.js](../tests/day9.test.js).
