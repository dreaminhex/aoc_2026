const test = require("node:test");
const assert = require("node:assert/strict");

const { parseMap, countSquares, solve } = require("../day3/day3");

test("parses a rectangular map", () => {
  assert.deepEqual(parseMap("#.#\n...\n#.#\n"), ["#.#", "...", "#.#"]);
});

test("rejects empty maps", () => {
  assert.throws(() => parseMap("  \n"), /must not be empty/i);
});

test("rejects invalid characters", () => {
  assert.throws(() => parseMap("#.#\n.?."), /invalid character/i);
});

test("rejects non-rectangular maps", () => {
  assert.throws(() => parseMap("#.#\n#"), /rectangular/i);
});

test("counts one square in the first example", () => {
  assert.equal(
    solve("#...#\n.....\n.....\n.....\n#...#"),
    1,
  );
});

test("counts two squares in the example maps", () => {
  assert.equal(
    solve("#..#\n.##.\n.##.\n#..#"),
    2,
  );

  assert.equal(
    solve("#...#\n.....\n..#.#\n.....\n#.#.#"),
    2,
  );
});

test("counts small and large squares together", () => {
  assert.equal(
    solve("#.#.#\n.....\n#.#.#\n.....\n#.#.#"),
    6,
  );
});

test("counts 50 squares in a full 5 by 5 map", () => {
  assert.equal(
    solve(["#####", "#####", "#####", "#####", "#####"].join("\n")),
    50,
  );
});

test("counts rotated squares", () => {
  assert.equal(
    solve(".#...\n....#\n.....\n#....\n...#."),
    1,
  );
});

test("counts four small, one medium, and one large square", () => {
  assert.equal(
    solve("#..#..#\n.......\n.......\n#..#..#\n.......\n.......\n#..#..#"),
    6,
  );
});

test("counts squares in the Part Two 5 by 5 map", () => {
  assert.equal(
    solve("#.###\n.##.#\n##.##\n.#.#.\n.##.#"),
    5,
  );
});

test("counts 196 squares in a full 7 by 7 map", () => {
  assert.equal(
    solve(Array(7).fill("#######").join("\n")),
    196,
  );
});

test("returns zero when no square exists", () => {
  assert.equal(solve("..."), 0);
  assert.throws(() => solve(""), /must not be empty/i);
});
