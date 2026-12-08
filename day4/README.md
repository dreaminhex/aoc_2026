# Day 4: Perilous Pier

## Part One

In [`minimumInstructions`](./day4.js), I try candidate instruction lengths from shortest to longest. For a candidate [period](https://en.wikipedia.org/wiki/Periodicity), I group barcode positions by their index [modulo](https://en.wikipedia.org/wiki/Modular_arithmetic) that period; known colors in the same [residue class](https://en.wikipedia.org/wiki/Modular_arithmetic) must agree, while `?` leaves its position unconstrained.

The first compatible period is the minimum printer cost. [`solvePart1`](./day4.js) runs this check on each barcode and adds the costs. In the worst case, testing every period against the full barcode takes [`O(n^2)`](https://en.wikipedia.org/wiki/Big_O_notation) time for a barcode of length `n`.

## Part Two

For Part Two, I treat the multiline input as one barcode. [`parseBarcode`](./day4.js) removes the inserted line breaks, and [`solve`](./day4.js) applies the same minimum-period check to the joined string.

The repeating instruction length does not have to divide the barcode length: the printer truncates the final repetition. I therefore check only positions present in the input rather than requiring a complete final period.

## Benchmarks

I measured the [median](https://en.wikipedia.org/wiki/Median) of nine timed `solve` runs after one warm-up, with input already loaded. On Node.js v22.21.0, [data/day4.txt](../data/day4.txt) took **12.174 ms** per run; this measures parsing and computation, not disk access. Tests: [day4.test.js](../tests/day4.test.js).
