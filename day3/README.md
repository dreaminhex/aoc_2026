# Day 3: Foggy Forest

## Part One

For grid-aligned squares, I can restrict a candidate side to a horizontal or vertical pair of trees. I validate the rows with [`parseMap`](./day3.js), then use tree coordinates from [`countSquares`](./day3.js); the current routine generalizes the search to rotated squares rather than exposing a separate Part One-only filter.

I store tree positions in a [`Set`](https://en.wikipedia.org/wiki/Set_(abstract_data_type)), so checking whether a proposed corner contains a tree is an expected [constant-time](https://en.wikipedia.org/wiki/Time_complexity) lookup.

## Part Two

In [`countSquares`](./day3.js), I treat the difference between two tree coordinates as a [vector](https://en.wikipedia.org/wiki/Euclidean_vector). Rotating that vector by 90 degrees in either direction proposes the other two corners:

```js
[-columnVector, rowVector]
[columnVector, -rowVector]
```

When all four corners contain trees, I sort their coordinates and use the resulting string as a canonical [set](https://en.wikipedia.org/wiki/Set_(abstract_data_type)) key. That prevents duplicate counts when another corner pair finds the same square. The pair scan takes [`O(T^2)`](https://en.wikipedia.org/wiki/Big_O_notation) for `T` trees, with [constant-time](https://en.wikipedia.org/wiki/Time_complexity) corner lookups.

## Benchmarks

I measured the [median](https://en.wikipedia.org/wiki/Median) of nine timed `solve` runs after one warm-up, with input already loaded. On Node.js v22.21.0, [data/day3.txt](../data/day3.txt) took **233.415 ms** per run; this measures parsing and computation, not disk access. Tests: [day3.test.js](../tests/day3.test.js).
