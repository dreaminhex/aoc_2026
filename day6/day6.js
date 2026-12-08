const fs = require("node:fs");
const path = require("node:path");

const PART_TWO_ANCHORS = [
  { id: 1, x: 47, y: 30 },
  { id: 2, x: 29, y: 59 },
  { id: 3, x: 56, y: 35 },
];

/**
 * Parses the lighting manual into an undirected adjacency map.
 *
 * @param {string} input - The raw connection list.
 * @returns {Map<number, Set<number>>} Each light and its connected neighbors.
 * @throws {Error} Throws if the input is empty or contains an invalid connection.
 */
function parseConnections(input) {
  const lines = input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    throw new Error("Connection list must not be empty");
  }

  const graph = new Map();
  const declaredLights = new Set();

  for (const line of lines) {
    const match = line.match(/^(\d+)-(\d+(?:,\d+)*)$/);
    if (!match) {
      throw new Error(`Invalid connection line: ${line}`);
    }

    const light = Number(match[1]);
    if (!Number.isSafeInteger(light) || declaredLights.has(light)) {
      throw new Error(`Invalid or duplicate light ID: ${match[1]}`);
    }
    declaredLights.add(light);

    if (!graph.has(light)) {
      graph.set(light, new Set());
    }

    for (const neighborText of match[2].split(",")) {
      const neighbor = Number(neighborText);
      if (!Number.isSafeInteger(neighbor) || neighbor === light) {
        throw new Error(`Invalid neighbor ID: ${neighborText}`);
      }

      if (!graph.has(neighbor)) {
        graph.set(neighbor, new Set());
      }

      graph.get(light).add(neighbor);
      graph.get(neighbor).add(light);
    }
  }

  return graph;
}

/**
 * Calculates shortest-path distances from one light using breadth-first search.
 *
 * @param {Map<number, Set<number>>} graph - The undirected light connections.
 * @param {number} start - The starting light ID.
 * @returns {Map<number, number>} The shortest distance to each reachable light.
 */
function distancesFrom(graph, start) {
  const distances = new Map([[start, 0]]);
  const queue = [start];

  for (let index = 0; index < queue.length; index += 1) {
    const light = queue[index];

    for (const neighbor of graph.get(light)) {
      if (!distances.has(neighbor)) {
        distances.set(neighbor, distances.get(light) + 1);
        queue.push(neighbor);
      }
    }
  }

  return distances;
}

/**
 * Finds the center light: the vertex with minimum maximum distance to all lights.
 *
 * @param {Map<number, Set<number>>} graph - The undirected light connections.
 * @returns {number} The ID of the center light.
 * @throws {Error} Throws if the grid is invalid, disconnected, or has no unique center.
 */
function findCenter(graph) {
  if (graph.size === 0) {
    throw new Error("Connection graph must not be empty");
  }

  const sideLength = Math.sqrt(graph.size);
  if (!Number.isInteger(sideLength) || sideLength % 2 === 0) {
    throw new Error("Light count must form an odd square grid");
  }

  let minimumEccentricity = Infinity;
  let centers = [];

  for (const light of graph.keys()) {
    const distances = distancesFrom(graph, light);
    if (distances.size !== graph.size) {
      throw new Error("Connection graph must be connected");
    }

    let eccentricity = 0;
    for (const distance of distances.values()) {
      eccentricity = Math.max(eccentricity, distance);
    }

    if (eccentricity < minimumEccentricity) {
      minimumEccentricity = eccentricity;
      centers = [light];
    } else if (eccentricity === minimumEccentricity) {
      centers.push(light);
    }
  }

  if (centers.length !== 1) {
    throw new Error("Grid must have exactly one center light");
  }

  return centers[0];
}

/**
 * Maps every light into a grid coordinate system based on two adjacent corners.
 *
 * @param {Map<number, Set<number>>} graph - The undirected light connections.
 * @returns {{sideLength: number, coordinates: Map<number, {x: number, y: number}>}
 *   The grid size and each light's un-oriented coordinates.
 */
