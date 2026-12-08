const fs = require("node:fs");
const path = require("node:path");

/**
 * Parses the seed and password parameters.
 *
 * @param {string} input - The raw puzzle parameters.
 * @returns {{seed: string, passwordStart: number, passwordLength: number}}
 *   The seed and requested password range.
 * @throws {Error} Throws if a parameter is missing, duplicated, or invalid.
 */
function parseInput(input) {
  const parameters = {};

  for (const line of input
    .split(/\r?\n/)
    .map((entry) => entry.trim())
    .filter(Boolean)) {
    let match = line.match(/^Seed:\s*([A-Za-z]+)$/);
    let key;
    let value;

    if (match) {
      key = "seed";
      value = match[1];
    } else {
      match = line.match(/^Password start:\s*(\d+)$/);
      if (match) {
        key = "passwordStart";
        value = Number(match[1]);
      } else {
        match = line.match(/^Password length:\s*(\d+)$/);
        if (match) {
          key = "passwordLength";
          value = Number(match[1]);
        } else {
          throw new Error(`Invalid puzzle parameter: ${line}`);
        }
      }
    }

    if (Object.hasOwn(parameters, key)) {
      throw new Error(`Duplicate puzzle parameter: ${key}`);
    }
    parameters[key] = value;
  }

  if (
    typeof parameters.seed !== "string" ||
    !Number.isSafeInteger(parameters.passwordStart) ||
    parameters.passwordStart < 1 ||
    !Number.isSafeInteger(parameters.passwordLength) ||
    parameters.passwordLength < 1
  ) {
    throw new Error("Seed, positive password start, and positive length are required");
  }

  return parameters;
}

/**
 * Finds the extension step that first contains a 0-based character index.
 *
 * @param {number} seedLength - The initial seed length.
 * @param {number} index - The character index to locate.
 * @returns {number} The first step whose string contains the index.
 */
function stepContainingIndex(seedLength, index) {
  if (index < seedLength) {
    return 0;
  }

  const requiredGrowth = index + 1 - seedLength;
  let step = Math.ceil((Math.sqrt(1 + 8 * requiredGrowth) - 1) / 2);

  while (seedLength + (step * (step + 1)) / 2 <= index) {
    step += 1;
  }
  while (
    step > 0 &&
    seedLength + ((step - 1) * step) / 2 > index
  ) {
    step -= 1;
  }

  return step;
}

/**
 * Resolves one character by mapping positions backward through appended slices.
 *
 * @param {string} seed - The initial string of letters.
 * @param {number} index - The 0-based character index.
 * @returns {string} The character at the requested index.
 * @throws {Error} Throws if an extension step lacks enough source letters.
 */
function characterAt(seed, index) {
  if (!Number.isSafeInteger(index) || index < 0) {
    throw new Error("Character index must be a non-negative safe integer");
  }

  let step = stepContainingIndex(seed.length, index);

  while (step > 0) {
    const previousLength = seed.length + ((step - 1) * step) / 2;
    const sourceEnd = 2 * step - 1;
    if (sourceEnd > previousLength) {
      throw new Error(`Seed is too short to complete extension step ${step}`);
    }

    const appendedOffset = index - previousLength;
    index = sourceEnd - 1 - appendedOffset;
    step = stepContainingIndex(seed.length, index);
  }

  return seed[index];
}

/**
 * Extracts a 1-based password range without constructing the full string.
 *
 * @param {string} seed - The initial string of letters.
 * @param {number} passwordStart - The 1-based position where the password begins.
 * @param {number} passwordLength - The number of letters in the password.
 * @returns {string} The requested password.
 */
function generatePassword(seed, passwordStart, passwordLength) {
  if (!/^[A-Za-z]+$/.test(seed)) {
    throw new Error("Seed must contain only letters");
  }
  if (
    !Number.isSafeInteger(passwordStart) ||
    passwordStart < 1 ||
    !Number.isSafeInteger(passwordLength) ||
    passwordLength < 1
  ) {
    throw new Error("Password start and length must be positive integers");
  }

  const startIndex = passwordStart - 1;
  const endIndex = startIndex + passwordLength;
  if (!Number.isSafeInteger(endIndex)) {
    throw new Error("Requested password range is too large");
  }

  let password = "";
  for (let offset = 0; offset < passwordLength; offset += 1) {
    password += characterAt(seed, startIndex + offset);
  }

  return password;
}

/**
 * Solves Part 1 using the given password start.
 *
 * @param {string} input - The raw puzzle parameters.
 * @returns {string} The requested password.
 */
function solvePart1(input) {
  const { seed, passwordStart, passwordLength } = parseInput(input);
  return generatePassword(seed, passwordStart, passwordLength);
}

/**
 * Solves Part 2 after adding the security protocol's fixed offset.
 *
 * @param {string} input - The raw puzzle parameters.
 * @returns {string} The requested password.
 */
function solvePart2(input) {
  const { seed, passwordStart, passwordLength } = parseInput(input);
  return generatePassword(
    seed,
    passwordStart + 100000000000000,
    passwordLength,
  );
}

/**
 * Solves the current puzzle part.
 *
 * @param {string} input - The raw puzzle parameters.
 * @returns {string} The Part 2 password.
 */
function solve(input) {
  return solvePart2(input);
}

if (require.main === module) {
  const inputArgument = process.argv
    .slice(2)
    .find((argument) => !argument.startsWith("--"));
  const inputPath =
    inputArgument ?? path.join(__dirname, "..", "data", "day8.txt");
  const input = fs.readFileSync(inputPath, "utf8");
  console.log(solve(input));
}

module.exports = {
  parseInput,
  stepContainingIndex,
  characterAt,
  generatePassword,
  solvePart1,
  solvePart2,
  solve,
};
