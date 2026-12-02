const fs = require("node:fs");
const path = require("node:path");

const COLORS = "roygbv";

/**
 * Parses a robot program, allowing whitespace between or around instructions.
 *
 * @param {string} input - The robot's color instructions.
 * @returns {string} The validated program without whitespace.
 * @throws {Error} Throws if an instruction is not a valid color.
 */
function parseProgram(input) {
  const program = input.replace(/\s/g, "");

  if (!/^[roygbv]*$/.test(program)) {
    throw new Error("Program contains an invalid color instruction");
  }

  return program;
}

/**
 * Calculates the greatest travel distance achievable by greedily taking the
 * remaining instruction that moves the robot furthest at each step.
 *
 * @param {string} input - The robot's color instructions.
 * @returns {number} The total travel distance.
 */
function solve(input) {
  const program = parseProgram(input);
  const remaining = Array(COLORS.length).fill(0);

  for (const color of program) {
    remaining[COLORS.indexOf(color)] += 1;
  }

  let position = 0;
  let distanceTravelled = 0;

  for (let instruction = 0; instruction < program.length; instruction += 1) {
    for (let distance = COLORS.length; distance > 0; distance -= 1) {
      const target = (position + distance) % COLORS.length;

      if (remaining[target] > 0) {
        remaining[target] -= 1;
        distanceTravelled += distance;
        position = target;
        break;
      }
    }
  }

  return distanceTravelled;
}

if (require.main === module) {
  const inputArgument = process.argv
    .slice(2)
    .find((argument) => !argument.startsWith("--"));
  const inputPath =
    inputArgument ?? path.join(__dirname, "..", "data", "day2.txt");
  const input = fs.readFileSync(inputPath, "utf8");
  console.log(solve(input));
}

module.exports = {
  parseProgram,
  solve,
};
