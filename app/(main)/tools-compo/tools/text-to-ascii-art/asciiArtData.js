export const ASCII_FONTS = [
  { id: "standard", name: "Standard", description: "A clean, balanced 5 × 7 letter grid.", previewGlyph: "#" },
  { id: "block", name: "Block", description: "A heavier stroke for bold headings.", previewGlyph: "█" },
  { id: "banner", name: "Banner", description: "Wide, poster-like lettering with extra height.", previewGlyph: "@" },
  { id: "slant", name: "Slant", description: "Forward-leaning text with a terminal feel.", previewGlyph: "/" },
  { id: "mini", name: "Mini", description: "A compact 3 × 4 pattern for tight spaces.", previewGlyph: "." },
];

const GLYPH_PATTERNS = {
  A: "01110/10001/10001/11111/10001/10001/10001",
  B: "11110/10001/10001/11110/10001/10001/11110",
  C: "01111/10000/10000/10000/10000/10000/01111",
  D: "11110/10001/10001/10001/10001/10001/11110",
  E: "11111/10000/10000/11110/10000/10000/11111",
  F: "11111/10000/10000/11110/10000/10000/10000",
  G: "01111/10000/10000/10111/10001/10001/01111",
  H: "10001/10001/10001/11111/10001/10001/10001",
  I: "11111/00100/00100/00100/00100/00100/11111",
  J: "00111/00010/00010/00010/10010/10010/01100",
  K: "10001/10010/10100/11000/10100/10010/10001",
  L: "10000/10000/10000/10000/10000/10000/11111",
  M: "10001/11011/10101/10101/10001/10001/10001",
  N: "10001/11001/10101/10011/10001/10001/10001",
  O: "01110/10001/10001/10001/10001/10001/01110",
  P: "11110/10001/10001/11110/10000/10000/10000",
  Q: "01110/10001/10001/10001/10101/10010/01101",
  R: "11110/10001/10001/11110/10100/10010/10001",
  S: "01111/10000/10000/01110/00001/00001/11110",
  T: "11111/00100/00100/00100/00100/00100/00100",
  U: "10001/10001/10001/10001/10001/10001/01110",
  V: "10001/10001/10001/10001/10001/01010/00100",
  W: "10001/10001/10001/10101/10101/10101/01010",
  X: "10001/10001/01010/00100/01010/10001/10001",
  Y: "10001/10001/01010/00100/00100/00100/00100",
  Z: "11111/00001/00010/00100/01000/10000/11111",
  0: "01110/10001/10011/10101/11001/10001/01110",
  1: "00100/01100/00100/00100/00100/00100/01110",
  2: "01110/10001/00001/00010/00100/01000/11111",
  3: "11110/00001/00001/01110/00001/00001/11110",
  4: "00010/00110/01010/10010/11111/00010/00010",
  5: "11111/10000/10000/11110/00001/00001/11110",
  6: "01110/10000/10000/11110/10001/10001/01110",
  7: "11111/00001/00010/00100/01000/01000/01000",
  8: "01110/10001/10001/01110/10001/10001/01110",
  9: "01110/10001/10001/01111/00001/00001/01110",
  ".": "00000/00000/00000/00000/00000/00110/00110",
  ",": "00000/00000/00000/00000/00110/00110/00100",
  "!": "00100/00100/00100/00100/00100/00000/00100",
  "?": "01110/10001/00001/00010/00100/00000/00100",
  "-": "00000/00000/00000/11111/00000/00000/00000",
  "_": "00000/00000/00000/00000/00000/00000/11111",
  ":": "00000/00110/00110/00000/00110/00110/00000",
  ";": "00000/00110/00110/00000/00110/00110/00100",
  "'": "00100/00100/00010/00000/00000/00000/00000",
  "\"": "01010/01010/00100/00000/00000/00000/00000",
  "(": "00010/00100/01000/01000/01000/00100/00010",
  ")": "01000/00100/00010/00010/00010/00100/01000",
  "[": "01110/01000/01000/01000/01000/01000/01110",
  "]": "01110/00010/00010/00010/00010/00010/01110",
  "+": "00000/00100/00100/11111/00100/00100/00000",
  "=": "00000/00000/11111/00000/11111/00000/00000",
  "*": "00000/10101/01110/11111/01110/10101/00000",
  "/": "00001/00010/00010/00100/01000/01000/10000",
  "\\": "10000/01000/01000/00100/00010/00010/00001",
  "|": "00100/00100/00100/00100/00100/00100/00100",
  "<": "00010/00100/01000/10000/01000/00100/00010",
  ">": "01000/00100/00010/00001/00010/00100/01000",
  "#": "01010/01010/11111/01010/11111/01010/01010",
  "$": "00100/01111/10100/01110/00101/11110/00100",
  "%": "11001/11010/00010/00100/01000/01011/10011",
  "&": "01100/10010/10100/01000/10101/10010/01101",
  "@": "01110/10001/10111/10101/10111/10000/01111",
  "^": "00100/01010/10001/00000/00000/00000/00000",
  "~": "00000/00000/01001/10110/00000/00000/00000",
  " ": "00000/00000/00000/00000/00000/00000/00000",
};

