const fs = require("node:fs");
const path = require("node:path");

/**
 * Parses fixed, relative, and midpoint location instructions.
 *
 * @param {string} input - The raw location instructions.
 * @returns {Map<string, object[]>} Instructions indexed by location name.
 * @throws {Error} Throws if an instruction is malformed.
 */
function parseInstructions(input) {
  const lines = input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    throw new Error("Location instructions must not be empty");
  }

  const instructions = new Map();

  for (const line of lines) {
    let match = line.match(
      /^([A-Z]+) is at (-?\d+),(-?\d+)$/,
    );
    let instruction;

    if (match) {
      instruction = {
        type: "fixed",
        x: Number(match[2]),
        y: Number(match[3]),
      };
    } else {
      match = line.match(
        /^([A-Z]+) is ([+-]?\d+),([+-]?\d+) from ([A-Z]+)$/,
      );
      if (match) {
        instruction = {
          type: "offset",
          dx: Number(match[2]),
          dy: Number(match[3]),
          reference: match[4],
        };
      } else {
        match = line.match(
          /^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/,
        );
        if (match) {
          instruction = {
            type: "midpoint",
            first: match[2],
            second: match[3],
          };
        } else {
          throw new Error(`Invalid location instruction: ${line}`);
        }
      }
    }

    const name = match[1];
    if (!instructions.has(name)) {
      instructions.set(name, []);
    }
    instructions.get(name).push(instruction);
  }

  return instructions;
}

/**
 * Resolves one location by propagating all available coordinate constraints.
 *
 * @param {Map<string, object[]>} instructions - Parsed location instructions.
 * @param {string} name - The location to resolve.
 * @returns {{x: number, y: number}} The location's coordinates.
 * @throws {Error} Throws if the location cannot be found or constraints conflict.
 */
function resolveLocation(instructions, name) {
  const resolved = new Map();
  const allInstructions = [...instructions.entries()].flatMap(
    ([locationName, entries]) =>
      entries.map((instruction) => ({ locationName, instruction })),
  );

  function assign(locationName, coordinates) {
    if (resolved.has(locationName)) {
      const existing = resolved.get(locationName);
      if (existing.x !== coordinates.x || existing.y !== coordinates.y) {
        throw new Error(`Conflicting coordinates for location: ${locationName}`);
      }
      return false;
    }

    resolved.set(locationName, coordinates);
    return true;
  }

  let changed = true;
  while (changed) {
    changed = false;

    for (const { locationName, instruction } of allInstructions) {
      if (instruction.type === "fixed") {
        if (assign(locationName, {
          x: instruction.x,
          y: instruction.y,
        })) {
          changed = true;
        }
      } else if (instruction.type === "offset") {
        const reference = resolved.get(instruction.reference);
        const location = resolved.get(locationName);
        if (
          reference &&
          assign(locationName, {
            x: reference.x + instruction.dx,
            y: reference.y + instruction.dy,
          })
        ) {
          changed = true;
        }
        if (
          location &&
          assign(instruction.reference, {
            x: location.x - instruction.dx,
            y: location.y - instruction.dy,
          })
        ) {
          changed = true;
        }
      } else {
        const first = resolved.get(instruction.first);
        const second = resolved.get(instruction.second);
        const location = resolved.get(locationName);

        if (
          first &&
          second &&
          assign(locationName, {
            x: (first.x + second.x) / 2,
            y: (first.y + second.y) / 2,
          })
        ) {
          changed = true;
        }
        if (
          location &&
          first &&
          assign(instruction.second, {
            x: 2 * location.x - first.x,
            y: 2 * location.y - first.y,
          })
        ) {
          changed = true;
        }
        if (
          location &&
          second &&
          assign(instruction.first, {
            x: 2 * location.x - second.x,
            y: 2 * location.y - second.y,
          })
        ) {
          changed = true;
        }
      }
    }
  }

  if (!resolved.has(name)) {
    if (!instructions.has(name)) {
      throw new Error(`Unknown location: ${name}`);
    }
    return solveLinearConstraints(instructions, name);
  }

  return resolved.get(name);
}

/**
 * Solves location relationships as a linear system when direct propagation stalls.
 *
 * @param {Map<string, object[]>} instructions - Parsed location instructions.
 * @param {string} target - The location to resolve.
 * @returns {{x: number, y: number}} The target's uniquely determined coordinates.
 * @throws {Error} Throws if the clues conflict or do not uniquely locate the target.
 */
