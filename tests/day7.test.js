const test = require("node:test");
const assert = require("node:assert/strict");

const {
  parseInstructions,
  resolveLocation,
  solvePart1,
  solvePart2,
  solve,
} = require("../day7/day7");

const example = [
  "A is at 10606,13707",
  "B is +17,-161 from A",
  "C is -91,+60 from D",
  "E is at 10379,13888",
  "G is +0,-0 from H",
  "SHOVEL is between F and C",
  "F is at 9960,13817",
  "D is between E and B",
].join("\n");

test("parses fixed, relative, and midpoint instructions", () => {
  const instructions = parseInstructions(example);

  assert.equal(instructions.get("A")[0].type, "fixed");
  assert.deepEqual(instructions.get("B")[0], {
    type: "offset",
    dx: 17,
    dy: -161,
    reference: "A",
  });
  assert.deepEqual(instructions.get("D")[0], {
    type: "midpoint",
    first: "E",
    second: "B",
  });
});

test("rejects empty and malformed instructions while retaining repeated clues", () => {
  assert.throws(() => parseInstructions(" \n"), /must not be empty/i);
  assert.throws(() => parseInstructions("A is somewhere"), /invalid location/i);

  const instructions = parseInstructions("A is at 1,2\nA is at 1,2");
  assert.equal(instructions.get("A").length, 2);
});

test("resolves dependencies and finds the example shovel coordinates", () => {
  const instructions = parseInstructions(example);

  assert.deepEqual(resolveLocation(instructions, "B"), {
    x: 10623,
    y: 13546,
  });
  assert.deepEqual(solvePart1(example), { x: 10185, y: 13797 });
});

test("resolves halfway coordinates even when they are fractional", () => {
  assert.deepEqual(
    solvePart1(
      "A is at 0,0\nB is at 1,1\nSHOVEL is between A and B",
    ),
    { x: 0.5, y: 0.5 },
  );
});

test("solves Part 2 by locating X", () => {
  assert.deepEqual(
    solvePart2("A is at 0,0\nB is at 2,0\nX is between A and B"),
    { x: 1, y: 0 },
  );
  assert.deepEqual(
    solve("A is at 0,0\nB is at 2,0\nX is between A and B"),
    { x: 1, y: 0 },
  );
});

test("solves linked midpoint clues that cannot be propagated directly", () => {
  assert.deepEqual(
    solvePart2(
      "X is between B and C\nB is between X and D\nC is at 0,0\nD is at 2,0",
    ),
    { x: 2 / 3, y: 0 },
  );
});

test("reports missing or circular dependencies that cannot be resolved", () => {
  assert.throws(
    () => solvePart1("SHOVEL is between A and B"),
    /unable to determine coordinates/i,
  );
  assert.throws(
    () =>
      solvePart1(
        "A is +1,0 from B\nB is -1,0 from A\nSHOVEL is between A and B",
      ),
    /unable to determine coordinates/i,
  );
});

test("rejects conflicting coordinates for a location", () => {
  assert.throws(
    () => solvePart1("SHOVEL is at 1,2\nSHOVEL is at 2,2"),
    /conflicting coordinates/i,
  );
});

test("rejects inconsistent linked clues", () => {
  assert.throws(
    () =>
      solvePart2("X is between A and B\nA is +1,0 from B\nB is +1,0 from A"),
    /inconsistent/i,
  );
});
