const MAX_COMPONENT = 1_000_000_000_000n;

export function gcd(left, right) {
  let a = left < 0n ? -left : left;
  let b = right < 0n ? -right : right;
  while (b !== 0n) [a, b] = [b, a % b];
  return a || 1n;
}

export function reduceFraction(numerator, denominator) {
  if (denominator === 0n) throw new Error("A denominator cannot be zero.");
  let n = numerator;
  let d = denominator;
  if (d < 0n) { n = -n; d = -d; }
  const divisor = gcd(n, d);
  return { n: n / divisor, d: d / divisor };
}

export function parseFraction(value, label = "Value") {
  const raw = String(value ?? "").trim().replaceAll(",", "");
  if (!raw) return { error: `Enter ${label.toLowerCase()}.` };
  if (raw.length > 48) return { error: `${label} is too long. Use up to 48 characters.` };

  const mixed = raw.match(/^([+-]?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/u);
  if (mixed) {
    const whole = BigInt(mixed[2]);
    const numerator = BigInt(mixed[3]);
    const denominator = BigInt(mixed[4]);
    if (denominator === 0n) return { error: `${label} has a zero denominator.` };
    if (numerator >= denominator) return { error: `In a mixed number, the numerator must be smaller than the denominator.` };
    const sign = mixed[1] === "-" ? -1n : 1n;
    const parsed = reduceFraction(sign * (whole * denominator + numerator), denominator);
    return { ...parsed, source: raw };
  }

  const fraction = raw.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/u);
  if (fraction) {
    const denominator = BigInt(fraction[2]);
    if (denominator === 0n) return { error: `${label} has a zero denominator.` };
    const parsed = reduceFraction(BigInt(fraction[1]), denominator);
    if (parsed.n > MAX_COMPONENT || parsed.n < -MAX_COMPONENT || parsed.d > MAX_COMPONENT) {
      return { error: `${label} is too large. Keep its numerator and denominator at or below 1 trillion.` };
    }
    return { ...parsed, source: raw };
  }

  const decimal = raw.match(/^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))$/u);
  if (decimal) {
    const decimalPlaces = (decimal[3] ?? decimal[4] ?? "").length;
    if (decimalPlaces > 12) return { error: `${label} can have up to 12 decimal places.` };
    const whole = decimal[2] || "0";
    const digits = `${whole}${decimal[3] ?? decimal[4] ?? ""}`;
    const numerator = BigInt(digits || "0") * (decimal[1] === "-" ? -1n : 1n);
    const denominator = 10n ** BigInt(decimalPlaces);
    const parsed = reduceFraction(numerator, denominator);
    if (parsed.n > MAX_COMPONENT || parsed.n < -MAX_COMPONENT) {
      return { error: `${label} is too large. Keep the absolute value at or below 1 trillion.` };
    }
    return { ...parsed, source: raw };
  }

  return { error: `${label} must be an integer, decimal, fraction (3/4), or mixed number (1 3/4).` };
}

export function formatFraction(value) {
  if (value.d === 1n) return String(value.n);
  return `${value.n}/${value.d}`;
}

export function formatMixed(value) {
  const negative = value.n < 0n;
  const numerator = negative ? -value.n : value.n;
  const whole = numerator / value.d;
  const remainder = numerator % value.d;
  if (remainder === 0n) return `${negative ? "−" : ""}${whole}`;
  const prefix = negative ? "−" : "";
  return whole === 0n
    ? `${prefix}${remainder}/${value.d}`
    : `${prefix}${whole} ${remainder}/${value.d}`;
}

export function toDecimal(value, precision = 6) {
  const places = Math.max(0, Math.min(12, Number(precision) || 0));
  const negative = value.n < 0n;
  const numerator = negative ? -value.n : value.n;
  const factor = 10n ** BigInt(places);
  let rounded = (numerator * factor) / value.d;
  const remainder = (numerator * factor) % value.d;
  if (remainder * 2n >= value.d) rounded += 1n;
  const digits = rounded.toString().padStart(places + 1, "0");
  const whole = places ? digits.slice(0, -places) : digits;
  const fraction = places ? digits.slice(-places).replace(/0+$/u, "") : "";
  const sign = negative && rounded !== 0n ? "−" : "";
  return fraction ? `${sign}${whole}.${fraction}` : `${sign}${whole}`;
}

export function exactDecimal(value) {
  let denominator = value.d;
  let twos = 0;
  let fives = 0;
  while (denominator % 2n === 0n) { denominator /= 2n; twos += 1; }
  while (denominator % 5n === 0n) { denominator /= 5n; fives += 1; }
  if (denominator !== 1n) return null;
  const places = Math.max(twos, fives);
  if (places > 24) return null;
  return toDecimal(value, places);
}

export function approximate(value) {
  return Number(value.n) / Number(value.d);
}

export function calculateFractions(leftInput, rightInput, operation, precision = 6) {
  const left = parseFraction(leftInput, "First value");
  if (left.error) return { error: left.error };
  const right = parseFraction(rightInput, "Second value");
  if (right.error) return { error: right.error };
  if (operation === "divide" && right.n === 0n) return { error: "Division by zero is undefined. Change the second value." };

  let raw;
  let operationLine;
  if (operation === "add" || operation === "subtract") {
    const sign = operation === "add" ? 1n : -1n;
    raw = { n: left.n * right.d + sign * right.n * left.d, d: left.d * right.d };
    operationLine = `(${left.n} × ${right.d} ${sign > 0n ? "+" : "−"} ${right.n} × ${left.d}) / (${left.d} × ${right.d})`;
  } else if (operation === "multiply") {
    raw = { n: left.n * right.n, d: left.d * right.d };
    operationLine = `(${left.n} × ${right.n}) / (${left.d} × ${right.d})`;
  } else {
    raw = { n: left.n * right.d, d: left.d * right.n };
    operationLine = `(${left.n} × ${right.d}) / (${left.d} × ${right.n})`;
  }

  if (raw.d < 0n) { raw.n = -raw.n; raw.d = -raw.d; }
  const result = reduceFraction(raw.n, raw.d);
  const percent = reduceFraction(result.n * 100n, result.d);
  const working = [
    `Start with ${left.source} = ${formatFraction(left)} and ${right.source} = ${formatFraction(right)}.`,
    `Set up the operation: ${formatFraction(left)} ${operation === "add" ? "+" : operation === "subtract" ? "−" : operation === "multiply" ? "×" : "÷"} ${formatFraction(right)}.`,
    operation === "add" || operation === "subtract"
      ? `Use the common denominator ${left.d} × ${right.d} = ${left.d * right.d}.`
      : operation === "multiply"
        ? "Multiply the numerators and multiply the denominators."
        : "Multiply by the reciprocal of the second fraction.",
    `Substitute and calculate: ${operationLine} = ${formatFraction(raw)}.`,
    `Reduce by the greatest common divisor ${gcd(raw.n, raw.d)}: ${formatFraction(raw)} = ${formatFraction(result)}.`,
  ];

  const exactDecimalValue = exactDecimal(result);
  return {
    left,
    right,
    raw: { n: raw.n, d: raw.d },
    result,
    percent,
    decimal: toDecimal(result, precision),
    exactDecimal: exactDecimalValue,
    mixed: formatMixed(result),
    working,
    operation,
  };
}
