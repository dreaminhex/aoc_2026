# Day 12: Workshop Schematic

## Part One

The workshop is described by room types. Each type has a recursive grid of child room names and a mundane grid of walls and floor. Room "T" is the workshop entrance and is the only room deployed recursively at the top level.

[`parseInput`](./day12.js) validates each room definition, its four centered doorways, and all recursive room references. The full expanded map is far too large to construct: the eight recursive expansions produce a map with a side length of **9,765,625** in the example, and much larger for the real input.

Instead, [`mundaneDistances`](./day12.js) uses breadth-first search to find the shortest distances between the four doors of each mundane room. At each recursive level, [`minimumSteps`](./day12.js) treats each room as a small graph with four doorway nodes and weighted edges containing the child room's shortest paths. It connects adjacent child doors with a one-step edge, then runs Dijkstra's algorithm between the parent room's four exterior doors. Repeating this composition preserves exact shortest paths without building the enormous tile grid.

The distance values use `BigInt` so long paths remain exact. The example takes **40** steps with no additional recursive expansions and **19,472,200** steps after eight expansions. The real-input answer after eight expansions is **1014643972861384**.

Tests: [day12.test.js](../tests/day12.test.js). Run them with `node --test tests/day12.test.js`.
