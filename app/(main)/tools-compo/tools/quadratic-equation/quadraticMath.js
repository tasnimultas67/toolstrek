import { gcd, reduceFraction } from "../fraction-calculator/fractionMath.js";

function parseCoefficient(value, label) {
  const raw = String(value ?? "").trim();
  if (!raw || raw.length > 24) return { error: `Enter a valid coefficient for ${label}.` };
  const match = raw.match(/^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))$/u);
  if (!match) return { error: `${label} must be a finite decimal number.` };
  const places = (match[3] ?? match[4] ?? "").length;
  if (places > 6) return { error: `${label} can have up to 6 decimal places.` };
  const whole = match[2] || "0";
  const numerator = BigInt(`${whole}${match[3] ?? match[4] ?? ""}` || "0") * (match[1] === "-" ? -1n : 1n);
  const denominator = 10n ** BigInt(places);
  if ((numerator < 0n ? -numerator : numerator) > 1_000_000n * denominator) {
    return { error: `${label} must be between −1,000,000 and 1,000,000.` };
  }
  return { numerator, places, source: raw };
}

function integerSquareRoot(value) {
  if (value < 0n) throw new Error("Square root requires a non-negative integer.");
  if (value < 2n) return value;
  let current = value;
  let next = (current + 1n) >> 1n;
  while (next < current) {
    current = next;
    next = (current + value / current) >> 1n;
  }
  return current;
}

function radicalParts(value) {
  if (value === 0n) return { outside: 0n, inside: 0n, perfectSquare: true };
  const root = integerSquareRoot(value);
  if (root * root === value) return { outside: root, inside: 1n, perfectSquare: true };

  let remainder = value;
  let outside = 1n;
  const trialLimit = 10_000n;
  for (let divisor = 2n; divisor <= trialLimit && divisor * divisor <= remainder; divisor += divisor === 2n ? 1n : 2n) {
    let exponent = 0;
    while (remainder % divisor === 0n) {
      remainder /= divisor;
      exponent += 1;
    }
    if (exponent > 0) {
      outside *= divisor ** BigInt(Math.floor(exponent / 2));
      if (exponent % 2 === 1) remainder *= divisor;
    }
  }

  const remainderRoot = integerSquareRoot(remainder);
  if (remainderRoot * remainderRoot === remainder) {
    outside *= remainderRoot;
    remainder = 1n;
  }
  return { outside, inside: remainder, perfectSquare: false };
}

function absolute(value) {
  return value < 0n ? -value : value;
}

function formatRational(value) {
  const reduced = reduceFraction(value.n, value.d);
  return reduced.d === 1n ? String(reduced.n) : `${reduced.n}/${reduced.d}`;
}

function formatRadicalRoot(constant, radical, denominator, sign) {
  const common = gcd(gcd(absolute(constant), radical.outside), denominator);
  const reducedConstant = constant / common;
  const reducedOutside = radical.outside / common;
  const reducedDenominator = denominator / common;
  const radicalTerm = `${reducedOutside === 1n ? "" : reducedOutside}√${radical.inside}`;
  const signLabel = sign > 0 ? "+" : "−";
  const numerator = reducedConstant === 0n
    ? `${sign < 0 ? "−" : ""}${radicalTerm}`
    : `${reducedConstant} ${signLabel} ${radicalTerm}`;
  return reducedDenominator === 1n ? numerator : `(${numerator}) / ${reducedDenominator}`;
}

function formatNumber(value, precision) {
  if (!Number.isFinite(value)) return "Not finite";
  const rounded = Number(value.toFixed(precision));
  return Object.is(rounded, -0) ? "0" : rounded.toLocaleString("en-US", { maximumFractionDigits: precision });
}

function commonScale(coefficients) {
  const places = Math.max(...coefficients.map(({ places }) => places));
  const scale = 10n ** BigInt(places);
  const raw = coefficients.map(({ numerator, places: coefficientPlaces }) => (
    numerator * (scale / (10n ** BigInt(coefficientPlaces)))
  ));
  let common = gcd(gcd(raw[0], raw[1]), raw[2]);
  if (common === 0n) common = 1n;
  const normalized = raw.map((value) => value / common);
  if (normalized[0] < 0n) {
    for (let index = 0; index < normalized.length; index += 1) normalized[index] *= -1n;
  }
  return { raw, normalized, common, scale, places };
}

