# Day 8: Word Pass

## Part One

I follow the extension rule: at step `N`, I append the reverse of the `N` letters beginning at position `N`. [`parseInput`](./day8.js) reads the seed and the [1-based password range](https://en.wikipedia.org/wiki/Zero-based_numbering), and [`solvePart1`](./day8.js) extracts the characters using the original start.

After `N` steps, the string length is `seed length + N(N + 1) / 2`, a [triangular-number sequence](https://en.wikipedia.org/wiki/Triangular_number). [`stepContainingIndex`](./day8.js) uses this formula to find the step containing a requested character.

## Part Two

The security update adds `100000000000000` to the password start. I avoid constructing that enormous string: [`characterAt`](./day8.js) maps a requested position backward through the reversed appended slices until it reaches the seed.

If a character has offset `k` within the slice appended at step `N`, I map it to source index `2N - 2 - k`. [`generatePassword`](./day8.js) repeats this [random-access](https://en.wikipedia.org/wiki/Random_access) lookup only for the requested characters, and [`solvePart2`](./day8.js) applies the offset.

## Benchmarks

I measured the [median](https://en.wikipedia.org/wiki/Median) of nine timed `solve` runs after one warm-up, with input already loaded. On Node.js v22.21.0, [data/day8.txt](../data/day8.txt) took **0.018 ms** per run; this measures parsing and computation, not disk access. Tests: [day8.test.js](../tests/day8.test.js).
