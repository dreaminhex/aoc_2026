const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const {
  parseProgram,
  runProgram,
  countPreimages,
  solvePart1,
  solvePart2,
  solve,
} = require("../day11/day11");

const example = [
  "acc = acc + 48 if acc < 460",
  "acc = 1538 - acc",
  "acc = 2109 - acc if acc > 1055",
  "acc = acc + 513",
  "acc = acc + -8 if acc > 1554",
  "acc = 3937 - acc",
  "acc = 4773 - acc if acc > 2385",
  "acc = acc + 1 if acc > 2380",
  "acc = 4765 - acc if acc < 2382",
  "acc = acc + -1 if acc < 2384",
  "acc = 4769 - acc if acc < 2385",
  "acc = acc + -359",
].join("\n");

test("parses and validates warehouse instructions", () => {
  assert.deepEqual(parseProgram("acc = acc + -3\nacc = 93 - acc if acc > 8"), [
    { operation: "add", value: -3n, condition: null },
    {
      operation: "subtract",
      value: 93n,
      condition: { operator: ">", value: 8n },
    },
  ]);
  assert.throws(() => parseProgram(""), /must contain at least one/i);
  assert.throws(() => parseProgram("acc = acc - 3"), /invalid instruction/i);
  assert.throws(() => parseProgram("acc = acc + x"), /invalid instruction/i);
});

test("executes arithmetic and strict conditional instructions", () => {
  const program = parseProgram([
    "acc = acc + 10 if acc < 10",
    "acc = acc + 5 if acc > 10",
    "acc = 100 - acc",
    "acc = acc + -3",
  ].join("\n"));
  assert.equal(runProgram(program, 9n), 73n);
  assert.equal(runProgram(program.slice(0, 2), 10n), 10n);
});

test("solves the example location", () => {
  assert.equal(solvePart1(example), 3545n);
});

test("counts all example location IDs that produce item 2026", () => {
  assert.equal(countPreimages(parseProgram(example)), 40n);
  assert.equal(solvePart2(example), 40n);
  assert.equal(solve(example), 40n);
});

test("inverts conditional additions and reflections", () => {
  assert.equal(
    countPreimages(parseProgram("acc = acc + 10 if acc < 5"), 10n),
    2n,
  );
  assert.equal(
    countPreimages(parseProgram("acc = 10 - acc if acc > 0"), 5n),
    1n,
  );
  assert.equal(
    countPreimages(parseProgram("acc = 10 - acc if acc > 0"), 10n),
    0n,
  );
});

test("supports accumulator values beyond Number's safe range", () => {
  const program = parseProgram([
    "acc = acc + 900719925474099312345",
    "acc = 900719925474099312345 - acc",
  ].join("\n"));
  assert.equal(runProgram(program, 0n), 0n);
});

test("returns both real-input answers", () => {
  const input = fs.readFileSync(
    path.join(__dirname, "..", "data", "day11.txt"),
    "utf8",
  );
  assert.equal(solvePart1(input), 243519739n);
  assert.equal(solvePart2(input), 213082078246984n);
  assert.equal(solve(input), solvePart2(input));
});