export function calculateQuadratic(input, precision = 6) {
  const parsed = [
    parseCoefficient(input.a, "a"),
    parseCoefficient(input.b, "b"),
    parseCoefficient(input.c, "c"),
  ];
  const invalid = parsed.find((coefficient) => coefficient.error);
  if (invalid) return { error: invalid.error };

  const { raw, normalized, common, scale, places } = commonScale(parsed);
  const [rawA, rawB, rawC] = raw;
  const [a, b, c] = normalized;
  const sourceValues = parsed.map((coefficient) => Number(coefficient.source));
  const [aValue, bValue, cValue] = sourceValues;
  const result = {
    error: "",
    coefficients: { a, b, c, rawA, rawB, rawC, scale, common, places },
    numeric: { a: aValue, b: bValue, c: cValue },
    precision: Math.max(0, Math.min(10, Number(precision) || 0)),
    steps: [],
  };

  result.steps.push(
    places
      ? `Clear decimal coefficients by multiplying the equation by ${scale} so every coefficient is an integer.`
      : "The coefficients are already integers, so no decimal scaling is needed.",
  );
  if (common > 1n) result.steps.push(`Divide all scaled coefficients by their common factor ${common}; this preserves the roots.`);
  if (rawA < 0n) result.steps.push("Multiply every coefficient by −1 so the leading coefficient is positive; the roots remain unchanged.");

  if (a === 0n) {
    if (b !== 0n) {
      const root = reduceFraction(-c, b);
      result.kind = "linear";
      result.linearRoot = root;
      result.exactRoots = [formatRational(root)];
      result.approximateRoots = [Number(root.n) / Number(root.d)];
      result.steps.push("Because a = 0, the equation reduces to a linear equation rather than a quadratic.");
      result.steps.push(`Solve bx + c = 0: x = −c / b = ${formatRational(root)} ≈ ${formatNumber(result.approximateRoots[0], result.precision)}.`);
    } else if (c === 0n) {
      result.kind = "identity";
      result.exactSummary = "Every real number";
      result.steps.push("With a = 0, b = 0, and c = 0, every real x satisfies the equation.");
    } else {
      result.kind = "no-solution";
      result.exactSummary = "No solution";
      result.steps.push("With a = 0 and b = 0 but c ≠ 0, the equation is a non-zero constant and has no solution.");
    }
    return result;
  }

  const discriminant = b * b - 4n * a * c;
  const rawDiscriminant = rawB * rawB - 4n * rawA * rawC;
  const denominator = 2n * a;
  const vertexX = reduceFraction(-b, denominator);
  const vertexY = reduceFraction(-rawDiscriminant, 4n * rawA * scale);
  result.kind = "quadratic";
  result.discriminant = discriminant;
  result.rawDiscriminant = rawDiscriminant;
  result.vertex = { x: vertexX, y: vertexY, xValue: Number(vertexX.n) / Number(vertexX.d), yValue: Number(vertexY.n) / Number(vertexY.d) };
  result.axis = result.vertex.xValue;
  result.direction = rawA > 0n ? "upward" : "downward";
  result.yIntercept = cValue;
  result.steps.push(`Use the discriminant Δ = b² − 4ac = (${b})² − 4(${a})(${c}) = ${b * b} − ${4n * a * c} = ${discriminant}.`);

  if (discriminant > 0n) {
    const radical = radicalParts(discriminant);
    result.radical = radical;
    if (radical.perfectSquare) {
      const squareRoot = radical.outside;
      const rootOne = reduceFraction(-b + squareRoot, denominator);
      const rootTwo = reduceFraction(-b - squareRoot, denominator);
      result.exactRoots = [formatRational(rootOne), formatRational(rootTwo)];
      result.approximateRoots = [Number(rootOne.n) / Number(rootOne.d), Number(rootTwo.n) / Number(rootTwo.d)];
      result.steps.push(`Since Δ > 0 and √Δ = ${squareRoot}, there are two distinct real roots.`);
      result.steps.push(`Quadratic formula: x = (−b ± √Δ) / (2a) = (−(${b}) ± ${squareRoot}) / ${denominator}.`);
      result.steps.push(`Exact roots: x₁ = ${result.exactRoots[0]}, x₂ = ${result.exactRoots[1]}.`);
    } else {
      result.exactRoots = [
        formatRadicalRoot(-b, radical, denominator, 1),
        formatRadicalRoot(-b, radical, denominator, -1),
      ];
      result.approximateRoots = [
        (-Number(b) + Math.sqrt(Number(discriminant))) / Number(denominator),
        (-Number(b) - Math.sqrt(Number(discriminant))) / Number(denominator),
      ];
      result.steps.push("Since Δ > 0 and is not a perfect square, there are two distinct real roots with exact radical forms.");
      result.steps.push(`Quadratic formula: x = (−b ± √Δ) / (2a) = (−(${b}) ± √(${discriminant})) / ${denominator}.`);
      result.steps.push(`Exact roots: x₁ = ${result.exactRoots[0]}, x₂ = ${result.exactRoots[1]}.`);
      if (radical.outside > 1n || radical.inside === 1n) result.steps.push(`The displayed radical extracts common square factors: √(${discriminant}) = ${radical.outside}${radical.inside === 1n ? "" : `√${radical.inside}`}.`);
    }
  } else if (discriminant === 0n) {
    const root = reduceFraction(-b, denominator);
    result.exactRoots = [formatRational(root)];
    result.approximateRoots = [Number(root.n) / Number(root.d)];
    result.radical = { outside: 0n, inside: 0n, perfectSquare: true };
    result.steps.push("Since Δ = 0, the equation has one repeated real root.");
    result.steps.push(`x = −b / (2a) = ${formatRational(root)}.`);
  } else {
    const magnitude = -discriminant;
    const radical = radicalParts(magnitude);
    const realPart = reduceFraction(-b, denominator);
    const commonImaginary = gcd(radical.outside, denominator);
    const imaginaryCoefficient = radical.outside / commonImaginary;
    const imaginaryDenominator = denominator / commonImaginary;
    const imaginaryTerm = `${imaginaryCoefficient === 1n ? "" : imaginaryCoefficient}${radical.inside === 1n ? "" : `√${radical.inside}`}i`;
    const realText = realPart.n === 0n ? "0" : formatRational(realPart);
    result.radical = radical;
    const imaginaryText = imaginaryDenominator === 1n ? imaginaryTerm : `${imaginaryTerm}/${imaginaryDenominator}`;
    result.exactRoots = [
      `${realText} + ${imaginaryText}`,
      `${realText} − ${imaginaryText}`,
    ];
    result.approximateRoots = [
      { real: Number(realPart.n) / Number(realPart.d), imaginary: Math.sqrt(Number(magnitude)) / Number(denominator) },
      { real: Number(realPart.n) / Number(realPart.d), imaginary: -Math.sqrt(Number(magnitude)) / Number(denominator) },
    ];
    result.steps.push("Since Δ < 0, there are no real x-intercepts; the two exact roots are a complex conjugate pair.");
    result.steps.push(`The real part is −b / (2a) = ${formatRational(realPart)} and the imaginary magnitude is √(${magnitude}) / ${denominator}.`);
    result.steps.push(`Exact roots: x₁ = ${result.exactRoots[0]}, x₂ = ${result.exactRoots[1]}.`);
  }

  result.steps.push(`Vertex: h = −b / (2a) = ${formatRational(vertexX)}. Using the original coefficient scale, k = ${formatRational(vertexY)}. The vertex is (${formatRational(vertexX)}, ${formatRational(vertexY)}).`);
  result.steps.push(`The axis of symmetry is x = ${formatRational(vertexX)}. The parabola opens ${result.direction} because the entered a ${rawA > 0n ? ">" : "<"} 0.`);
  result.steps.push(`The y-intercept is (0, ${formatNumber(cValue, result.precision)}).`);
  return result;
}

export function formatQuadraticNumber(value, precision = 6) {
  return formatNumber(value, precision);
}
