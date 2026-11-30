const MAX_EXPONENT = 1_000_000;

export function parseDecimalNotation(rawValue) {
  const raw = String(rawValue ?? "").trim().replaceAll(",", "").replaceAll("_", "");
  if (raw.length > 2000) return { error: "Keep the input under 2,000 characters so it stays readable and responsive." };
  const match = raw.match(/^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/u);
  if (!match || (!match[2] && !match[3])) return { error: "Enter a decimal number such as 0.00042, 42000, or 4.2e4." };
  const explicitExponent = Number(match[4] || 0);
  if (!Number.isSafeInteger(explicitExponent) || Math.abs(explicitExponent) > MAX_EXPONENT) return { error: `Keep the exponent between −${MAX_EXPONENT.toLocaleString()} and ${MAX_EXPONENT.toLocaleString()}.` };
  const integer = match[2] || "";
  const fraction = match[3] || "";
  const enteredDigits = `${integer}${fraction}`;
  const firstNonZero = enteredDigits.search(/[1-9]/u);
  if (firstNonZero === -1) return { error: "", raw, sign: match[1] || "", digits: "0", exponent: 0, isZero: true, significantDigits: 1 };
  const digits = enteredDigits.slice(firstNonZero);
  const exponent = integer.length - firstNonZero - 1 + explicitExponent;
  if (Math.abs(exponent) > MAX_EXPONENT) return { error: `The normalized exponent exceeds the supported limit of ${MAX_EXPONENT.toLocaleString()}.` };
  return { error: "", raw, sign: match[1] || "", digits, exponent, isZero: false, significantDigits: digits.length };
}

function roundDigits(digits, count, mode) {
  if (digits.length <= count) return digits;
  const kept = digits.slice(0, count);
  const discarded = digits.slice(count);
  const shouldIncrement = mode === "up"
    ? /[1-9]/u.test(discarded)
    : mode === "nearest" && Number(discarded[0]) >= 5;
  if (!shouldIncrement) return kept;
  const incremented = (BigInt(kept) + 1n).toString();
  return incremented;
}

function decimalFromDigits(sign, digits, exponent) {
  const point = exponent + 1;
  let body;
  if (point <= 0) body = `0.${"0".repeat(Math.min(5000, -point))}${digits}`;
  else if (point >= digits.length) body = `${digits}${"0".repeat(Math.min(5000, point - digits.length))}`;
  else body = `${digits.slice(0, point)}.${digits.slice(point)}`;
  return `${sign}${body}`;
}

export function convertScientificNotation(rawValue, significantFigures = 6, rounding = "nearest", format = "scientific") {
  const parsed = parseDecimalNotation(rawValue);
  if (parsed.error) return parsed;
  if (parsed.isZero) {
    const scientific = "0 × 10^0";
    const engineering = "0 × 10^0";
    const eNotation = "0e0";
    const selected = format === "engineering" ? engineering : format === "e" ? eNotation : scientific;
    return { ...parsed, error: "", mantissa: "0", exponent: 0, scientific, engineering, eNotation, expanded: "0", selected, roundedSignificantDigits: 1 };
  }

  const precision = Math.max(1, Math.min(15, Math.trunc(Number(significantFigures) || 1)));
  let digits = roundDigits(parsed.digits, precision, rounding);
  let exponent = parsed.exponent;
  if (digits.length > precision) {
    digits = digits.slice(0, precision);
    exponent += 1;
  }
  if (Math.abs(exponent) > MAX_EXPONENT) return { error: `Rounding would exceed the supported exponent limit of ${MAX_EXPONENT.toLocaleString()}.` };
  const sign = parsed.sign;
  const sciMantissa = `${digits[0]}${digits.length > 1 ? `.${digits.slice(1)}` : ""}`;
  const engineeringExponent = Math.floor(exponent / 3) * 3;
  const integerDigits = exponent - engineeringExponent + 1;
  const extendedDigits = digits.padEnd(integerDigits, "0");
  const engMantissa = `${extendedDigits.slice(0, integerDigits)}${extendedDigits.length > integerDigits ? `.${extendedDigits.slice(integerDigits)}` : ""}`;
  const scientific = `${sign}${sciMantissa} × 10^${exponent}`;
  const engineering = `${sign}${engMantissa} × 10^${engineeringExponent}`;
  const eNotation = `${sign}${sciMantissa}e${exponent}`;
  const expanded = Math.abs(exponent) <= 5000 ? decimalFromDigits(sign, digits, exponent) : null;
  const selected = format === "engineering" ? engineering : format === "e" ? eNotation : scientific;

  return {
    ...parsed,
    error: "",
    digits,
    exponent,
    mantissa: `${sign}${sciMantissa}`,
    engineeringExponent,
    engineeringMantissa: `${sign}${engMantissa}`,
    scientific,
    engineering,
    eNotation,
    expanded,
    selected,
    roundedSignificantDigits: digits.length,
    powerPosition: ((exponent % 10) + 10) % 10,
  };
}
