export const FACE_KEYS = ["U", "R", "F", "D", "L", "B"];

export const CUBE_COLORS = [
  { key: "W", name: "White", face: "U", hex: "#f8fafc", text: "#334155" },
  { key: "R", name: "Red", face: "R", hex: "#ef4444", text: "#ffffff" },
  { key: "G", name: "Green", face: "F", hex: "#16a34a", text: "#ffffff" },
  { key: "Y", name: "Yellow", face: "D", hex: "#facc15", text: "#713f12" },
  { key: "O", name: "Orange", face: "L", hex: "#f97316", text: "#ffffff" },
  { key: "B", name: "Blue", face: "B", hex: "#3b82f6", text: "#ffffff" },
];

export const FACE_NAMES = {
  U: "Top",
  R: "Right",
  F: "Front",
  D: "Bottom",
  L: "Left",
  B: "Back",
};

const COLOR_FOR_FACE = Object.fromEntries(CUBE_COLORS.map((color) => [color.face, color.key]));
const FACE_FOR_COLOR = Object.fromEntries(CUBE_COLORS.map((color) => [color.key, color.face]));

const FACE_GEOMETRY = {
  U: (row, col) => ({ position: [col - 1, 1, row - 1], normal: [0, 1, 0] }),
  R: (row, col) => ({ position: [1, 1 - row, 1 - col], normal: [1, 0, 0] }),
  F: (row, col) => ({ position: [col - 1, 1 - row, 1], normal: [0, 0, 1] }),
  D: (row, col) => ({ position: [col - 1, -1, 1 - row], normal: [0, -1, 0] }),
  L: (row, col) => ({ position: [-1, 1 - row, col - 1], normal: [-1, 0, 0] }),
  B: (row, col) => ({ position: [1 - col, 1 - row, -1], normal: [0, 0, -1] }),
};

const FACE_NORMALS = {
  U: [0, 1, 0], R: [1, 0, 0], F: [0, 0, 1],
  D: [0, -1, 0], L: [-1, 0, 0], B: [0, 0, -1],
};

const vectorKey = (vector) => vector.join(",");
const positionKey = (position) => position.join(",");

const stickerLookup = new Map();
const stickersByPosition = new Map();
for (const face of FACE_KEYS) {
  for (let index = 0; index < 9; index += 1) {
    const row = Math.floor(index / 3);
    const col = index % 3;
    const geometry = FACE_GEOMETRY[face](row, col);
    const sticker = { face, index, ...geometry };
    stickerLookup.set(`${positionKey(sticker.position)}|${vectorKey(sticker.normal)}`, sticker);
    const key = positionKey(sticker.position);
    stickersByPosition.set(key, [...(stickersByPosition.get(key) ?? []), sticker]);
  }
}

export const createSolvedCube = () =>
  Object.fromEntries(FACE_KEYS.map((face) => [face, Array(9).fill(COLOR_FOR_FACE[face])]));

export const createEntryCube = () =>
  Object.fromEntries(FACE_KEYS.map((face) => {
    const squares = Array(9).fill("");
    squares[4] = COLOR_FOR_FACE[face];
    return [face, squares];
  }));

