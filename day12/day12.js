const fs = require("node:fs");
const path = require("node:path");

const DIRECTIONS = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];

/**
 * Reads a rectangular grid from a line-oriented schematic.
 *
 * @param {string[]} lines - All schematic lines.
 * @param {number} start - Index to start reading from.
 * @param {RegExp} validRow - Pattern matching valid grid rows.
 * @returns {{grid: string[], nextIndex: number}} The grid and next line index.
 */
function readGrid(lines, start, validRow) {
  let index = start;
  while (index < lines.length && lines[index].trim().length === 0) index += 1;

  const grid = [];
  while (index < lines.length) {
    const row = lines[index].trim();
    if (row.length === 0 || !validRow.test(row)) break;
    grid.push(row);
    index += 1;
  }

  if (grid.length === 0) {
    throw new Error("Room definition is missing a grid");
  }
  return { grid, nextIndex: index };
}

/**
 * Parses and validates recursive and mundane room schematics.
 *
 * @param {string} input - The room definitions.
 * @returns {Map<string, {recursive: string[], mundane: string[]}>} Room types.
 * @throws {Error} Throws if a room definition is incomplete or malformed.
 */
function parseInput(input) {
  const lines = input.split(/\r?\n/);
  const rooms = new Map();
  let index = 0;
  let roomSize = null;

  while (index < lines.length) {
    const match = lines[index].trim().match(/^Room "([^"]+)":$/);
    if (match === null) {
      index += 1;
      continue;
    }

    const name = match[1];
    if (name.length !== 1) {
      throw new Error(`Room names must be one character: ${name}`);
    }
    if (rooms.has(name)) {
      throw new Error(`Duplicate room definition: ${name}`);
    }

    index += 1;
    const recursiveGrid = readGrid(lines, index, /^[A-Za-z0-9]+$/);
    index = recursiveGrid.nextIndex;
    const mundaneGrid = readGrid(lines, index, /^[.#]+$/);
    index = mundaneGrid.nextIndex;

    const size = recursiveGrid.grid.length;
    if (
      size === 0 ||
      recursiveGrid.grid.some((row) => row.length !== size) ||
      mundaneGrid.grid.length !== size ||
      mundaneGrid.grid.some((row) => row.length !== size)
    ) {
      throw new Error(`Room ${name} must have matching square grids`);
    }
    if (roomSize !== null && size !== roomSize) {
      throw new Error("All rooms must have the same dimensions");
    }
    roomSize = size;

    const center = Math.floor(size / 2);
    const boundaryOpenings = [
      mundaneGrid.grid[0].split("").flatMap((tile, column) =>
        tile === "." ? [column] : []
      ),
      mundaneGrid.grid[size - 1].split("").flatMap((tile, column) =>
        tile === "." ? [column] : []
      ),
      mundaneGrid.grid.flatMap((row, rowIndex) =>
        row[0] === "." ? [rowIndex] : []
      ),
      mundaneGrid.grid.flatMap((row, rowIndex) =>
        row[size - 1] === "." ? [rowIndex] : []
      ),
    ];
    for (let side = 0; side < boundaryOpenings.length; side += 1) {
      if (
        boundaryOpenings[side].length !== 1 ||
        boundaryOpenings[side][0] !== center
      ) {
        throw new Error(
          `Room ${name} must have one centered opening on each wall`,
        );
      }
    }
    rooms.set(name, {
      recursive: recursiveGrid.grid,
      mundane: mundaneGrid.grid,
    });
  }

  if (rooms.size === 0) {
    throw new Error("At least one room definition is required");
  }
  if (!rooms.has("T")) {
    throw new Error('The recursive workshop must define room "T"');
  }

  for (const [name, room] of rooms) {
    for (const row of room.recursive) {
      for (const child of row) {
        if (!rooms.has(child)) {
          throw new Error(`Room ${name} references undefined room ${child}`);
        }
      }
    }
  }

  return rooms;
}

/**
 * Finds distances between the four doorways in a mundane room.
 *
 * @param {string[]} grid - A room's floor and wall map.
 * @returns {(bigint|null)[][]} Pairwise shortest doorway distances.
 */
function mundaneDistances(grid) {
  const size = grid.length;
  const center = Math.floor(size / 2);
  const ports = [
    center,
    center * size + size - 1,
    (size - 1) * size + center,
    center * size,
  ];
  const distances = [];

  for (const start of ports) {
    const values = new Array(size * size).fill(-1);
    const queue = [start];
    values[start] = 0;

    for (let cursor = 0; cursor < queue.length; cursor += 1) {
      const position = queue[cursor];
      const row = Math.floor(position / size);
      const column = position % size;
      for (const [rowOffset, columnOffset] of DIRECTIONS) {
        const nextRow = row + rowOffset;
        const nextColumn = column + columnOffset;
        if (
          nextRow < 0 ||
          nextRow >= size ||
          nextColumn < 0 ||
          nextColumn >= size ||
          grid[nextRow][nextColumn] === "#"
        ) {
          continue;
        }

        const next = nextRow * size + nextColumn;
        if (values[next] !== -1) continue;
        values[next] = values[position] + 1;
        queue.push(next);
      }
    }

    distances.push(
      ports.map((port) => values[port] < 0 ? null : BigInt(values[port])),
    );
  }

  return distances;
}

function pushHeap(heap, entry) {
  let index = heap.length;
  heap.push(entry);
  while (index > 0) {
    const parent = Math.floor((index - 1) / 2);
    if (heap[parent].distance <= entry.distance) break;
    heap[index] = heap[parent];
    index = parent;
  }
  heap[index] = entry;
}

function popHeap(heap) {
  const first = heap[0];
  const last = heap.pop();
  if (heap.length === 0) return first;

  let index = 0;
  while (true) {
    const left = index * 2 + 1;
    const right = left + 1;
    if (left >= heap.length) break;
    const child =
      right < heap.length && heap[right].distance < heap[left].distance
        ? right
        : left;
    if (heap[child].distance >= last.distance) break;
    heap[index] = heap[child];
    index = child;
  }
  heap[index] = last;
  return first;
}

/**
 * Finds shortest paths between the parent room's four exterior doorways.
 *
 * @param {{recursive: string[], mundane: string[]}} room - Parent room.
 * @param {Map<string, (bigint|null)[][]>} childDistances - Child room paths.
 * @returns {(bigint|null)[][]} Pairwise shortest doorway distances.
 */
function recursiveDistances(room, childDistances) {
  const size = room.recursive.length;
  const nodeCount = size * size * 4;
  const graph = Array.from({ length: nodeCount }, () => []);
  const addEdge = (left, right, distance) => {
    graph[left].push({ node: right, distance });
    graph[right].push({ node: left, distance });
  };
  const portNode = (cell, port) => cell * 4 + port;

  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) {
      const cell = row * size + column;
      const inner = childDistances.get(room.recursive[row][column]);
      for (let leftPort = 0; leftPort < 4; leftPort += 1) {
        for (let rightPort = leftPort + 1; rightPort < 4; rightPort += 1) {
          const distance = inner[leftPort][rightPort];
          if (distance !== null) {
            addEdge(
              portNode(cell, leftPort),
              portNode(cell, rightPort),
              distance,
            );
          }
        }
      }

      if (column + 1 < size) {
        addEdge(
          portNode(cell, 1),
          portNode(cell + 1, 3),
          1n,
        );
      }
      if (row + 1 < size) {
        addEdge(
          portNode(cell, 2),
          portNode(cell + size, 0),
          1n,
        );
      }
    }
  }

  const center = Math.floor(size / 2);
  const middleRow = center * size;
  const terminals = [
    portNode(center, 0),
    portNode(middleRow + size - 1, 1),
    portNode((size - 1) * size + center, 2),
    portNode(middleRow, 3),
  ];

  return terminals.map((source) => {
    const distances = new Array(nodeCount).fill(null);
    const heap = [{ node: source, distance: 0n }];
    distances[source] = 0n;

    while (heap.length > 0) {
      const current = popHeap(heap);
      if (distances[current.node] !== current.distance) continue;

      for (const edge of graph[current.node]) {
        const candidate = current.distance + edge.distance;
        if (
          distances[edge.node] !== null &&
          distances[edge.node] <= candidate
        ) {
          continue;
        }
        distances[edge.node] = candidate;
        pushHeap(heap, { node: edge.node, distance: candidate });
      }
    }

    return terminals.map((terminal) => distances[terminal]);
  });
}