function solveLinearConstraints(instructions, target) {
  const names = new Set(instructions.keys());
  for (const entries of instructions.values()) {
    for (const instruction of entries) {
      if (instruction.reference) {
        names.add(instruction.reference);
      }
      if (instruction.first) {
        names.add(instruction.first);
      }
      if (instruction.second) {
        names.add(instruction.second);
      }
    }
  }

  const variables = [...names];
  const variableIndex = new Map(
    variables.map((variable, index) => [variable, index]),
  );
  const variableCount = variables.length;
  const equations = [];

  for (const [name, entries] of instructions) {
    for (const instruction of entries) {
      const equation = new Float64Array(variableCount + 2);
      const locationIndex = variableIndex.get(name);

      if (instruction.type === "fixed") {
        equation[locationIndex] = 1;
        equation[variableCount] = instruction.x;
        equation[variableCount + 1] = instruction.y;
      } else if (instruction.type === "offset") {
        equation[locationIndex] += 1;
        equation[variableIndex.get(instruction.reference)] -= 1;
        equation[variableCount] = instruction.dx;
        equation[variableCount + 1] = instruction.dy;
      } else {
        equation[locationIndex] += 2;
        equation[variableIndex.get(instruction.first)] -= 1;
        equation[variableIndex.get(instruction.second)] -= 1;
      }

      equations.push(equation);
    }
  }

  const epsilon = 1e-10;
  const pivotColumns = [];
  let pivotRow = 0;

  for (
    let column = 0;
    column < variableCount && pivotRow < equations.length;
    column += 1
  ) {
    let bestRow = pivotRow;
    for (let row = pivotRow + 1; row < equations.length; row += 1) {
      if (
        Math.abs(equations[row][column]) >
        Math.abs(equations[bestRow][column])
      ) {
        bestRow = row;
      }
    }

    if (Math.abs(equations[bestRow][column]) < epsilon) {
      continue;
    }

    [equations[pivotRow], equations[bestRow]] = [
      equations[bestRow],
      equations[pivotRow],
    ];

    const pivot = equations[pivotRow][column];
    for (let currentColumn = column; currentColumn < variableCount + 2; currentColumn += 1) {
      equations[pivotRow][currentColumn] /= pivot;
    }

    for (let row = pivotRow + 1; row < equations.length; row += 1) {
      const factor = equations[row][column];
      if (Math.abs(factor) < epsilon) {
        continue;
      }

      equations[row][column] = 0;
      for (
        let currentColumn = column + 1;
        currentColumn < variableCount + 2;
        currentColumn += 1
      ) {
        equations[row][currentColumn] -=
          factor * equations[pivotRow][currentColumn];
      }
    }

    pivotColumns.push(column);
    pivotRow += 1;
  }

  for (let row = pivotRow; row < equations.length; row += 1) {
    const hasCoefficients = equations[row]
      .slice(0, variableCount)
      .some((value) => Math.abs(value) >= epsilon);
    const hasResult =
      Math.abs(equations[row][variableCount]) >= epsilon ||
      Math.abs(equations[row][variableCount + 1]) >= epsilon;

    if (!hasCoefficients && hasResult) {
      throw new Error("Location instructions are inconsistent");
    }
  }

  const pivotRowByColumn = new Map(
    pivotColumns.map((column, row) => [column, row]),
  );
  const freeColumns = variables
    .map((_, column) => column)
    .filter((column) => !pivotRowByColumn.has(column));
  const freeColumnIndex = new Map(
    freeColumns.map((column, index) => [column, index]),
  );
  const valuesX = Array(variableCount).fill(0);
  const valuesY = Array(variableCount).fill(0);
  const freeDependencies = Array.from(
    { length: variableCount },
    () => new Float64Array(freeColumns.length),
  );

  for (let index = 0; index < freeColumns.length; index += 1) {
    freeDependencies[freeColumns[index]][index] = 1;
  }

  for (let rowIndex = pivotColumns.length - 1; rowIndex >= 0; rowIndex -= 1) {
    const column = pivotColumns[rowIndex];
    const equation = equations[rowIndex];
    valuesX[column] = equation[variableCount];
    valuesY[column] = equation[variableCount + 1];

    for (let otherColumn = column + 1; otherColumn < variableCount; otherColumn += 1) {
      const coefficient = equation[otherColumn];
      if (Math.abs(coefficient) < epsilon) {
        continue;
      }

      valuesX[column] -= coefficient * valuesX[otherColumn];
      valuesY[column] -= coefficient * valuesY[otherColumn];

      const freeIndex = freeColumnIndex.get(otherColumn);
      if (freeIndex !== undefined) {
        freeDependencies[column][freeIndex] -= coefficient;
      } else {
        for (let index = 0; index < freeColumns.length; index += 1) {
          freeDependencies[column][index] -=
            coefficient * freeDependencies[otherColumn][index];
        }
      }
    }
  }

  const targetIndex = variableIndex.get(target);
  if (targetIndex === undefined) {
    throw new Error(`Unknown location: ${target}`);
  }

  if (freeDependencies[targetIndex].some((value) => Math.abs(value) >= 1e-8)) {
    throw new Error(`Unable to determine coordinates uniquely for location: ${target}`);
  }

  return {
    x: valuesX[targetIndex],
    y: valuesY[targetIndex],
  };
}

/**
 * Finds the coordinates of the requested location.
 *
 * @param {string} input - The raw location instructions.
 * @param {string} [target="X"] - The location name to find.
 * @returns {{x: number, y: number}} The target coordinates.
 */
function solve(input, target = "X") {
  return resolveLocation(parseInstructions(input), target);
}

/**
 * Solves Part 1 by finding the shovel.
 *
 * @param {string} input - The raw location instructions.
 * @returns {{x: number, y: number}} The shovel coordinates.
 */
function solvePart1(input) {
  return solve(input, "SHOVEL");
}

/**
 * Solves Part 2 by finding the X.
 *
 * @param {string} input - The raw location instructions.
 * @returns {{x: number, y: number}} The X coordinates.
 */
function solvePart2(input) {
  return solve(input, "X");
}

if (require.main === module) {
  const inputArgument = process.argv
    .slice(2)
    .find((argument) => !argument.startsWith("--"));
  const inputPath =
    inputArgument ?? path.join(__dirname, "..", "data", "day7.txt");
  const input = fs.readFileSync(inputPath, "utf8");
  const { x, y } = solvePart2(input);
  console.log(`${x},${y}`);
}

module.exports = {
  parseInstructions,
  resolveLocation,
  solveLinearConstraints,
  solvePart1,
  solvePart2,
  solve,
};
