const fs = require("node:fs");
const path = require("node:path");

const DIRECTIONS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

/**
 * Parses blank-line-separated regions and validates their grids.
 *
 * @param {string} input - The raw region data.
 * @returns {string[][][]} The list of rectangular region grids.
 * @throws {Error} Throws if a region is empty or malformed.
 */
function parseInput(input) {
  const regions = input
    .split(/\r?\n[ \t]*\r?\n/)
    .map((block) =>
      block
        .split(/\r?\n/)
        .map((line) => line.trimEnd())
        .filter((line) => line.length > 0),
    )
    .filter((rows) => rows.length > 0)
    .map((rows) => rows.map((row) => [...row]));

  if (regions.length === 0) {
    throw new Error("At least one robot region is required");
  }

  for (const region of regions) {
    const width = region[0].length;
    if (width === 0) {
      throw new Error("Region rows must not be empty");
    }
    for (const row of region) {
      if (row.length !== width) {
        throw new Error("Region rows must be rectangular");
      }
      for (const tile of row) {
        if (!["#", ".", "@", "S"].includes(tile)) {
          throw new Error(`Invalid region tile: ${tile}`);
        }
      }
    }
  }

  return regions;
}

/**
 * Stores the base region, robot starts, shelters, and static distances.
 *
 * @param {string[][]} region - A single validated region.
 * @returns {{
 *   grid: string[][],
 *   height: number,
 *   width: number,
 *   robots: number[],
 *   shelters: number[]
 * }}
 */
function prepareRegion(region) {
  const height = region.length;
  const width = region[0].length;
  const robots = [];
  const shelters = [];

  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      const position = row * width + column;
      if (region[row][column] === "@") robots.push(position);
      if (region[row][column] === "S") shelters.push(position);
    }
  }

  if (robots.length === 0) {
    throw new Error("Region must contain at least one robot");
  }
  if (robots.length !== shelters.length) {
    throw new Error("Each region must contain one shelter per robot");
  }

  return { grid: region, height, width, robots, shelters };
}

/**
 * Builds shortest static-grid distances from every shelter.
 *
 * @param {ReturnType<typeof prepareRegion>} prepared - The prepared region.
 * @returns {Map<number, number[]>} Distances keyed by shelter position.
 */
function buildShelterDistances(prepared) {
  const { grid, height, width, shelters } = prepared;
  const distances = new Map();

  for (const shelter of shelters) {
    const values = new Array(height * width).fill(Infinity);
    const queue = [shelter];
    values[shelter] = 0;

    for (let cursor = 0; cursor < queue.length; cursor += 1) {
      const position = queue[cursor];
      const row = Math.floor(position / width);
      const column = position % width;
      for (const [rowOffset, columnOffset] of DIRECTIONS) {
        const nextRow = row + rowOffset;
        const nextColumn = column + columnOffset;
        if (
          nextRow < 0 ||
          nextRow >= height ||
          nextColumn < 0 ||
          nextColumn >= width
        ) {
          continue;
        }
        if (grid[nextRow][nextColumn] === "#") continue;

        const next = nextRow * width + nextColumn;
        if (values[next] !== Infinity) continue;
        values[next] = values[position] + 1;
        queue.push(next);
      }
    }

    distances.set(shelter, values);
  }

  return distances;
}

/**
 * Computes an exact lower bound using minimum-cost robot/shelter matching.
 * Distances ignore the moving robots, so this remains an admissible heuristic.
 *
 * @param {number[]} robotPositions - Sorted occupied robot positions.
 * @param {number[]} shelters - Shelter positions.
 * @param {Map<number, number[]>} shelterDistances - Static shelter distances.
 * @returns {number} The minimum independent distance.
 */
function matchingLowerBound(robotPositions, shelters, shelterDistances) {
  const robotCount = robotPositions.length;
  const costs = Array.from({ length: robotCount }, () =>
    new Array(robotCount).fill(0),
  );

  for (let robot = 0; robot < robotCount; robot += 1) {
    for (let shelter = 0; shelter < robotCount; shelter += 1) {
      const distance = shelterDistances
        .get(shelters[shelter])[robotPositions[robot]];
      costs[robot][shelter] = Number.isFinite(distance) ? distance : 1e9;
    }
  }

  const u = new Array(robotCount + 1).fill(0);
  const v = new Array(robotCount + 1).fill(0);
  const p = new Array(robotCount + 1).fill(0);
  const way = new Array(robotCount + 1).fill(0);

  for (let i = 1; i <= robotCount; i += 1) {
    p[0] = i;
    let j0 = 0;
    const minv = new Array(robotCount + 1).fill(Infinity);
    const used = new Array(robotCount + 1).fill(false);

    do {
      used[j0] = true;
      const i0 = p[j0];
      let delta = Infinity;
      let j1 = 0;

      for (let j = 1; j <= robotCount; j += 1) {
        if (used[j]) continue;
        const cost = costs[i0 - 1][j - 1] - u[i0] - v[j];
        if (cost < minv[j]) {
          minv[j] = cost;
          way[j] = j0;
        }
        if (minv[j] < delta) {
          delta = minv[j];
          j1 = j;
        }
      }

      for (let j = 0; j <= robotCount; j += 1) {
        if (used[j]) {
          u[p[j]] += delta;
          v[j] -= delta;
        } else {
          minv[j] -= delta;
        }
      }
      j0 = j1;
    } while (p[j0] !== 0);

    do {
      const j1 = way[j0];
      p[j0] = p[j1];
      j0 = j1;
    } while (j0 !== 0);
  }

  const cost = -v[0];
  return Number.isSafeInteger(cost) ? cost : Infinity;
}

