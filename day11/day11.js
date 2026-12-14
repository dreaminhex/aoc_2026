const fs = require("node:fs");
const path = require("node:path");

/**
 * Parses the warehouse instruction program.
 *
 * @param {string} input - The raw instruction listing.
 * @returns {{
 *   operation: "add"|"subtract",
 *   value: bigint,
 *   condition: {operator: "<"|">", value: bigint}|null
 * }[]} The parsed instructions.
 * @throws {Error} Throws if the program is empty or contains an invalid line.
 */
function parseProgram(input) {
  const lines = input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length === 0) {
    throw new Error("Program must contain at least one instruction");
  }

  return lines.map((line, index) => {
    const match = line.match(
      /^acc\s*=\s*(?:acc\s*\+\s*(-?\d+)|(-?\d+)\s*-\s*acc)(?:\s+if\s+acc\s*([<>])\s*(-?\d+))?$/,
    );
    if (match === null) {
      throw new Error(`Invalid instruction on line ${index + 1}: ${line}`);
    }

    return {
      operation: match[1] === undefined ? "subtract" : "add",
      value: BigInt(match[1] ?? match[2]),
      condition:
        match[3] === undefined
          ? null
          : { operator: match[3], value: BigInt(match[4]) },
    };
  });
}

/**
 * Runs a parsed warehouse program from an initial accumulator value.
 *
 * @param {ReturnType<typeof parseProgram>} program - The instructions.
 * @param {bigint} initialValue - The starting accumulator value.
 * @returns {bigint} The final accumulator value.
 */
function runProgram(program, initialValue = 2026n) {
  let accumulator = initialValue;

  for (const instruction of program) {
    const { condition } = instruction;
    if (condition !== null) {
      const applies = condition.operator === "<"
        ? accumulator < condition.value
        : accumulator > condition.value;
      if (!applies) continue;
    }

    accumulator = instruction.operation === "add"
      ? accumulator + instruction.value
      : instruction.value - accumulator;
  }

  return accumulator;
}

/**
 * Intersects two inclusive integer intervals.
 *
 * @param {{lower: bigint|null, upper: bigint|null}} left - First interval.
 * @param {{lower: bigint|null, upper: bigint|null}} right - Second interval.
 * @returns {{lower: bigint|null, upper: bigint|null}|null} The intersection.
 */
function intersectIntervals(left, right) {
  const lower = left.lower === null
    ? right.lower
    : right.lower === null
      ? left.lower
      : left.lower > right.lower
        ? left.lower
        : right.lower;
  const upper = left.upper === null
    ? right.upper
    : right.upper === null
      ? left.upper
      : left.upper < right.upper
        ? left.upper
        : right.upper;

  if (lower !== null && upper !== null && lower > upper) return null;
  return { lower, upper };
}

/**
 * Merges overlapping or adjacent inclusive integer intervals.
 *
 * @param {{lower: bigint|null, upper: bigint|null}[]} intervals - The ranges.
 * @returns {{lower: bigint|null, upper: bigint|null}[]} The normalized ranges.
 */
function normalizeIntervals(intervals) {
  const sorted = intervals
    .filter(({ lower, upper }) =>
      lower === null || upper === null || lower <= upper
    )
    .sort((left, right) => {
      if (left.lower === null) return right.lower === null ? 0 : -1;
      if (right.lower === null) return 1;
      return left.lower < right.lower ? -1 : left.lower > right.lower ? 1 : 0;
    });
  const merged = [];

  for (const interval of sorted) {
    const previous = merged[merged.length - 1];
    if (
      previous === undefined ||
      (
        previous.upper !== null &&
        interval.lower !== null &&
        interval.lower > previous.upper + 1n
      )
    ) {
      merged.push({ ...interval });
      continue;
    }

    if (previous.upper !== null) {
      previous.upper =
        interval.upper === null || interval.upper > previous.upper
          ? interval.upper
          : previous.upper;
    }
  }

  return merged;
}

/**
 * Maps an output interval back through an unconditional instruction.
 *
 * @param {{lower: bigint|null, upper: bigint|null}} interval - Output values.
 * @param {ReturnType<typeof parseProgram>[number]} instruction - Instruction.
 * @returns {{lower: bigint|null, upper: bigint|null}} Input values.
 */
function invertInstruction(interval, instruction) {
  if (instruction.operation === "add") {
    return {
      lower: interval.lower === null
        ? null
        : interval.lower - instruction.value,
      upper: interval.upper === null
        ? null
        : interval.upper - instruction.value,
    };
  }

  return {
    lower: interval.upper === null
      ? null
      : instruction.value - interval.upper,
    upper: interval.lower === null
      ? null
      : instruction.value - interval.lower,
  };
}

/**
 * Counts integer inputs that a program maps to the requested output.
 *
 * Each instruction is a translation or reflection, optionally applied only
 * inside a threshold range. Reversing those branches keeps the preimage as a
 * normalized union of integer intervals instead of searching a guessed range.
 *
 * @param {ReturnType<typeof parseProgram>} program - The instructions.
 * @param {bigint} outputValue - The final accumulator value to invert.
 * @returns {bigint} The number of integer inputs mapping to the output.
 */
function countPreimages(program, outputValue = 2026n) {
  let intervals = [{ lower: outputValue, upper: outputValue }];

  for (let index = program.length - 1; index >= 0; index -= 1) {
    const instruction = program[index];
    if (instruction.condition === null) {
      intervals = normalizeIntervals(
        intervals.map((interval) => invertInstruction(interval, instruction)),
      );
      continue;
    }

    const { operator, value } = instruction.condition;
    const appliesTo = operator === "<"
      ? { lower: null, upper: value - 1n }
      : { lower: value + 1n, upper: null };
    const skips = operator === "<"
      ? { lower: value, upper: null }
      : { lower: null, upper: value };
    const preimages = [];

    for (const interval of intervals) {
      const unchanged = intersectIntervals(interval, skips);
      if (unchanged !== null) preimages.push(unchanged);

      const transformed = intersectIntervals(
        invertInstruction(interval, instruction),
        appliesTo,
      );
      if (transformed !== null) preimages.push(transformed);
    }

    intervals = normalizeIntervals(preimages);
  }

  return intervals.reduce((count, { lower, upper }) => {
    if (lower === null || upper === null) {
      throw new Error("Preimage unexpectedly contains infinitely many integers");
    }
    return count + upper - lower + 1n;
  }, 0n);
}

/**
 * Solves Part One by locating item 2026 in the warehouse.
 *
 * @param {string} input - The raw instruction listing.
 * @returns {bigint} The location ID.
 */
function solvePart1(input) {
  return runProgram(parseProgram(input));
}

/**
 * Solves Part Two by counting location IDs that map to item 2026.
 *
 * @param {string} input - The raw instruction listing.
 * @returns {bigint} The number of matching location IDs.
 */
function solvePart2(input) {
  return countPreimages(parseProgram(input));
}

/**
 * Solves the default puzzle part.
 *
 * @param {string} input - The raw puzzle input.
 * @returns {bigint} The puzzle result.
 */
function solve(input) {
  return solvePart2(input);
}

if (require.main === module) {
  const inputArgument = process.argv
    .slice(2)
    .find((argument) => !argument.startsWith("--"));
  const inputPath =
    inputArgument ?? path.join(__dirname, "..", "data", "day11.txt");
  const input = fs.readFileSync(inputPath, "utf8");
  console.log(solve(input).toString());
}

module.exports = {
  parseProgram,
  runProgram,
  countPreimages,
  solvePart1,
  solvePart2,
  solve,
};
