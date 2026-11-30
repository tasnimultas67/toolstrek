const FUNCTIONS = {
  sin: (value, angle) => Math.sin(angle === "deg" ? (value * Math.PI) / 180 : value),
  cos: (value, angle) => Math.cos(angle === "deg" ? (value * Math.PI) / 180 : value),
  tan: (value, angle) => Math.tan(angle === "deg" ? (value * Math.PI) / 180 : value),
  asin: (value, angle) => angle === "deg" ? (Math.asin(value) * 180) / Math.PI : Math.asin(value),
  acos: (value, angle) => angle === "deg" ? (Math.acos(value) * 180) / Math.PI : Math.acos(value),
  atan: (value, angle) => angle === "deg" ? (Math.atan(value) * 180) / Math.PI : Math.atan(value),
  sqrt: (value) => Math.sqrt(value),
  abs: (value) => Math.abs(value),
  ln: (value) => Math.log(value),
  log: (value) => Math.log10(value),
  exp: (value) => Math.exp(value),
  floor: (value) => Math.floor(value),
  ceil: (value) => Math.ceil(value),
  round: (value) => Math.round(value),
};

function tokenize(source) {
  const tokens = [];
  let cursor = 0;
  while (cursor < source.length) {
    if (/\s/u.test(source[cursor])) { cursor += 1; continue; }
    const rest = source.slice(cursor);
    const number = rest.match(/^(?:(?:\d+(?:\.\d*)?)|(?:\.\d+))(?:e[+-]?\d+)?/iu);
    if (number) {
      tokens.push({ type: "number", value: Number(number[0]) });
      cursor += number[0].length;
      continue;
    }
    const identifier = rest.match(/^(?:[a-z]+|π)/iu);
    if (identifier) {
      tokens.push({ type: "identifier", value: identifier[0].toLowerCase() });
      cursor += identifier[0].length;
      continue;
    }
    const character = source[cursor];
    if ("+-*/%^!()".includes(character)) {
      tokens.push({ type: "symbol", value: character });
      cursor += 1;
      continue;
    }
    throw new Error(`Unsupported character “${character}”.`);
  }
  return tokens;
}

function factorial(value) {
  if (!Number.isInteger(value) || value < 0 || value > 170) throw new Error("Factorial needs a whole number from 0 to 170.");
  let result = 1;
  for (let factor = 2; factor <= value; factor += 1) result *= factor;
  return result;
}

class Parser {
  constructor(tokens, options) {
    this.tokens = tokens;
    this.cursor = 0;
    this.options = options;
  }

  peek() { return this.tokens[this.cursor]; }
  take() { const token = this.peek(); this.cursor += 1; return token; }

  expression(minimumBindingPower = 0) {
    let left = this.prefix();
    while (this.peek()) {
      const token = this.peek();
      if (token.value === "!" && 40 >= minimumBindingPower) {
        this.take();
        left = factorial(left);
        continue;
      }
      const bindingPower = { "+": 10, "-": 10, "*": 20, "/": 20, "%": 20, "^": 30 }[token.value];
      if (bindingPower === undefined || bindingPower < minimumBindingPower) break;
      this.take();
      const right = this.expression(bindingPower + (token.value === "^" ? 0 : 1));
      if (token.value === "+") left += right;
      else if (token.value === "-") left -= right;
      else if (token.value === "*") left *= right;
      else if (token.value === "/") {
        if (right === 0) throw new Error("Division by zero is undefined.");
        left /= right;
      } else if (token.value === "%") {
        if (right === 0) throw new Error("Remainder by zero is undefined.");
        left %= right;
      } else left **= right;
    }
    if (!Number.isFinite(left)) throw new Error("This expression is outside the finite number range.");
    return left;
  }

  prefix() {
    const token = this.take();
    if (!token) throw new Error("Finish the expression to see a result.");
    if (token.type === "number") return token.value;
    if (token.value === "+") return this.expression(25);
    if (token.value === "-") return -this.expression(25);
    if (token.value === "(") {
      const value = this.expression(0);
      if (this.take()?.value !== ")") throw new Error("Close the open parenthesis.");
      return value;
    }
    if (token.type === "identifier") {
      if (Object.prototype.hasOwnProperty.call(FUNCTIONS, token.value)) {
        if (this.take()?.value !== "(") throw new Error(`${token.value}(value) needs parentheses.`);
        const argument = this.expression(0);
        if (this.take()?.value !== ")") throw new Error(`Close the ${token.value} function parentheses.`);
        const result = FUNCTIONS[token.value](argument, this.options.angleMode);
        if (!Number.isFinite(result)) throw new Error(`${token.value} is undefined for this input.`);
        return result;
      }
      if (token.value === "pi" || token.value === "π") return Math.PI;
      if (token.value === "e") return Math.E;
      if (token.value === "ans") return this.options.ans ?? 0;
      if (token.value === "x" && this.options.x !== undefined) return this.options.x;
      if (token.value === "x") throw new Error("Use the graph panel to evaluate an expression with x.");
      throw new Error(`Unknown value or function “${token.value}”.`);
    }
    throw new Error("Add a number, constant, function, or opening parenthesis.");
  }
}

export function evaluateExpression(source, options = {}) {
  if (!String(source).trim()) return { error: "Enter a calculation." };
  if (String(source).length > 300) return { error: "Keep expressions under 300 characters." };
  try {
    const tokens = tokenize(String(source));
    const parser = new Parser(tokens, { angleMode: options.angleMode ?? "deg", ans: options.ans, x: options.x });
    const value = parser.expression();
    if (parser.peek()) throw new Error(`Unexpected “${parser.peek().value}”.`);
    return { error: "", value };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Unable to evaluate this expression." };
  }
}

export function formatScientificResult(value, precision = 10) {
  if (!Number.isFinite(value)) return "—";
  const digits = Math.max(1, Math.min(14, Number(precision) || 10));
  return Number(value.toPrecision(digits)).toLocaleString("en-US", { maximumFractionDigits: digits, useGrouping: true });
}
