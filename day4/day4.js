const fs = require("node:fs");
const path = require("node:path");

const BARCODE_PATTERN = /^[roygbv?]+$/;

/**
 * Parses and validates a list of damaged barcodes.
 *
 * @param {string} input - The raw barcode list.
 * @returns {string[]} The non-empty barcode rows.
 * @throws {Error} Throws if the list is empty or contains an invalid character.
 */
function parseBarcodes(input) {
  const barcodes = input
    .split(/\r?\n/)
    .map((barcode) => barcode.trim())
    .filter(Boolean);

  if (barcodes.length === 0) {
    throw new Error("Barcode list must not be empty");
  }

  if (barcodes.some((barcode) => !BARCODE_PATTERN.test(barcode))) {
    throw new Error("Barcode list contains an invalid character");
  }

  return barcodes;
}

/**
 * Parses one barcode, joining lines that were inserted into the input document.
 *
 * @param {string} input - The raw, possibly multiline barcode.
 * @returns {string} The validated barcode without line breaks.
 * @throws {Error} Throws if the barcode is empty or contains an invalid character.
 */
function parseBarcode(input) {
  const barcode = input.replace(/\r?\n/g, "");

  if (barcode.length === 0) {
    throw new Error("Barcode must not be empty");
  }

  if (!BARCODE_PATTERN.test(barcode)) {
    throw new Error("Barcode contains an invalid character");
  }

  return barcode;
}

/**
 * Finds the shortest instruction sequence compatible with a damaged barcode.
 *
 * @param {string} barcode - A barcode containing colors and optional question marks.
 * @returns {number} The minimum number of printer instructions.
 */
function minimumInstructions(barcode) {
  if (barcode.length === 0) {
    throw new Error("Barcode must not be empty");
  }

  if (!BARCODE_PATTERN.test(barcode)) {
    throw new Error("Barcode contains an invalid character");
  }

  for (let period = 1; period <= barcode.length; period += 1) {
    const instructions = Array(period).fill(null);
    let compatible = true;

    for (let index = 0; index < barcode.length; index += 1) {
      const color = barcode[index];
      const instructionIndex = index % period;

      if (color === "?") {
        continue;
      }

      if (
        instructions[instructionIndex] !== null &&
        instructions[instructionIndex] !== color
      ) {
        compatible = false;
        break;
      }

      instructions[instructionIndex] = color;
    }

    if (compatible) {
      return period;
    }
  }

  throw new Error("Barcode must not be empty");
}

/**
 * Solves Part 1 for a list of damaged barcodes.
 *
 * @param {string} input - The raw list of barcodes.
 * @returns {number} The total instructions required for all barcodes.
 */
function solvePart1(input) {
  return parseBarcodes(input).reduce(
    (total, barcode) => total + minimumInstructions(barcode),
    0,
  );
}

/**
 * Solves Part 2 for one barcode split across multiple input lines.
 *
 * @param {string} input - The raw, possibly multiline barcode.
 * @returns {number} The minimum number of printer instructions required.
 */
function solve(input) {
  return minimumInstructions(parseBarcode(input));
}

if (require.main === module) {
  const inputArgument = process.argv
    .slice(2)
    .find((argument) => !argument.startsWith("--"));
  const inputPath =
    inputArgument ?? path.join(__dirname, "..", "data", "day4.txt");
  const input = fs.readFileSync(inputPath, "utf8");
  console.log(solve(input));
}

module.exports = {
  parseBarcodes,
  parseBarcode,
  minimumInstructions,
  solvePart1,
  solve,
};