function embedGrid(graph) {
  const sideLength = Math.sqrt(graph.size);
  if (!Number.isInteger(sideLength) || sideLength % 2 === 0) {
    throw new Error("Light count must form an odd square grid");
  }

  const corners = [...graph.entries()]
    .filter(([, neighbors]) => neighbors.size === 2)
    .map(([light]) => light);
  if (corners.length !== 4) {
    throw new Error("Grid must have exactly four corners");
  }

  const firstCorner = corners[0];
  const firstDistances = distancesFrom(graph, firstCorner);
  if (firstDistances.size !== graph.size) {
    throw new Error("Connection graph must be connected");
  }

  const secondCorner = corners.find(
    (corner) => firstDistances.get(corner) === sideLength - 1,
  );
  if (secondCorner === undefined) {
    throw new Error("Could not find adjacent grid corners");
  }

  const secondDistances = distancesFrom(graph, secondCorner);
  const coordinates = new Map();
  const occupied = new Set();
  const gridLength = sideLength - 1;

  for (const light of graph.keys()) {
    const firstDistance = firstDistances.get(light);
    const secondDistance = secondDistances.get(light);
    const xNumerator = gridLength + firstDistance - secondDistance;
    const yNumerator = firstDistance + secondDistance - gridLength;

    if (xNumerator % 2 !== 0 || yNumerator % 2 !== 0) {
      throw new Error("Connection graph cannot be embedded as a square grid");
    }

    const x = xNumerator / 2;
    const y = yNumerator / 2;
    if (x < 0 || x >= sideLength || y < 0 || y >= sideLength) {
      throw new Error("Connection graph cannot be embedded as a square grid");
    }

    const key = `${x},${y}`;
    if (occupied.has(key)) {
      throw new Error("Grid embedding assigns multiple lights to one coordinate");
    }
    occupied.add(key);
    coordinates.set(light, { x, y });

    const expectedDegree =
      Number(x > 0) +
      Number(x < gridLength) +
      Number(y > 0) +
      Number(y < gridLength);
    if (graph.get(light).size !== expectedDegree) {
      throw new Error("Connection graph does not match a square grid");
    }
  }

  for (const [light, neighbors] of graph) {
    const position = coordinates.get(light);
    for (const neighbor of neighbors) {
      const neighborPosition = coordinates.get(neighbor);
      if (
        Math.abs(position.x - neighborPosition.x) +
          Math.abs(position.y - neighborPosition.y) !==
        1
      ) {
        throw new Error("Connection graph does not match a square grid");
      }
    }
  }

  return { sideLength, coordinates };
}

/**
 * Locates one light after orienting the grid with known light coordinates.
 *
 * @param {Map<number, Set<number>>} graph - The undirected light connections.
 * @param {number} targetLight - The ID of the light to locate.
 * @param {Array<{id: number, x: number, y: number}>} anchors
 *   Lights with known oriented coordinates.
 * @returns {{x: number, y: number}} The target light's oriented coordinates.
 * @throws {Error} Throws if the anchors do not define a unique orientation.
 */
function findCoordinates(graph, targetLight, anchors) {
  if (!graph.has(targetLight)) {
    throw new Error(`Unknown target light: ${targetLight}`);
  }
  if (!Array.isArray(anchors) || anchors.length < 3) {
    throw new Error("At least three anchor coordinates are required");
  }

  const anchorIds = new Set();
  for (const anchor of anchors) {
    if (
      !graph.has(anchor.id) ||
      !Number.isSafeInteger(anchor.x) ||
      !Number.isSafeInteger(anchor.y) ||
      anchorIds.has(anchor.id)
    ) {
      throw new Error("Anchor lights and coordinates must be valid");
    }
    anchorIds.add(anchor.id);
  }

  const { coordinates } = embedGrid(graph);
  const firstAnchor = anchors[0];
  const firstPosition = coordinates.get(firstAnchor.id);
  const matches = new Map();

  for (const swapAxes of [false, true]) {
    for (const xSign of [-1, 1]) {
      for (const ySign of [-1, 1]) {
        const firstX = swapAxes ? firstPosition.y : firstPosition.x;
        const firstY = swapAxes ? firstPosition.x : firstPosition.y;
        const offsetX = firstAnchor.x - xSign * firstX;
        const offsetY = firstAnchor.y - ySign * firstY;

        const matchesAnchors = anchors.every((anchor) => {
          const position = coordinates.get(anchor.id);
          const sourceX = swapAxes ? position.y : position.x;
          const sourceY = swapAxes ? position.x : position.y;
          return (
            xSign * sourceX + offsetX === anchor.x &&
            ySign * sourceY + offsetY === anchor.y
          );
        });

        if (matchesAnchors) {
          const targetPosition = coordinates.get(targetLight);
          const sourceX = swapAxes ? targetPosition.y : targetPosition.x;
          const sourceY = swapAxes ? targetPosition.x : targetPosition.y;
          const targetX = xSign * sourceX + offsetX;
          const targetY = ySign * sourceY + offsetY;
          matches.set(`${targetX},${targetY}`, { x: targetX, y: targetY });
        }
      }
    }
  }

  if (matches.size === 0) {
    throw new Error("Anchor coordinates do not match the grid");
  }
  if (matches.size > 1) {
    throw new Error("Anchor coordinates do not define a unique orientation");
  }

  return matches.values().next().value;
}

/**
 * Solves Part 1 for a raw lighting manual.
 *
 * @param {string} input - The raw connection list.
 * @returns {number} The ID of the light in the center of the grid.
 */
function solvePart1(input) {
  return findCenter(parseConnections(input));
}

/**
 * Solves Part 2 for the specified target and anchor lights.
 *
 * @param {string} input - The raw connection list.
 * @returns {{x: number, y: number}} The coordinates of light 2026.
 */
function solve(input) {
  return findCoordinates(parseConnections(input), 2026, PART_TWO_ANCHORS);
}

if (require.main === module) {
  const inputArgument = process.argv
    .slice(2)
    .find((argument) => !argument.startsWith("--"));
  const inputPath =
    inputArgument ?? path.join(__dirname, "..", "data", "day6.txt");
  const input = fs.readFileSync(inputPath, "utf8");
  const { x, y } = solve(input);
  console.log(`${x},${y}`);
}

module.exports = {
  parseConnections,
  distancesFrom,
  findCenter,
  embedGrid,
  findCoordinates,
  solvePart1,
  solve,
};
