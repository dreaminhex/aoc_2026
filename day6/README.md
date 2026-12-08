# Day 6: Obscured Airfield

## Part One

I parse the manual into an [undirected adjacency list](https://en.wikipedia.org/wiki/Adjacency_list) with [`parseConnections`](./day6.js). [`distancesFrom`](./day6.js) uses [breadth-first search](https://en.wikipedia.org/wiki/Breadth-first_search) to find [shortest paths](https://en.wikipedia.org/wiki/Shortest_path_problem) in this unweighted graph.

For each light, [`findCenter`](./day6.js) computes its [eccentricity](https://en.wikipedia.org/wiki/Graph_eccentricity), the greatest distance from it to any other light. I choose the vertex with [minimum eccentricity](https://en.wikipedia.org/wiki/Graph_eccentricity); for this odd square grid, that is the middle light.

## Part Two

In [`embedGrid`](./day6.js), I use two adjacent corners and their graph distances to assign local coordinates. If `L` is the distance between the corners and `dA` and `dB` are the distances from a light to each, I use:

```text
x = (L + dA - dB) / 2
y = (dA + dB - L) / 2
```

Then [`findCoordinates`](./day6.js) checks the eight square symmetries: swapping the axes and independently flipping their signs. These are the rotations and reflections of the square, described by the [dihedral group](https://en.wikipedia.org/wiki/Dihedral_group). I match the resulting layout to the three anchors and [`solve`](./day6.js) returns light 2026's coordinates.

## Benchmarks

I measured the [median](https://en.wikipedia.org/wiki/Median) of nine timed `solve` runs after one warm-up, with input already loaded. On Node.js v22.21.0, [data/day6.txt](../data/day6.txt) took **3.439 ms** per run; this measures parsing and computation, not disk access. Tests: [day6.test.js](../tests/day6.test.js).
