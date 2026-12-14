# Day 11: Warehouse Logistics

## Part One

[`parseProgram`](./day11.js) validates and parses each line into one of two operations:

- `acc = acc + X` adds `X` to the accumulator.
- `acc = X - acc` replaces the accumulator with `X` minus its current value.

An optional `if acc < Y` or `if acc > Y` condition is checked against the accumulator before the operation runs. The comparisons are strict; an instruction is skipped when its condition is false.

[`runProgram`](./day11.js) executes the instructions in order, starting at item ID **2026**. It uses JavaScript `BigInt` throughout because the program's constants and intermediate values can exceed the exact integer range of `Number`. [`solvePart1`](./day11.js) returns the final location as a `BigInt`; the command-line runner prints its exact decimal representation.

The location ID for [data/day11.txt](../data/day11.txt) is **243519739**.

## Part Two

Part Two asks for every initial location ID that the program maps to item **2026**. Scanning a guessed range would miss valid IDs because locations can be any integer, including negative values.

[`countPreimages`](./day11.js) works backward from the final value as a union of inclusive integer intervals. Each unconditional instruction is inverted directly: addition is reversed by subtraction, while `X - acc` is its own reflection. A conditional instruction splits the possible inputs into the range where the operation runs and the complementary range where the accumulator is unchanged. The resulting intervals are normalized after each reverse step, merging overlapping or adjacent ranges without enumerating their individual integers.

[`solvePart2`](./day11.js) counts the resulting integers using `BigInt`. The Part Two answer for [data/day11.txt](../data/day11.txt) is **213082078246984**. The default `solve` function now runs Part Two.

Tests: [day11.test.js](../tests/day11.test.js). Run them with `node --test tests/day11.test.js`.
