const fs = require("node:fs");
const path = require("node:path");

/**
 * Parses a map of trees (#) and ground (.).
 *
 * @param {string} input - The raw map.
 * @returns {string[]} The map rows.
 * @throws {Error} Throws if the map is empty or rectangularity/content is invalid.
 */
function parseMap(input) {
  const rows = input
    .split(/\r?\n/)
    .map((row) => row.trim())
    .filter(Boolean);

  if (rows.length === 0) {
    throw new Error("Map must not be empty");
  }

  if (rows.some((row) => !/^[#.]+$/.test(row))) {
    throw new Error("Map contains an invalid character");
  }

  const width = rows[0].length;
  if (rows.some((row) => row.length !== width)) {
    throw new Error("Map must be rectangular");
  }

  return rows;
}

/**
 * Counts squares in any rotation whose four corners are trees.
 *
 * @param {string[]} map - The parsed map.
 * @returns {number} The number of squares.
 */
function countSquares(map) {
  const height = map.length;
  const width = map[0].length;
  const trees = [];
  const treeSet = new Set();

  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      if (map[row][column] === "#") {
        trees.push([row, column]);
        treeSet.add(`${row},${column}`);
      }
    }
  }

  const squares = new Set();

  for (let first = 0; first < trees.length; first += 1) {
    for (let second = first + 1; second < trees.length; second += 1) {
      const [row1, column1] = trees[first];
      const [row2, column2] = trees[second];
      const rowVector = row2 - row1;
      const columnVector = column2 - column1;
      const perpendicularVectors = [
        [-columnVector, rowVector],
        [columnVector, -rowVector],
      ];

      for (const [rowPerpendicular, columnPerpendicular] of perpendicularVectors) {
        const corner1 = `${row1 + rowPerpendicular},${column1 + columnPerpendicular}`;
        const corner2 = `${row2 + rowPerpendicular},${column2 + columnPerpendicular}`;

        if (!treeSet.has(corner1) || !treeSet.has(corner2)) {
          continue;
        }

        const corners = [
          [row1, column1],
          [row2, column2],
          [
            row1 + rowPerpendicular,
            column1 + columnPerpendicular,
          ],
          [
            row2 + rowPerpendicular,
            column2 + columnPerpendicular,
          ],
        ]
          .sort((a, b) => a[0] - b[0] || a[1] - b[1])
          .map(([row, column]) => `${row},${column}`)
          .join(";");

        squares.add(corners);
      }
    }
  }

  return squares.size;
}

/**
 * Solves the puzzle for a raw map.
 *
 * @param {string} input - The raw map.
 * @returns {number} The number of squares.
 */
function solve(input) {
  return countSquares(parseMap(input));
}

if (require.main === module) {
  const inputArgument = process.argv
    .slice(2)
    .find((argument) => !argument.startsWith("--"));
  const inputPath =
    inputArgument ?? path.join(__dirname, "..", "data", "day3.txt");
  const input = fs.readFileSync(inputPath, "utf8");
  console.log(solve(input));
}

module.exports = {
  parseMap,
  countSquares,
  solve,
};
