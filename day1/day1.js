const fs = require("node:fs");
const path = require("node:path");

/**
 * Parses a newline-separated list of integer IDs.
 *
 * @param {string} input - The raw ID list.
 * @returns {number[]} The parsed IDs.
 * @throws {Error} Throws if an entry is not an integer.
 */
function parseIds(input) {
  return input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const id = Number(line);
      if (!Number.isInteger(id)) {
        throw new Error(`Invalid ID: ${line}`);
      }
      return id;
    });
}

/**
 * Finds the three IDs that occur most frequently.
 *
 * Ties are resolved by ascending numeric ID.
 *
 * @param {number[]} ids - The IDs to analyze.
 * @returns {number[]} The three most common IDs.
 */
function getThreeMostCommon(ids) {
  const counts = new Map();

  for (const id of ids) {
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }

  return [...counts.entries()]
    .sort(([idA, countA], [idB, countB]) => countB - countA || idA - idB)
    .slice(0, 3)
    .map(([id]) => id);
}

/**
 * Finds the three IDs that occur least frequently.
 *
 * Ties are resolved by ascending numeric ID.
 *
 * @param {number[]} ids - The IDs to analyze.
 * @returns {number[]} The three least common IDs.
 */
function getThreeLeastCommon(ids) {
  const counts = new Map();

  for (const id of ids) {
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }

  return [...counts.entries()]
    .sort(([idA, countA], [idB, countB]) => countA - countB || idA - idB)
    .slice(0, 3)
    .map(([id]) => id);
}

/**
 * Solves the puzzle by multiplying the selected three IDs.
 *
 * @param {string} input - The newline-separated ID list.
 * @param {boolean} [leastCommon=false] - Whether to select the least common IDs.
 * @returns {number} The product of the three selected IDs.
 * @throws {Error} Throws if fewer than three distinct IDs are present.
 */
function solve(input, leastCommon = false) {
  const ids = parseIds(input);
  const topThree = leastCommon
    ? getThreeLeastCommon(ids)
    : getThreeMostCommon(ids);

  if (topThree.length !== 3) {
    throw new Error("Input must contain at least three distinct IDs");
  }

  return topThree.reduce((product, id) => product * id, 1);
}

if (require.main === module) {
  const cliArguments = process.argv.slice(2);
  const leastCommon = cliArguments.includes("--least-common");
  const inputArgument = cliArguments.find(
    (argument) => !argument.startsWith("--"),
  );
  const inputPath =
    inputArgument ?? path.join(__dirname, "data", "day1.txt");
  const input = fs.readFileSync(inputPath, "utf8");
  console.log(solve(input, leastCommon));
}

module.exports = {
  parseIds,
  getThreeMostCommon,
  getThreeLeastCommon,
  solve,
};