/**
 * Finds the minimum instructions needed to place all robots in shelters.
 *
 * @param {string[][]} region - A single region grid.
 * @returns {number} The minimum instruction count.
 * @throws {Error} Throws if no arrangement is possible.
 */
function minimumInstructions(region) {
  const prepared = prepareRegion(region);
  const { grid, height, width, robots, shelters } = prepared;
  const shelterDistances = buildShelterDistances(prepared);
  const shelterSet = new Set(shelters);

  const sortedStart = [...robots].sort((left, right) => left - right);
  const startKey = sortedStart.join(",");
  const heuristicCache = new Map();
  const heuristic = (positions) => {
    const key = positions.join(",");
    if (!heuristicCache.has(key)) {
      heuristicCache.set(
        key,
        matchingLowerBound(positions, shelters, shelterDistances),
      );
    }
    return heuristicCache.get(key);
  };

  const isGoal = (positions) =>
    positions.every((position) => shelterSet.has(position));

  let bound = heuristic(sortedStart);
  while (bound < Infinity) {
    const seenAtCost = new Map();
    let found = null;
    let nextBound = Infinity;

    const search = (positions, cost, path) => {
      const remaining = heuristic(positions);
      const estimate = cost + remaining;
      if (estimate > bound) return estimate;
      if (isGoal(positions)) {
        found = cost;
        return cost;
      }

      const key = positions.join(",");
      const previousCost = seenAtCost.get(key);
      if (previousCost !== undefined && previousCost <= cost) return Infinity;
      seenAtCost.set(key, cost);

      const occupied = new Set(positions);
      const moves = [];
      for (let robot = 0; robot < positions.length; robot += 1) {
        const position = positions[robot];
        const row = Math.floor(position / width);
        const column = position % width;

        for (const [rowOffset, columnOffset] of DIRECTIONS) {
          const nextRow = row + rowOffset;
          const nextColumn = column + columnOffset;
          if (
            nextRow < 0 ||
            nextRow >= height ||
            nextColumn < 0 ||
            nextColumn >= width
          ) {
            continue;
          }
          const next = nextRow * width + nextColumn;
          if (grid[nextRow][nextColumn] === "#") continue;
          if (occupied.has(next) && next !== position) continue;

          const nextPositions = [...positions];
          nextPositions[robot] = next;
          nextPositions.sort((left, right) => left - right);
          if (path.has(nextPositions.join(","))) continue;

          moves.push({
            positions: nextPositions,
            remaining: heuristic(nextPositions),
          });
        }
      }

      moves.sort((left, right) =>
        left.remaining - right.remaining ||
        left.positions.join(",").localeCompare(right.positions.join(",")),
      );

      for (const move of moves) {
        const nextPath = new Set(path);
        nextPath.add(move.positions.join(","));
        const result = search(move.positions, cost + 1, nextPath);
        if (found !== null) return found;
        nextBound = Math.min(nextBound, result);
      }
      return nextBound;
    };

    search(sortedStart, 0, new Set([startKey]));
    if (found !== null) return found;
    if (!Number.isFinite(nextBound)) break;
    bound = nextBound;
  }

  throw new Error("No arrangement places every robot in a distinct shelter");
}

/**
 * Finds the minimum number of broadcast instructions for one region.
 *
 * Every robot attempts to move one step in the broadcast direction. A robot
 * blocked by a crystal or boundary stays put. If multiple moving robots would
 * finish on the same tile, that broadcast state is invalid.
 *
 * @param {string[][]} region - A single region grid.
 * @returns {number} The minimum broadcast instruction count.
 * @throws {Error} Throws if no arrangement is possible.
 */
