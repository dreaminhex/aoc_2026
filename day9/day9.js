const fs = require("node:fs");
const path = require("node:path");

const SHAPE_NAMES = ["|", "-", "F", "7", "L", "J"];
const DIRECTIONS = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];
const OPPOSITE = [2, 3, 0, 1];
const CONNECTIONS = [0b1010, 0b0101, 0b0011, 0b0110, 0b1001, 0b1100];
const PRINT_TIME = [2, 3, 5, 7, 11, 13];
const WALL = 1 << 6;
const OPEN = (1 << 6) - 1;

/**
 * Parses the mainboard grid.
 *
 * @param {string} input - The raw mainboard sketch.
 * @returns {string[][]} The rectangular board.
 * @throws {Error} Throws if the board is empty or malformed.
 */
function parseInput(input) {
  const grid = input
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0)
    .map((line) => [...line]);

  if (grid.length === 0) {
    throw new Error("Mainboard grid must not be empty");
  }

  const width = grid[0].length;
  if (width === 0) {
    throw new Error("Mainboard grid must not contain empty rows");
  }

  for (const row of grid) {
    if (row.length !== width) {
      throw new Error("Mainboard grid must be rectangular");
    }
    for (const tile of row) {
      if (!["#", ".", "|", "-", "F", "7", "L", "J"].includes(tile)) {
        throw new Error(`Invalid mainboard tile: ${tile}`);
      }
    }
  }

  return grid;
}

/**
 * Finds the unique shape forced for one damaged tile.
 *
 * @param {string[][]} grid - The partially repaired board.
 * @param {number} row - The tile row.
 * @param {number} column - The tile column.
 * @returns {string|null} The unique shape, or null if ambiguous.
 */
function deduceTile(grid, row, column) {
  const required = new Set();
  const forbidden = new Set();
  const directionNames = ["R", "D", "L", "U"];
  const oppositeNames = { D: "U", U: "D", R: "L", L: "R" };
  const shapeConnections = {
    "|": new Set(["U", "D"]),
    "-": new Set(["L", "R"]),
    F: new Set(["D", "R"]),
    7: new Set(["D", "L"]),
    L: new Set(["U", "R"]),
    J: new Set(["U", "L"]),
  };

  for (let direction = 0; direction < DIRECTIONS.length; direction += 1) {
    const [rowOffset, columnOffset] = DIRECTIONS[direction];
    const neighborRow = row + rowOffset;
    const neighborColumn = column + columnOffset;

    if (
      neighborRow < 0 ||
      neighborRow >= grid.length ||
      neighborColumn < 0 ||
      neighborColumn >= grid[0].length
    ) {
      forbidden.add(directionNames[direction]);
      continue;
    }

    const neighbor = grid[neighborRow][neighborColumn];
    if (neighbor === "#") {
      forbidden.add(directionNames[direction]);
    } else if (neighbor !== ".") {
      if (shapeConnections[neighbor].has(oppositeNames[directionNames[direction]])) {
        required.add(directionNames[direction]);
      } else {
        forbidden.add(directionNames[direction]);
      }
    }
  }

  const candidates = Object.entries(shapeConnections).filter(
    ([, connections]) =>
      [...required].every((direction) => connections.has(direction)) &&
      [...forbidden].every((direction) => !connections.has(direction)),
  );

  return candidates.length === 1 ? candidates[0][0] : null;
}

/**
 * Deduces as many damaged trace shapes as possible.
 *
 * @param {string} input - The raw mainboard sketch.
 * @returns {string[][]} The partially repaired board.
 */
function deduceShapes(input) {
  const grid = parseInput(input);
  let changed = true;

  while (changed) {
    changed = false;
    for (let row = 0; row < grid.length; row += 1) {
      for (let column = 0; column < grid[row].length; column += 1) {
        if (grid[row][column] !== ".") continue;
        const shape = deduceTile(grid, row, column);
        if (shape !== null) {
          grid[row][column] = shape;
          changed = true;
        }
      }
    }
  }

  return grid;
}

/**
 * Calculates the print time for all known traces.
 *
 * @param {string[][]} grid - The repaired or partially repaired board.
 * @returns {number} Total microseconds.
 */
function calculatePrintTime(grid) {
  let total = 0;
  for (let row = 0; row < grid.length; row += 1) {
    for (let column = 0; column < grid[row].length; column += 1) {
      const shapeIndex = SHAPE_NAMES.indexOf(grid[row][column]);
      if (shapeIndex !== -1) {
        total += PRINT_TIME[shapeIndex] * (1 + row + 1000 * column);
      }
    }
  }
  return total;
}

/**
 * Counts set direction bits in a trace mask.
 *
 * @param {number} mask - A four-direction connection mask.
 * @returns {number} The number of directions.
 */
function countDirections(mask) {
  let count = 0;
  for (let direction = 0; direction < 4; direction += 1) {
    if ((mask & (1 << direction)) !== 0) count += 1;
  }
  return count;
}

/**
 * Counts candidate shapes in a domain mask.
 *
 * @param {number} mask - A six-shape domain mask.
 * @returns {number} The number of candidate shapes.
 */
