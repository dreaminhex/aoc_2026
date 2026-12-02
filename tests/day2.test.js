const test = require("node:test");
const assert = require("node:assert/strict");

const { parseProgram, solve } = require("../day2/day2");

test("parses a robot program and ignores whitespace", () => {
  assert.equal(parseProgram(" r y\nb "), "ryb");
});

test("rejects invalid color instructions", () => {
  assert.throws(() => parseProgram("roygz"), /invalid color instruction/i);
});

test("solves the rearrangement example", () => {
  assert.equal(solve("rybryb"), 32);
});

test("solves the Part Two examples", () => {
  assert.equal(solve("vrvbvg"), 33);
  assert.equal(solve("groovyyoyo"), 55);
  assert.equal(solve("roygbvroygbvroygbv"), 103);
});

test("returns zero for an empty program", () => {
  assert.equal(solve(""), 0);
});
