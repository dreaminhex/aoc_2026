# Day 1: Dusty Shed

## Part One

I parse the IDs with [`parseIds`](./day1.js), then build a [frequency table](https://en.wikipedia.org/wiki/Frequency_distribution) in a [`Map`](https://en.wikipedia.org/wiki/Hash_table) with [`getThreeMostCommon`](./day1.js). I [sort](https://en.wikipedia.org/wiki/Sorting_algorithm) by descending count and use ascending ID as a [deterministic tie-breaker](https://en.wikipedia.org/wiki/Total_order), then multiply the three selected IDs in [`solve`](./day1.js).

The sort visits only distinct IDs, so my total work is about [`O(n + u log u)`](https://en.wikipedia.org/wiki/Big_O_notation): I count `n` input items and sort `u` unique IDs. I use this comparator in the ranking code:

```js
countB - countA || idA - idB
```

## Part Two

For the alternate ranking, I use [`getThreeLeastCommon`](./day1.js). It reuses the same frequency table but sorts by ascending count; `solve(input, true)` multiplies the three least common IDs. For equal counts, I still prefer the smaller ID.

The code changes only the count ordering, not the counting method. Its comparator is:

```js
countA - countB || idA - idB
```

## Benchmarks

I measured the [median](https://en.wikipedia.org/wiki/Median) of nine timed `solve` runs after one warm-up, with input already loaded. On Node.js v22.21.0, [data/day1.txt](../data/day1.txt) took **0.604 ms** per run. This measures parsing and computation, not disk access. Tests: [day1.test.js](../tests/day1.test.js).
