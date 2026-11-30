export function solveProportion(values, unknown) {
  const keys = ["a", "b", "c", "d"];
  const entries = Object.fromEntries(keys.map((key) => [key, Number(values[key])]));
  const known = keys.filter((key) => key !== unknown);
  if (known.some((key) => !Number.isFinite(entries[key]) || entries[key] <= 0)) {
    return { error: "Enter positive finite values for the three known parts." };
  }

  const denominatorByUnknown = { a: "d", b: "c", c: "b", d: "a" };
  const denominator = entries[denominatorByUnknown[unknown]];
  if (!denominator) return { error: "The selected proportion cannot be solved with a zero denominator." };

  const formulas = {
    a: (value) => (value.b * value.c) / value.d,
    b: (value) => (value.a * value.d) / value.c,
    c: (value) => (value.a * value.d) / value.b,
    d: (value) => (value.b * value.c) / value.a,
  };
  entries[unknown] = formulas[unknown](entries);
  if (!Number.isFinite(entries[unknown]) || entries[unknown] <= 0) {
    return { error: "This proportion produces a value outside the supported numeric range." };
  }

  const rationalValues = Object.fromEntries(known.map((key) => [key, decimalToRational(values[key])]));
  if (Object.values(rationalValues).some((value) => !value)) return { error: "One of the known terms could not be represented safely." };
  const multiply = (left, right) => normalizeRational(left.numerator * right.numerator, left.denominator * right.denominator);
  const divide = (left, right) => normalizeRational(left.numerator * right.denominator, left.denominator * right.numerator);
  const exactFormulas = {
    a: (value) => divide(multiply(value.b, value.c), value.d),
    b: (value) => divide(multiply(value.a, value.d), value.c),
    c: (value) => divide(multiply(value.a, value.d), value.b),
    d: (value) => divide(multiply(value.b, value.c), value.a),
  };
  rationalValues[unknown] = exactFormulas[unknown](rationalValues);

  const leftRatio = entries.a / entries.b;
  const rightRatio = entries.c / entries.d;
  const crossLeft = entries.a * entries.d;
  const crossRight = entries.b * entries.c;
  if (![leftRatio, rightRatio, crossLeft, crossRight].every(Number.isFinite)) return { error: "These values are too large to compare safely. Try smaller equivalent terms." };
  return {
    error: "",
    values: entries,
    rationalValues,
    unknown,
    leftRatio,
    rightRatio,
    scaleFactor: entries.c / entries.a,
    crossLeft,
    crossRight,
    relativeDifference: Math.abs(leftRatio - rightRatio) / Math.max(Math.abs(leftRatio), Math.abs(rightRatio), Number.EPSILON),
  };
}

function decimalToRational(value) {
  const raw = String(value ?? "").trim();
  const match = raw.match(/^([+-]?)(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/iu);
  if (!match || (!match[2] && !match[3])) return null;
  const digits = `${match[2] || "0"}${match[3] || ""}`;
  let numerator = BigInt(digits || "0");
  let denominator = 10n ** BigInt((match[3] || "").length);
  const exponent = Number(match[4] || 0);
  if (!Number.isSafeInteger(exponent) || Math.abs(exponent) > 500) return null;
  if (exponent > 0) numerator *= 10n ** BigInt(exponent);
  if (exponent < 0) denominator *= 10n ** BigInt(-exponent);
  if (match[1] === "-") numerator *= -1n;
  const common = gcd(numerator, denominator);
  return { numerator: numerator / common, denominator: denominator / common };
}

function gcd(left, right) {
  let a = left < 0n ? -left : left;
  let b = right < 0n ? -right : right;
  while (b) [a, b] = [b, a % b];
  return a || 1n;
}

function normalizeRational(numerator, denominator) {
  if (denominator === 0n) return { numerator: 0n, denominator: 0n };
  const sign = denominator < 0n ? -1n : 1n;
  const common = gcd(numerator, denominator);
  return { numerator: (numerator / common) * sign, denominator: (denominator / common) * sign };
}

export function simplifyRatio(left, right) {
  const first = typeof left === "object" && left ? left : decimalToRational(left);
  const second = typeof right === "object" && right ? right : decimalToRational(right);
  if (!first || !second || second.numerator === 0n) return { a: "—", b: "—" };
  const numerator = first.numerator * second.denominator;
  const denominator = first.denominator * second.numerator;
  const common = gcd(numerator, denominator);
  return { a: String(numerator / common), b: String(denominator / common) };
}