/**
 * Finds the shortest entrance-to-receiving path after recursive expansion.
 *
 * Expansion count zero means T's recursive map is deployed with mundane rooms.
 *
 * @param {Map<string, {recursive: string[], mundane: string[]}>} rooms - Rooms.
 * @param {number} recursiveExpansions - Additional recursive expansion count.
 * @returns {bigint} The minimum number of steps.
 * @throws {Error} Throws if no route connects the two sides.
 */
function minimumSteps(rooms, recursiveExpansions = 8) {
  if (
    !Number.isInteger(recursiveExpansions) ||
    recursiveExpansions < 0
  ) {
    throw new Error("Recursive expansion count must be a non-negative integer");
  }

  let distances = new Map(
    [...rooms].map(([name, room]) => [name, mundaneDistances(room.mundane)]),
  );
  for (let level = 0; level <= recursiveExpansions; level += 1) {
    const nextDistances = new Map();
    for (const [name, room] of rooms) {
      nextDistances.set(name, recursiveDistances(room, distances));
    }
    distances = nextDistances;
  }

  const result = distances.get("T")[3][1];
  if (result === null) {
    throw new Error("No path connects the workshop entrance to receiving");
  }
  return result;
}

/**
 * Solves Part One for the eight-expansion workshop.
 *
 * @param {string} input - The raw room schematic.
 * @returns {bigint} The minimum number of steps.
 */
function solvePart1(input) {
  return minimumSteps(parseInput(input));
}

/**
 * Solves the default puzzle part.
 *
 * @param {string} input - The raw puzzle input.
 * @returns {bigint} The puzzle result.
 */
function solve(input) {
  return solvePart1(input);
}

if (require.main === module) {
  const inputArgument = process.argv
    .slice(2)
    .find((argument) => !argument.startsWith("--"));
  const inputPath =
    inputArgument ?? path.join(__dirname, "..", "data", "day12.txt");
  const input = fs.readFileSync(inputPath, "utf8");
  console.log(solve(input).toString());
}

module.exports = {
  parseInput,
  mundaneDistances,
  minimumSteps,
  solvePart1,
  solve,
};
