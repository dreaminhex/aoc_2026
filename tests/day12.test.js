const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const {
  parseInput,
  minimumSteps,
  solvePart1,
  solve,
} = require("../day12/day12");

const example = [
  'Room "T":',
  "92tt9",
  "2929t",
  "TTt2T",
  "ttt29",
  "99t9t",
  "",
  "##.##",
  "##..#",
  "..#..",
  "#...#",
  "##.##",
  "",
  'Room "t":',
  "t9tt9",
  "9t2tt",
  "t9t9t",
  "tt22t",
  "9tt29",
  "",
  "##.##",
  "##..#",
  "..#..",
  "#..##",
  "##.##",
  "",
  'Room "9":',
  "92229",
  "ttt9t",
  "t2ttt",
  "t9t29",
  "9tt9t",
  "",
  "##.##",
  "###.#",
  "..#..",
  "#.###",
  "##.##",
  "",
  'Room "2":',
  "92299",
  "222t2",
  "222t2",
  "9t222",
  "29229",
  "",
  "##.##",
  "#..##",
  "..#..",
  "##..#",
  "##.##",
].join("\n");

test("parses and validates the room definitions", () => {
  const rooms = parseInput(example);
  assert.equal(rooms.size, 4);
  assert.deepEqual(rooms.get("T").recursive, [
    "92tt9",
    "2929t",
    "TTt2T",
    "ttt29",
    "99t9t",
  ]);
  assert.throws(() => parseInput(""), /at least one room/i);
  assert.throws(
    () => parseInput('Room "T":\nAB\nAB\n\n##\n..\n'),
    /centered opening/i,
  );
});

test("finds the example path without recursive expansions", () => {
  assert.equal(minimumSteps(parseInput(example), 0), 40n);
});

test("finds the example path after eight recursive expansions", () => {
  assert.equal(solvePart1(example), 19472200n);
  assert.equal(solve(example), 19472200n);
});

test("returns the real-input minimum path length", () => {
  const input = fs.readFileSync(
    path.join(__dirname, "..", "data", "day12.txt"),
    "utf8",
  );
  const result = solvePart1(input);
  assert.equal(result, 1014643972861384n);
  assert.equal(solve(input), result);
});
