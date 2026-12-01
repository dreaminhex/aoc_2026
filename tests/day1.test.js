const test = require("node:test");
const assert = require("node:assert/strict");

const {
  parseIds,
  getThreeMostCommon,
  getThreeLeastCommon,
  solve,
} = require("../day1");

test("parses a newline-separated ID list", () => {
  assert.deepEqual(parseIds("57\r\n57\n55\n"), [57, 57, 55]);
});

test("rejects invalid IDs", () => {
  assert.throws(() => parseIds("57\nnot-an-id\n"), /Invalid ID: not-an-id/);
});

test("finds the three most common IDs", () => {
  const ids = [57, 57, 55, 57, 76, 78, 57, 45, 43, 78, 43, 76, 43, 78, 57, 45, 57, 76, 43, 43, 76];

  assert.deepEqual(getThreeMostCommon(ids), [57, 43, 76]);
});

test("solves the puzzle example", () => {
  const input = "57\n57\n55\n57\n76\n78\n57\n45\n43\n78\n43\n76\n43\n78\n57\n45\n57\n76\n43\n43\n76";

  assert.equal(solve(input), 186276);
});

test("finds the three least common IDs", () => {
  const ids = [57, 57, 55, 57, 76, 78, 57, 45, 43, 78, 43, 76, 43, 78, 57, 45, 57, 76, 43, 43, 76];

  assert.deepEqual(getThreeLeastCommon(ids), [55, 45, 78]);
});

test("solves the least-common puzzle example", () => {
  const input = "57\n57\n55\n57\n76\n78\n57\n45\n43\n78\n43\n76\n43\n78\n57\n45\n57\n76\n43\n43\n76";

  assert.equal(solve(input, true), 193050);
});