function patternFor(character) {
  return (GLYPH_PATTERNS[character] || GLYPH_PATTERNS[character.toUpperCase()] || GLYPH_PATTERNS["?"]).split("/");
}

function transformRows(rows, fontId) {
  if (fontId === "mini") {
    return [0, 2, 4, 6].map((rowIndex) => [0, 2, 4].map((columnIndex) => rows[rowIndex][columnIndex]).join(""));
  }
  if (fontId === "block") {
    return rows.map((row) => {
      const cells = Array.from(row);
      return cells.map((cell) => cell === "1" ? "11" : "00").join("").slice(0, 10);
    });
  }
  if (fontId === "banner") {
    return rows.flatMap((row) => [Array.from(row).map((cell) => cell.repeat(2)).join(""), Array.from(row).map((cell) => cell.repeat(2)).join("")]);
  }
  return rows;
}

function wrapLine(line, maxCharacters) {
  if (line.length <= maxCharacters) return [line];
  const words = line.trim().split(/\s+/u);
  if (!words.length || !line.trim()) return [""];
  const result = [];
  let current = "";
  for (const word of words) {
    if (word.length > maxCharacters) {
      if (current) result.push(current);
      current = "";
      for (let index = 0; index < word.length; index += maxCharacters) result.push(word.slice(index, index + maxCharacters));
      continue;
    }
    if (current && current.length + word.length + 1 > maxCharacters) {
      result.push(current);
      current = word;
    } else {
      current = current ? `${current} ${word}` : word;
    }
  }
  if (current) result.push(current);
  return result;
}

export function renderAsciiArt({ text, fontId = "standard", glyph = "#", letterSpacing = 1, lineSpacing = 1, maxColumns = 56, wrapLines = true, alignment = "left" }) {
  if (!text) return "";
  const normalized = String(text).replace(/\t/gu, "    ").replace(/\r\n?/gu, "\n");
  const font = ASCII_FONTS.some((item) => item.id === fontId) ? fontId : "standard";
  const spacing = Math.max(0, Math.min(4, Number(letterSpacing) || 0));
  const verticalSpacing = Math.max(0, Math.min(3, Number(lineSpacing) || 0));
  const width = Math.max(20, Math.min(100, Number(maxColumns) || 56));
  const glyphWidth = font === "mini" ? 3 : font === "block" || font === "banner" ? 10 : 5;
  const slantAllowance = font === "slant" ? 6 : 0;
  const maxCharacters = Math.max(1, Math.floor((width - slantAllowance + spacing) / (glyphWidth + spacing)));
  const sourceLines = normalized.split("\n");
  const textLines = wrapLines ? sourceLines.flatMap((line) => wrapLine(line, maxCharacters)) : sourceLines;
  const symbol = Array.from(String(glyph || "#"))[0] || "#";
  const outputLines = [];

  for (const line of textLines) {
    const characters = Array.from(line);
    const height = font === "mini" ? 4 : font === "banner" ? 14 : 7;
    const rendered = Array.from({ length: height }, () => "");
    for (const [characterIndex, character] of characters.entries()) {
      const rows = transformRows(patternFor(character), font);
      for (let rowIndex = 0; rowIndex < height; rowIndex += 1) {
        const row = rows[rowIndex] || "";
        rendered[rowIndex] += Array.from(row).map((cell) => cell === "1" ? symbol : " ").join("");
        if (characterIndex < characters.length - 1) rendered[rowIndex] += " ".repeat(spacing);
      }
    }

    const trimmed = rendered.map((row, rowIndex) => {
      let value = row.trimEnd();
      if (font === "slant" && value) value = `${" ".repeat(height - rowIndex - 1)}${value}`;
      return value;
    });
    const lineWidth = Math.max(0, ...trimmed.map((row) => row.length));
    const targetWidth = wrapLines ? Math.max(width, lineWidth) : lineWidth;
    for (const row of trimmed) {
      const padding = Math.max(0, targetWidth - row.length);
      const leftPadding = alignment === "right" ? padding : alignment === "center" ? Math.floor(padding / 2) : 0;
      outputLines.push(`${" ".repeat(leftPadding)}${row}`);
    }
    for (let blank = 0; blank < verticalSpacing; blank += 1) outputLines.push("");
  }

  while (outputLines.length && outputLines[outputLines.length - 1] === "") outputLines.pop();
  return outputLines.join("\n");
}
