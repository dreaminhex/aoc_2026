const test = require("node:test");
const assert = require("node:assert/strict");

const {
  parseConnections,
  distancesFrom,
  findCenter,
  embedGrid,
  findCoordinates,
  solvePart1,
  solve,
} = require("../day6/day6");

const example = [
  "7-8",
  "6-9,8",
  "1-4,6",
  "5-7,6,2",
  "9-2,4",
  "3-1",
  "8-3",
].join("\n");

test("parses connections as undirected edges", () => {
  const graph = parseConnections("1-2\n3-2");

  assert.deepEqual(graph.get(1), new Set([2]));
  assert.deepEqual(graph.get(2), new Set([1, 3]));
  assert.deepEqual(graph.get(3), new Set([2]));
});

test("rejects empty and malformed connection lists", () => {
  assert.throws(() => parseConnections(" \n"), /must not be empty/i);
  assert.throws(() => parseConnections("1-2,x"), /invalid connection line/i);
  assert.throws(() => parseConnections("1-2\n1-3"), /duplicate light ID/i);
  assert.throws(() => parseConnections("1-1"), /invalid neighbor ID/i);
});

test("calculates shortest path distances", () => {
  const graph = parseConnections(example);
  assert.deepEqual(distancesFrom(graph, 6), new Map([
    [6, 0],
    [9, 1],
    [8, 1],
    [1, 1],
    [5, 1],
    [2, 2],
    [4, 2],
    [3, 2],
    [7, 2],
  ]));
});

test("finds the middle light in the example grid", () => {
  assert.equal(findCenter(parseConnections(example)), 6);
  assert.equal(solvePart1(example), 6);
});

test("rejects non-square and disconnected connection graphs", () => {
  assert.throws(() => findCenter(parseConnections("1-2")), /odd square grid/i);
  assert.throws(
    () =>
      findCenter(
        parseConnections(
          "1-2\n2-3\n3-1\n4-5\n5-6\n6-4\n7-8\n8-9\n9-7",
        ),
      ),
    /connected/i,
  );
});

test("embeds the example grid and orients it from three anchors", () => {
  const graph = parseConnections(example);
  const { coordinates } = embedGrid(graph);
  const anchors = [
    { id: 1, x: 11, y: 20 },
    { id: 2, x: 10, y: 22 },
    { id: 3, x: 12, y: 20 },
  ];

  assert.equal(coordinates.size, 9);
  assert.deepEqual(findCoordinates(graph, 7, anchors), { x: 12, y: 22 });
});

test("rejects anchors that do not match the grid", () => {
  assert.throws(
    () =>
      findCoordinates(parseConnections(example), 7, [
        { id: 1, x: 0, y: 0 },
        { id: 2, x: 10, y: 10 },
        { id: 3, x: 20, y: 20 },
      ]),
    /do not match the grid/i,
  );
});
