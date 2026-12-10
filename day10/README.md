# Day 10: Sheltering Robots

## Part One

[`parseInput`](./day10.js) splits the puzzle input into blank-line-separated regions and validates that every row is rectangular and every tile is one of `#`, `.`, `@`, or `S`.

[`minimumInstructions`](./day10.js) performs an exact search over every configuration of robot positions:

- A configuration contains sorted robot positions, so robots do not need to be distinguished.
- One move relocates one robot to an adjacent path or shelter.
- Crystals and occupied positions are excluded.
- The goal is reached only when every robot occupies a distinct shelter.
- Iterative deepening A* (IDA*) searches by increasing minimum instruction count.

The heuristic computes a minimum-cost matching between the current robots and shelters using shortest distances over the static grid. Because moving robots can add conflicts but static distances never overestimate the remaining work, this heuristic is admissible.

For each region, [`solvePart1`](./day10.js) computes the minimum and multiplies the region results.

The product for [data/day10.txt](../data/day10.txt) is **56958648320**.

## Part Two

[`minimumBroadcastInstructions`](./day10.js) solves broadcast mode as a shortest-path search. Each of four directions broadcasts to every robot simultaneously:

- Crystals and boundaries leave a robot in place.
- Any two robots finishing on the same tile invalidate that broadcast.
- The first configuration where every robot occupies a shelter is the shortest broadcast sequence.
- For the default solver, an A* heap uses static minimum matching and maximum-nearest-shelter bounds.

The Part 2 product for [data/day10.txt](../data/day10.txt) is **1061886400**.

## Benchmarks

I measured the median of nine timed `solve` runs after one warm-up, with [data/day10.txt](../data/day10.txt) loaded before timing. On Node.js v22.21.0, the default Part 2 solve took **4390.338 ms** per run. Tests: [day10.test.js](../tests/day10.test.js).

Across 25 repeated solves in a separate process, average CPU time was **3853.120 ms**. Peak resident set size was **186.7 MiB**.
