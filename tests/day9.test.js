const test = require("node:test");
const assert = require("node:assert/strict");

const {
  parseInput,
  deduceShapes,
  calculatePrintTime,
  solvePart1,
  repairLoop,
  solvePart2,
  solve,
} = require("../day9/day9");

const firstExample = [
  "...#..",
  "......",
  "F...F.",
  "L..7..",
  "......",
  "...#..",
].join("\n");

const repairedFirstExample = [
  "F-7#F7",
  "L.....",
  "F..JF.",
  "L..7..",
  "F.....",
  "L-J#LJ",
].join("\n");

test("parses and validates the rectangular mainboard", () => {
  assert.deepEqual(parseInput("F-7\n|#|\nL-J"), [
    ["F", "-", "7"],
    ["|", "#", "|"],
    ["L", "-", "J"],
  ]);
  assert.throws(() => parseInput(""), /must not be empty/i);
  assert.throws(() => parseInput("F-\n|"), /rectangular/i);
  assert.throws(() => parseInput("X"), /invalid mainboard tile/i);
});

test("deduces and prints the first example board", () => {
  assert.deepEqual(
    deduceShapes(firstExample).map((row) => row.join("")).join("\n"),
    repairedFirstExample,
  );
  assert.equal(calculatePrintTime(deduceShapes(firstExample)), 290521);
  assert.equal(solvePart1(firstExample), 290521);
});

test("solves the tiny example board", () => {
  const tiny = ["F-7", "|#|", "L-J"].join("\n");
  assert.equal(solvePart1(tiny), 50104);
});

test("deduces and prints the larger example board", () => {
  const larger = [
    "..........",
    ".|.F..|...",
    "..|....-..",
    "...L.F-..J",
    "L...#...-.",
    ".....-...|",
    "..7#L..|..",
    "|.........",
    "..||..-.-.",
    "..........",
  ].join("\n");
  assert.equal(solvePart1(larger), 1853455);
});

test("repairs the first example as one closed loop", () => {
  const repaired = [
    "F-7#F7",
    "L7|FJ|",
    "FJLJFJ",
    "L7F7L7",
    "FJ|L7|",
    "L-J#LJ",
  ].join("\n");
  assert.equal(
    repairLoop(firstExample).map((row) => row.join("")).join("\n"),
    repaired,
  );
  assert.equal(solvePart2(firstExample), 662985);
  assert.equal(solve(firstExample), 662985);
});

test("repairs the larger example as one closed loop", () => {
  const larger = [
    "..........",
    ".|.F..|...",
    "..|....-..",
    "...L.F-..J",
    "L...#...-.",
    ".....-...|",
    "..7#L..|..",
    "|.........",
    "..||..-.-.",
    "..........",
  ].join("\n");
  assert.equal(solvePart2(larger), 2663193);
});

test("returns the verified real-input Part 2 result", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const input = fs.readFileSync(
    path.join(__dirname, "..", "data", "day9.txt"),
    "utf8",
  );
  assert.equal(solve(input), 8650695882);
});