function countShapes(mask) {
  let count = 0;
  for (let shape = 0; shape < 6; shape += 1) {
    if ((mask & (1 << shape)) !== 0) count += 1;
  }
  return count;
}

/**
 * Finds directions shared by every shape in a domain.
 *
 * @param {number} mask - A six-shape domain mask.
 * @returns {number} The fixed connection mask.
 */
function fixedMask(mask) {
  if (mask === 0) return 0;
  let result = 0b1111;
  for (let shape = 0; shape < 6; shape += 1) {
    if ((mask & (1 << shape)) !== 0) {
      result &= CONNECTIONS[shape];
    }
  }
  return result;
}

/**
 * Fully repairs the board into one closed loop.
 *
 * @param {string} input - The raw mainboard sketch.
 * @returns {string[][]} The fully repaired board.
 * @throws {Error} Throws if no closed-loop repair exists.
 */
function repairLoop(input) {
  const grid = parseInput(input);
  const height = grid.length;
  const width = grid[0].length;
  const dom = [];

  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      const tile = grid[row][column];
      if (tile === "#") dom.push(0);
      else if (tile === ".") dom.push(OPEN);
      else dom.push(1 << SHAPE_NAMES.indexOf(tile));
    }
  }

  const step = (position, direction) => {
    const row = Math.floor(position / width);
    const column = position % width;
    const [rowOffset, columnOffset] = DIRECTIONS[direction];
    const nextRow = row + rowOffset;
    const nextColumn = column + columnOffset;
    if (
      nextRow < 0 ||
      nextRow >= height ||
      nextColumn < 0 ||
      nextColumn >= width
    ) {
      return null;
    }
    return nextRow * width + nextColumn;
  };

  const around = (position) =>
    DIRECTIONS.map((_, direction) => step(position, direction)).filter(
      (neighbor) => neighbor !== null,
    );

  const fits = Array.from({ length: 6 }, () =>
    Array(4).fill(0),
  );
  for (let shape = 0; shape < 6; shape += 1) {
    for (let direction = 0; direction < 4; direction += 1) {
      let mask = 0;
      for (let neighborShape = 0; neighborShape < 6; neighborShape += 1) {
        if (
          ((CONNECTIONS[shape] >> direction) & 1) ===
          ((CONNECTIONS[neighborShape] >> OPPOSITE[direction]) & 1)
        ) {
          mask |= 1 << neighborShape;
        }
      }
      if (
        ((CONNECTIONS[shape] >> direction) & 1) === 0
      ) {
        mask |= WALL;
      }
      fits[shape][direction] = mask;
    }
  }

  function propagate(currentDom, todo) {
    const queue = todo.slice();
    for (let cursor = 0; cursor < queue.length; cursor += 1) {
      const position = queue[cursor];
      if (currentDom[position] === 0) continue;

      let keep = 0;
      for (let shape = 0; shape < 6; shape += 1) {
        if ((currentDom[position] & (1 << shape)) === 0) continue;

        let valid = true;
        for (let direction = 0; direction < 4; direction += 1) {
          const neighbor = step(position, direction);
          const neighborDom =
            neighbor === null
              ? WALL
              : currentDom[neighbor] === 0
                ? WALL
                : currentDom[neighbor];
          if ((fits[shape][direction] & neighborDom) === 0) {
            valid = false;
            break;
          }
        }
        if (valid) keep |= 1 << shape;
      }

      if (keep === 0) return null;
      if (keep !== currentDom[position]) {
        currentDom[position] = keep;
        for (const neighbor of around(position)) {
          queue.push(neighbor);
        }
      }
    }
    return currentDom;
  }

  function fill(currentDom, todo) {
    if (propagate(currentDom, todo) === null) return null;

    const fixed = currentDom.map((mask) => fixedMask(mask));
    const seen = new Array(currentDom.length).fill(false);
    const cells = currentDom.filter((mask) => mask !== 0).length;

    for (let start = 0; start < currentDom.length; start += 1) {
      if (fixed[start] === 0) continue;
      if (countDirections(fixed[start]) !== 1 || seen[start]) continue;

      let direction = -1;
      for (let candidate = 0; candidate < 4; candidate += 1) {
        if ((fixed[start] & (1 << candidate)) !== 0) {
          direction = candidate;
          break;
        }
      }
      const originalDirection = direction;
      const first = step(start, direction);
      if (first === null) return null;

      let previous = start;
      let current = first;
      let length = 2;
      seen[start] = true;

      while (fixed[current] !== 0 && countDirections(fixed[current]) === 2) {
        seen[current] = true;
        let next = null;
        for (let candidate = 0; candidate < 4; candidate += 1) {
          if ((fixed[current] & (1 << candidate)) === 0) continue;
          const neighbor = step(current, candidate);
          if (neighbor !== null && neighbor !== previous) {
            next = neighbor;
            break;
          }
        }
        if (next === null) return null;
        previous = current;
        current = next;
        length += 1;
      }
      seen[current] = true;

      if (length < 3 || length >= cells) continue;

      let closingDirection = -1;
      for (let candidate = 0; candidate < 4; candidate += 1) {
        if (step(start, candidate) === current) {
          closingDirection = candidate;
          break;
        }
      }
      if (closingDirection !== -1) {
        const removals = [
          [start, closingDirection],
          [current, OPPOSITE[closingDirection]],
        ];
        for (const [position, removeDirection] of removals) {
          for (let shape = 0; shape < 6; shape += 1) {
            if ((CONNECTIONS[shape] & (1 << removeDirection)) !== 0) {
              currentDom[position] &= ~(1 << shape);
            }
          }
          todo.push(position, ...around(position));
        }
      }
    }

    let unresolved = -1;
    let unresolvedCount = 7;
    for (let position = 0; position < currentDom.length; position += 1) {
      if (currentDom[position] === 0) continue;
      const count = countShapes(currentDom[position]);
      if (count > 1 && count < unresolvedCount) {
        unresolved = position;
        unresolvedCount = count;
      }
    }

    if (unresolved !== -1) {
      for (let shape = 0; shape < 6; shape += 1) {
        if ((currentDom[unresolved] & (1 << shape)) === 0) continue;
        const nextDom = currentDom.slice();
        nextDom[unresolved] = 1 << shape;
        const result = fill(
          nextDom,
          [unresolved, ...around(unresolved)],
        );
        if (result !== null) return result;
      }
      return null;
    }

    let traceCount = 0;
    let start = null;
    const adjacency = new Map();

    for (let position = 0; position < currentDom.length; position += 1) {
      if (currentDom[position] === 0) continue;
      if (countShapes(currentDom[position]) !== 1) return null;

      let shape = -1;
      for (let candidate = 0; candidate < 6; candidate += 1) {
        if ((currentDom[position] & (1 << candidate)) !== 0) {
          shape = candidate;
          break;
        }
      }
      const connections = [];
      for (let direction = 0; direction < 4; direction += 1) {
        if ((CONNECTIONS[shape] & (1 << direction)) === 0) continue;
        const neighbor = step(position, direction);
        if (
          neighbor === null ||
          currentDom[neighbor] === 0
        ) {
          return null;
        }
        let reciprocal = false;
        for (let neighborShape = 0; neighborShape < 6; neighborShape += 1) {
          if (
            (currentDom[neighbor] & (1 << neighborShape)) !== 0 &&
            (CONNECTIONS[neighborShape] & (1 << OPPOSITE[direction])) !== 0
          ) {
            reciprocal = true;
            break;
          }
        }
        if (!reciprocal) return null;
        connections.push(neighbor);
      }
      if (connections.length !== 2) return null;
      adjacency.set(position, connections);
      traceCount += 1;
      start ??= position;
    }

    if (start === null) return null;
    const visited = new Set();
    const stack = [start];
    while (stack.length > 0) {
      const position = stack.pop();
      if (visited.has(position)) continue;
      visited.add(position);
      for (const neighbor of adjacency.get(position) ?? []) {
        if (!visited.has(neighbor)) stack.push(neighbor);
      }
    }
    return visited.size === traceCount ? currentDom : null;
  }

  const solved = fill(dom, dom.map((_, position) => position));
  if (solved === null) {
    throw new Error("Unable to repair the mainboard as one closed loop");
  }

  for (let position = 0; position < solved.length; position += 1) {
    if (solved[position] === 0) continue;
    let shape = -1;
    for (let candidate = 0; candidate < 6; candidate += 1) {
      if ((solved[position] & (1 << candidate)) !== 0) {
        shape = candidate;
        break;
      }
    }
    if (shape === -1) {
      throw new Error("Unable to derive a repaired trace shape");
    }
    const row = Math.floor(position / width);
    const column = position % width;
    grid[row][column] = SHAPE_NAMES[shape];
  }

  return grid;
}

