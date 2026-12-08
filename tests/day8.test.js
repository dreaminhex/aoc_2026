const test = require("node:test");
const assert = require("node:assert/strict");

const {
  parseInput,
  generatePassword,
  solvePart1,
  solvePart2,
  solve,
} = require("../day8/day8");

const example = [
  "Seed: abcde",
  "Password start: 60",
  "Password length: 8",
].join("\n");

test("parses the seed and password range", () => {
  assert.deepEqual(parseInput(example), {
    seed: "abcde",
    passwordStart: 60,
    passwordLength: 8,
  });
});

test("rejects missing, duplicate, and invalid parameters", () => {
  assert.throws(() => parseInput("Seed: abcde"), /required/i);
  assert.throws(
    () => parseInput(`${example}\nPassword start: 20`),
    /duplicate/i,
  );
  assert.throws(
    () => parseInput("Seed: abcde\nPassword start: 0\nPassword length: 8"),
    /required/i,
  );
  assert.throws(
    () => parseInput(`${example}\nUnknown: value`),
    /invalid puzzle parameter/i,
  );
});

test("generates and extracts the example password", () => {
  assert.equal(generatePassword("abcde", 60, 8), "dceacbed");
  assert.equal(solvePart1(example), "dceacbed");
});

test("maps the large Part 2 password start without building the full string", () => {
  assert.equal(
    generatePassword("abcde", 100000000000060, 8),
    "edebcaac",
  );
  assert.equal(solvePart2(example), "edebcaac");
  assert.equal(solve(example), "edebcaac");
});

test("returns a password entirely contained in the seed", () => {
  assert.equal(generatePassword("abcde", 2, 3), "bcd");
});

test("rejects invalid seeds and impossible extension steps", () => {
  assert.throws(() => generatePassword("", 1, 1), /only letters/i);
  assert.throws(() => generatePassword("a", 1, 3), /too short/i);
});
