# Day 2: Fulminating Farmland

## Part One

I treat the six waypoint colors as positions on a [cycle](https://en.wikipedia.org/wiki/Cycle_graph). For the original instruction order, I can find the forward distance with [modular arithmetic](https://en.wikipedia.org/wiki/Modular_arithmetic); a zero remainder means I traveled a full lap. [day2.js](./day2.js) currently implements the rearranged Part Two strategy rather than a separate Part One function.

```js
const distance = (target - position + 6) % 6 || 6;
```

## Part Two

In [`solve`](./day2.js), I store the remaining instructions in an [array](https://en.wikipedia.org/wiki/Array_data_structure) and use a [greedy algorithm](https://en.wikipedia.org/wiki/Greedy_algorithm) to choose the available color with the largest forward distance. I use the six-character `COLORS` ordering and wrap positions with [modular arithmetic](https://en.wikipedia.org/wiki/Modular_arithmetic).

I check only six possible colors per instruction, so the runtime is [`O(n)`](https://en.wikipedia.org/wiki/Big_O_notation) for a program of length `n`. Each step takes the best available move now, then removes that instruction from the remaining count.

## Benchmarks

I measured the [median](https://en.wikipedia.org/wiki/Median) of nine timed `solve` runs after one warm-up, with input already loaded. On Node.js v22.21.0, [data/day2.txt](../data/day2.txt) took **0.117 ms** per run; this measures parsing and computation, not disk access. Tests: [day2.test.js](../tests/day2.test.js).
