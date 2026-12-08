# Day 5: Rhythmic Factory

## Part One

I parse each label into a button operation with [`parseButtons`](./day5.js), then apply it with [`pressButton`](./day5.js). I represent displayed values as [`BigInt`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt), an arbitrary-precision integer type, so arithmetic and the final sum stay exact.

[`reachableNumbers`](./day5.js) expands a [breadth-first search](https://en.wikipedia.org/wiki/Breadth-first_search) frontier for three presses. A [`Set`](https://en.wikipedia.org/wiki/Set_(abstract_data_type)) of reached values deduplicates results from different button sequences, and [`solvePart1`](./day5.js) sums each distinct value, including the starting zero.

## Part Two

With the four-digit limit, I traverse a finite [state graph](https://en.wikipedia.org/wiki/Graph_theory) using a [queue](https://en.wikipedia.org/wiki/Queue_(abstract_data_type)) until it is exhausted. [`reachableNumbersWithDigitLimit`](./day5.js) applies each button to every newly reached value; if a result exceeds four digits, I treat that press as a no-op. The display has only 10,000 possible values, from 0 through 9999.

I do not need to keep complete paths or shortest distances: I only need to know whether a value has been reached. The `Set` ensures each state is processed once, which makes the search terminate even when buttons can leave the display unchanged.

## Benchmarks

I measured the [median](https://en.wikipedia.org/wiki/Median) of nine timed `solve` runs after one warm-up, with input already loaded. On Node.js v22.21.0, [data/day5.txt](../data/day5.txt) took **13.015 ms** per run; this measures parsing and computation, not disk access. Tests: [day5.test.js](../tests/day5.test.js).
