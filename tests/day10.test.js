const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const {
  parseInput,
  minimumInstructions,
  minimumBroadcastInstructions,
  solvePart1,
  solvePart2,
  solve,
} = require("../day10/day10");

const example = [
  "###################",
  "#@#...#@....#@....#",
  "#.#.#.#.###.#.#####",
  "#...#.#.#.#.#.#...#",
  "#.#####.#.#.#.#.#.#",
  "#....S#...#S#...#S#",
  "###################",
  "",
  "#########################",
  "#@..#.#@....#@..#.#@....#",
  "#.###.#.#####.#.#.#####.#",
  "#.....#.#...#.#.#.#.#...#",
  "#####.#.#.###.###.#.#.###",
  "#....S#....S#....S#....S#",
  "#########################",
  "",
  "#########################",
  "#@..#...#@....#.#@......#",
  "#.#.#.#.#.#####.#.#.#####",
  "#.#...#.#.#.....#.#.....#",
  "#.#######.#.###.#.#####.#",
  "#...#...#.#...#.#.#...#.#",
  "#.#.#.###.###.#.#.###.#.#",
  "#.#....S#.....#S#...#..S#",
  "#########################",
].join("\n");

test("parses and validates blank-line-separated regions", () => {
  assert.equal(parseInput(example).length, 3);
  assert.throws(() => parseInput(""), /at least one/i);
  assert.throws(() => parseInput("#@S\n#@"), /rectangular/i);
  assert.throws(() => parseInput("#X"), /invalid region tile/i);
});

test("finds minimum instructions for each sample region", () => {
  const regions = parseInput(example);
  assert.equal(minimumInstructions(regions[0]), 28);
  assert.equal(minimumInstructions(regions[1]), 36);
  assert.equal(minimumInstructions(regions[2]), 48);
});

test("multiplies the sample region minimums", () => {
  assert.equal(solvePart1(example), 48384);
});

test("finds minimum broadcast instructions for each sample region", () => {
  const regions = parseInput(example);
  assert.equal(minimumBroadcastInstructions(regions[0]), 21);
  assert.equal(minimumBroadcastInstructions(regions[1]), 16);
  assert.equal(minimumBroadcastInstructions(regions[2]), 34);
});

test("multiplies the sample broadcast minimums", () => {
  assert.equal(solvePart2(example), 11424);
  assert.equal(solve(example), 11424);
});

test("returns the real-input puzzle result", () => {
  const input = fs.readFileSync(
    path.join(__dirname, "..", "data", "day10.txt"),
    "utf8",
  );
  assert.equal(solvePart1(input), 56958648320);
  assert.equal(solvePart2(input), 1061886400);
  assert.equal(solve(input), 1061886400);
});
