const fs = require("node:fs");
const path = require("node:path");

/**
 * Parses the microwave button labels.
 *
 * @param {string} input - The raw list of bracketed button labels.
 * @returns {Array<{type: string, value?: bigint, from?: string, to?: string}>} The buttons.
 * @throws {Error} Throws if a label is malformed or has an invalid argument.
 */
function parseButtons(input) {
  const labels = input.match(/\[[^\]]+\]/g) ?? [];
  const remainder = input.replace(/\[[^\]]+\]/g, "").trim();

  if (remainder.length > 0) {
    throw new Error("Button list contains malformed text");
  }

  if (labels.length === 0) {
    throw new Error("Button list must not be empty");
  }

  return labels.map((label) => {
    const instruction = label.slice(1, -1);

    if (instruction === "bksp" || instruction === "oct") {
      return { type: instruction };
    }

    let match = instruction.match(/^\*(\d+)$/);
    if (match) {
      return { type: "multiply", value: BigInt(match[1]) };
    }

    match = instruction.match(/^\/(\d+)$/);
    if (match) {
      const divisor = BigInt(match[1]);
      if (divisor === 0n) {
        throw new Error("Division button must not divide by zero");
      }
      return { type: "divide", value: divisor };
    }

    match = instruction.match(/^(\d)->(\d)$/);
    if (match) {
      return { type: "replace", from: match[1], to: match[2] };
    }

    match = instruction.match(/^(\d)$/);
    if (match) {
      return { type: "append", value: BigInt(match[1]) };
    }

    throw new Error(`Invalid button label: ${label}`);
  });
}

/**
 * Applies one button to the displayed non-negative integer.
 *
 * @param {bigint} value - The current displayed value.
 * @param {{type: string, value?: bigint, from?: string, to?: string}} button - The button.
 * @returns {bigint} The value displayed after pressing the button.
 */
function pressButton(value, button) {
  switch (button.type) {
    case "append":
      return value === 0n
        ? button.value
        : BigInt(`${value}${button.value}`);
    case "multiply":
      return value * button.value;
    case "divide":
      return value / button.value;
    case "replace": {
      const replaced = value
        .toString()
        .replaceAll(button.from, button.to);
      return BigInt(replaced);
    }
    case "oct":
      return BigInt(value.toString(8));
    case "bksp":
      return BigInt(value.toString().slice(0, -1) || "0");
    default:
      throw new Error(`Unsupported button type: ${button.type}`);
  }
}

/**
 * Finds all distinct values reachable with at most the given number of presses.
 *
 * @param {Array<{type: string, value?: bigint, from?: string, to?: string}>} buttons
 *   The available buttons.
 * @param {number} maxPresses - The maximum number of button presses.
 * @returns {Set<bigint>} All reachable displayed values, including the initial zero.
 */
function reachableNumbers(buttons, maxPresses = 3) {
  if (!Number.isInteger(maxPresses) || maxPresses < 0) {
    throw new Error("Maximum presses must be a non-negative integer");
  }

  const reachable = new Set([0n]);
  let frontier = new Set([0n]);

  for (let press = 0; press < maxPresses; press += 1) {
    const nextFrontier = new Set();

    for (const value of frontier) {
      for (const button of buttons) {
        const nextValue = pressButton(value, button);
        nextFrontier.add(nextValue);
        reachable.add(nextValue);
      }
    }

    frontier = nextFrontier;
  }

  return reachable;
}

/**
 * Finds every value reachable while keeping the display within a digit limit.
 *
 * A button result exceeding the limit has no effect, as specified by the
 * microwave's overflow safety feature.
 *
 * @param {Array<{type: string, value?: bigint, from?: string, to?: string}>} buttons
 *   The available buttons.
 * @param {number} maxDigits - The maximum number of display digits.
 * @returns {Set<bigint>} Every reachable displayed value, including zero.
 */
function reachableNumbersWithDigitLimit(buttons, maxDigits = 4) {
  if (!Number.isInteger(maxDigits) || maxDigits < 1) {
    throw new Error("Maximum digits must be a positive integer");
  }

  const reachable = new Set([0n]);
  const queue = [0n];

  for (let index = 0; index < queue.length; index += 1) {
    const value = queue[index];

    for (const button of buttons) {
      let nextValue = pressButton(value, button);

      if (nextValue.toString().length > maxDigits) {
        nextValue = value;
      }

      if (!reachable.has(nextValue)) {
        reachable.add(nextValue);
        queue.push(nextValue);
      }
    }
  }

  return reachable;
}

/**
 * Sums the distinct values reachable from zero in at most three button presses.
 *
 * @param {string} input - The raw list of available microwave buttons.
 * @returns {bigint} The sum of all values reachable in at most three presses.
 */
function solvePart1(input) {
  const buttons = parseButtons(input);
  let total = 0n;

  for (const value of reachableNumbers(buttons, 3)) {
    total += value;
  }

  return total;
}

/**
 * Sums every distinct value reachable with the four-digit display limit.
 *
 * @param {string} input - The raw list of available microwave buttons.
 * @returns {bigint} The sum of all reachable values.
 */
function solve(input) {
  const buttons = parseButtons(input);
  let total = 0n;

  for (const value of reachableNumbersWithDigitLimit(buttons)) {
    total += value;
  }

  return total;
}

if (require.main === module) {
  const inputArgument = process.argv
    .slice(2)
    .find((argument) => !argument.startsWith("--"));
  const inputPath =
    inputArgument ?? path.join(__dirname, "..", "data", "day5.txt");
  const input = fs.readFileSync(inputPath, "utf8");
  console.log(solve(input).toString());
}

module.exports = {
  parseButtons,
  pressButton,
  reachableNumbers,
  reachableNumbersWithDigitLimit,
  solvePart1,
  solve,
};