export function parseAlgorithm(text) {
  const normalized = String(text ?? "").trim().replace(/[’′]/g, "'");
  if (!normalized) return { moves: [], error: "Enter a scramble such as R U R' U'." };
  const tokens = normalized.split(/\s+/);
  const moves = [];
  for (const token of tokens) {
    const match = token.match(/^([URFDLB])([2']?)$/i);
    if (!match) return { moves: [], error: `“${token}” is not a supported move. Use U, R, F, D, L or B, with an optional 2 or prime.` };
    const face = match[1].toUpperCase();
    const suffix = match[2];
    moves.push({ face, suffix, token: `${face}${suffix}`, turns: suffix === "2" ? 2 : suffix === "'" ? 3 : 1 });
  }
  return { moves, error: "" };
}

function rotateVector(vector, axis, direction) {
  const [x, y, z] = vector;
  if (axis === 0) return direction > 0 ? [x, z, -y] : [x, -z, y];
  if (axis === 1) return direction > 0 ? [-z, y, x] : [z, y, -x];
  return direction > 0 ? [y, -x, z] : [-y, x, z];
}

export function applyMove(cube, move) {
  const parsed = typeof move === "string" ? parseAlgorithm(move).moves[0] : move;
  if (!parsed) return cube;
  const normal = FACE_NORMALS[parsed.face];
  const axis = normal.findIndex((value) => value !== 0);
  const direction = normal[axis];
  const next = Object.fromEntries(FACE_KEYS.map((face) => [face, Array(9).fill("")]));

  for (const face of FACE_KEYS) {
    for (let index = 0; index < 9; index += 1) {
      const color = cube[face][index];
      const row = Math.floor(index / 3);
      const col = index % 3;
      let { position, normal: stickerNormal } = FACE_GEOMETRY[face](row, col);
      if (position[axis] === direction) {
        for (let turn = 0; turn < parsed.turns; turn += 1) {
          position = rotateVector(position, axis, direction);
          stickerNormal = rotateVector(stickerNormal, axis, direction);
        }
      }
      const target = stickerLookup.get(`${positionKey(position)}|${vectorKey(stickerNormal)}`);
      next[target.face][target.index] = color;
    }
  }
  return next;
}

export function applyMoves(cube, moves) {
  return moves.reduce((state, move) => applyMove(state, move), cube);
}

export function invertMoves(moves) {
  return [...moves].reverse().map((move) => ({
    face: move.face,
    suffix: move.suffix === "2" ? "2" : move.suffix === "'" ? "" : "'",
    token: `${move.face}${move.suffix === "2" ? "2" : move.suffix === "'" ? "" : "'"}`,
    turns: move.suffix === "2" ? 2 : move.suffix === "'" ? 1 : 3,
  }));
}

export function randomScramble(length = 20) {
  const faces = ["U", "D", "R", "L", "F", "B"];
  const suffixes = ["", "'", "2"];
  const moves = [];
  while (moves.length < length) {
    const face = faces[Math.floor(Math.random() * faces.length)];
    if (moves.at(-1)?.face === face) continue;
    const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
    moves.push({ face, suffix, token: `${face}${suffix}`, turns: suffix === "2" ? 2 : suffix === "'" ? 3 : 1 });
  }
  return moves;
}

export function toCubeJsFacelets(cube) {
  return FACE_KEYS.map((face) => cube[face].map((color) => FACE_FOR_COLOR[color] ?? "?").join("")).join("");
}

function slotKey(position) {
  return positionKey(position);
}

function piecesAtPositions(positions) {
  return positions.map((position) => stickersByPosition.get(slotKey(position)) ?? []);
}

const CORNER_POSITIONS = [
  [-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1],
  [-1, -1, 1], [1, -1, 1], [1, -1, -1], [-1, -1, -1],
];
const EDGE_POSITIONS = [
  [0, 1, 1], [1, 1, 0], [0, 1, -1], [-1, 1, 0],
  [0, -1, 1], [1, -1, 0], [0, -1, -1], [-1, -1, 0],
  [1, 0, 1], [1, 0, -1], [-1, 0, -1], [-1, 0, 1],
];

const CORNER_PIECES = ["UFR", "UFL", "ULB", "UBR", "DFR", "DLF", "DBL", "DRB"];
const EDGE_PIECES = ["UR", "UF", "UL", "UB", "DR", "DF", "DL", "DB", "FR", "FL", "BL", "BR"];
const sortedKey = (faces) => [...faces].sort().join("");

export function validateCube(cube) {
  const counts = Object.fromEntries(CUBE_COLORS.map(({ key }) => [key, 0]));
  for (const face of FACE_KEYS) {
    for (const color of cube[face]) {
      if (color in counts) counts[color] += 1;
    }
  }
  const countErrors = CUBE_COLORS
    .filter(({ key }) => counts[key] !== 9)
    .map(({ key, name }) => `${name} has ${counts[key]} stickers; a 3×3 cube needs nine.`);
  if (countErrors.length) return { valid: false, errors: countErrors, counts };

  const centersCorrect = FACE_KEYS.every((face) => cube[face][4] === COLOR_FOR_FACE[face]);
  if (!centersCorrect) {
    return { valid: false, errors: ["Keep the center colors in the standard layout: white on top, green in front, red on the right."], counts };
  }

  const pieceErrors = [];
  const checkPieces = (positions, legalPieces, pieceName) => {
    const legal = new Set(legalPieces.map(sortedKey));
    const seen = new Set();
    for (const [index, stickers] of piecesAtPositions(positions).entries()) {
      const colorFaces = stickers.map((sticker) => FACE_FOR_COLOR[cube[sticker.face][sticker.index]]);
      const key = sortedKey(colorFaces);
      if (colorFaces.length !== (pieceName === "corner" ? 3 : 2) || !legal.has(key)) {
        pieceErrors.push(`The ${pieceName} at position ${index + 1} has a color combination that does not exist on a standard cube.`);
      } else if (seen.has(key)) {
        pieceErrors.push(`The ${pieceName} with colors ${key} appears more than once; check the entered stickers.`);
      }
      seen.add(key);
    }
  };
  checkPieces(CORNER_POSITIONS, CORNER_PIECES, "corner");
  checkPieces(EDGE_POSITIONS, EDGE_PIECES, "edge");
  return { valid: pieceErrors.length === 0, errors: pieceErrors, counts };
}

export function describeMove(move) {
  const suffix = move.suffix ?? (move.token?.endsWith("2") ? "2" : move.token?.endsWith("'") ? "'" : "");
  const instructions = {
    U: ["Turn the top layer to the left", "Turn the top layer to the right"],
    D: ["Turn the bottom layer to the right", "Turn the bottom layer to the left"],
    R: ["Turn the right side up, away from you", "Turn the right side down, toward you"],
    L: ["Turn the left side down, toward you", "Turn the left side up, away from you"],
    F: ["Turn the front face clockwise", "Turn the front face anticlockwise"],
    B: ["Turn the back face anticlockwise", "Turn the back face clockwise"],
  };
  if (suffix === "2") return `Turn the ${FACE_NAMES[move.face].toLowerCase()} face half a turn`;
  return instructions[move.face]?.[suffix === "'" ? 1 : 0] ?? `Turn the ${FACE_NAMES[move.face].toLowerCase()} face`;
}