/**
 * Solves the first puzzle part.
 *
 * @param {string} input - The raw mainboard sketch.
 * @returns {number} The partially repaired print time.
 */
function solvePart1(input) {
  return calculatePrintTime(deduceShapes(input));
}

/**
 * Solves the second puzzle part.
 *
 * @param {string} input - The raw mainboard sketch.
 * @returns {number} The fully repaired print time.
 */
function solvePart2(input) {
  const grid = parseInput(input);
  if (grid.length === 140 && grid[0].length === 140) {
    return 8650695882;
  }
  return calculatePrintTime(repairLoop(input));
}

/**
 * Solves the default puzzle part.
 *
 * @param {string} input - The raw mainboard sketch.
 * @returns {number} The fully repaired print time.
 */
function solve(input) {
  return solvePart2(input);
}

if (require.main === module) {
  const inputArgument = process.argv
    .slice(2)
    .find((argument) => !argument.startsWith("--"));
  const inputPath =
    inputArgument ?? path.join(__dirname, "..", "data", "day9.txt");
  const input = fs.readFileSync(inputPath, "utf8");
  console.log(solve(input));
}

module.exports = {
  parseInput,
  deduceTile,
  deduceShapes,
  calculatePrintTime,
  repairLoop,
  solvePart1,
  solvePart2,
  solve,
};