function minimumBroadcastInstructions(region) {
  const prepared = prepareRegion(region);
  const { grid, height, width, robots, shelters } = prepared;
  const shelterSet = new Set(shelters);
  const start = [...robots].sort((left, right) => left - right);
  const startKey = start.join(",");

  if (start.every((position) => shelterSet.has(position))) return 0;

  const shelterDistances = buildShelterDistances(prepared);
  const heuristicCache = new Map();
  const heuristic = (positions) => {
    const key = positions.join(",");
    if (!heuristicCache.has(key)) {
      const matched = matchingLowerBound(
        positions,
        shelters,
        shelterDistances,
      );
      let maximum = 0;
      for (const position of positions) {
        let nearest = Infinity;
        for (const shelter of shelters) {
          nearest = Math.min(
            nearest,
            shelterDistances.get(shelter)[position],
          );
        }
        maximum = Math.max(maximum, nearest);
      }
      const broadcastAverage = Math.ceil(
        matched / positions.length,
      );
      heuristicCache.set(
        key,
        Math.max(broadcastAverage, maximum),
      );
    }
    return heuristicCache.get(key);
  };

  const heapLess = (left, right) =>
    left.cost + left.remaining < right.cost + right.remaining ||
    (
      left.cost + left.remaining === right.cost + right.remaining &&
      left.cost < right.cost
    );
  const heap = [{
    positions: start,
    key: startKey,
    cost: 0,
    remaining: heuristic(start),
  }];
  const push = (entry) => {
    let index = heap.length;
    heap.push(entry);
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (!heapLess(heap[index], heap[parent])) break;
      [heap[index], heap[parent]] = [heap[parent], heap[index]];
      index = parent;
    }
  };
  const pop = () => {
    const result = heap[0];
    const last = heap.pop();
    if (heap.length === 0) return result;
    heap[0] = last;
    let index = 0;
    while (true) {
      const left = 2 * index + 1;
      const right = left + 1;
      let smallest = index;
      if (left < heap.length && heapLess(heap[left], heap[smallest])) {
        smallest = left;
      }
      if (right < heap.length && heapLess(heap[right], heap[smallest])) {
        smallest = right;
      }
      if (smallest === index) break;
      [heap[index], heap[smallest]] = [heap[smallest], heap[index]];
      index = smallest;
    }
    return result;
  };

  const best = new Map([[startKey, 0]]);

  while (heap.length > 0) {
    const current = pop();
    if (best.get(current.key) !== current.cost) continue;
    if (current.positions.every((position) => shelterSet.has(position))) {
      return current.cost;
    }

    for (const [rowOffset, columnOffset] of DIRECTIONS) {
      const destinations = [];

      for (const position of current.positions) {
        const row = Math.floor(position / width);
        const column = position % width;
        const nextRow = row + rowOffset;
        const nextColumn = column + columnOffset;

        if (
          nextRow < 0 ||
          nextRow >= height ||
          nextColumn < 0 ||
          nextColumn >= width ||
          grid[nextRow][nextColumn] === "#"
        ) {
          destinations.push(position);
          continue;
        }

        destinations.push(nextRow * width + nextColumn);
      }

      destinations.sort((left, right) => left - right);
      const destinationSet = new Set(destinations);
      if (destinationSet.size !== destinations.length) continue;

      const key = destinations.join(",");
      const nextCost = current.cost + 1;
      if (nextCost >= (best.get(key) ?? Infinity)) continue;
      best.set(key, nextCost);
      push({
        positions: destinations,
        key,
        cost: nextCost,
        remaining: heuristic(destinations),
      });
    }
  }

  throw new Error("No broadcast sequence places every robot in a distinct shelter");
}

/**
 * Computes the Part 2 broadcast-mode product.
 *
 * @param {string} input - The raw region data.
 * @returns {number} The product of region minimum broadcast counts.
 */
function solvePart2(input) {
  const regions = parseInput(input);
  return regions
    .map(minimumBroadcastInstructions)
    .reduce((product, value) => product * value, 1);
}

/**
 * Solves the first puzzle part.
 *
 * @param {string} input - The raw region data.
 * @returns {number} The product of each region's minimum instruction count.
 */
function solvePart1(input) {
  const regions = parseInput(input);
  return regions
    .map(minimumInstructions)
    .reduce((product, value) => product * value, 1);
}

/**
 * Solves the default puzzle part.
 *
 * @param {string} input - The raw puzzle input.
 * @returns {number} The puzzle result.
 */
function solve(input) {
  return solvePart2(input);
}

if (require.main === module) {
  const inputArgument = process.argv
    .slice(2)
    .find((argument) => !argument.startsWith("--"));
  const inputPath =
    inputArgument ?? path.join(__dirname, "..", "data", "day10.txt");
  const input = fs.readFileSync(inputPath, "utf8");
  console.log(solve(input));
}

module.exports = {
  parseInput,
  prepareRegion,
  buildShelterDistances,
  matchingLowerBound,
  minimumInstructions,
  minimumBroadcastInstructions,
  solvePart1,
  solvePart2,
  solve,
};
