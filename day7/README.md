# Day 7: Lava Flows

## Part One

I parse every fixed point, [vector offset](https://en.wikipedia.org/wiki/Euclidean_vector), and [midpoint](https://en.wikipedia.org/wiki/Midpoint) clue with [`parseInstructions`](./day7.js). [`resolveLocation`](./day7.js) propagates known coordinates in both directions: for example, if I know a midpoint and one endpoint, I can calculate the other endpoint.

For Part One, [`solvePart1`](./day7.js) asks for `SHOVEL`. If local propagation stalls, [`solveLinearConstraints`](./day7.js) converts the clues into a [system of linear equations](https://en.wikipedia.org/wiki/System_of_linear_equations) and applies [Gaussian elimination](https://en.wikipedia.org/wiki/Gaussian_elimination). I return the location only if the equations uniquely determine it.

## Part Two

For Part Two, [`solvePart2`](./day7.js) asks for `X`. I represent an offset and a midpoint with [linear constraints](https://en.wikipedia.org/wiki/Linear_equation) on each coordinate axis:

```text
location - reference = offset
2 * midpoint = first + second
```

The equation system can be [rank-deficient](https://en.wikipedia.org/wiki/Rank_(linear_algebra)) overall when unrelated locations are unconstrained. I check whether [free variables](https://en.wikipedia.org/wiki/Free_variable) affect the target; they may remain unknown as long as `X` still has a unique coordinate.

## Benchmarks

I measured the [median](https://en.wikipedia.org/wiki/Median) of nine timed `solve` runs after one warm-up, with input already loaded. On Node.js v22.21.0, [data/day7.txt](../data/day7.txt) took **10.550 ms** per run; this measures parsing and computation, not disk access. Tests: [day7.test.js](../tests/day7.test.js).
