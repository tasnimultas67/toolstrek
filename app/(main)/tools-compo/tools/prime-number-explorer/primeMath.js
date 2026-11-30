export const PRIME_RANGE_LIMIT = 100_000;
export const FACTOR_INPUT_LIMIT = 1_000_000_000_000n;

export function sievePrimes(limit) {
  const safeLimit = Math.max(0, Math.min(PRIME_RANGE_LIMIT, Math.trunc(Number(limit) || 0)));
  const flags = new Uint8Array(safeLimit + 1);
  if (safeLimit >= 2) flags.fill(1, 2);
  for (let prime = 2; prime * prime <= safeLimit; prime += 1) {
    if (!flags[prime]) continue;
    for (let composite = prime * prime; composite <= safeLimit; composite += prime) flags[composite] = 0;
  }
  const primes = [];
  for (let value = 2; value <= safeLimit; value += 1) if (flags[value]) primes.push(value);
  return { primes, flags };
}

export function summarizePrimeRange(startValue, endValue, allPrimes) {
  const start = Number(startValue);
  const end = Number(endValue);
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < start) {
    return { error: "Enter a valid range with a positive start and an end greater than or equal to it." };
  }
  if (end > PRIME_RANGE_LIMIT) return { error: `The range can end at ${PRIME_RANGE_LIMIT.toLocaleString()} so the visual explorer stays fast.` };
  if (end - start + 1 > PRIME_RANGE_LIMIT) return { error: `A range can contain at most ${PRIME_RANGE_LIMIT.toLocaleString()} integers.` };

  const primes = allPrimes.filter((prime) => prime >= start && prime <= end);
  const gaps = primes.slice(1).map((prime, index) => ({ from: primes[index], to: prime, gap: prime - primes[index] }));
  const gapCounts = gaps.reduce((counts, entry) => {
    counts[entry.gap] = (counts[entry.gap] || 0) + 1;
    return counts;
  }, {});
  const twins = gaps.filter((entry) => entry.gap === 2).map(({ from, to }) => [from, to]);
  const width = end - start + 1;
  const totalGap = gaps.reduce((sum, entry) => sum + entry.gap, 0);
  return {
    error: "",
    start,
    end,
    width,
    primes,
    gaps,
    gapCounts,
    twins,
    density: (primes.length / width) * 100,
    averageGap: gaps.length ? totalGap / gaps.length : null,
    maxGap: gaps.length ? Math.max(...gaps.map(({ gap }) => gap)) : null,
  };
}

export function analyzeInteger(rawValue) {
  const raw = String(rawValue ?? "").trim().replaceAll(",", "").replaceAll("_", "");
  if (!/^\d+$/u.test(raw)) return { error: "Enter a positive whole number without a decimal point." };
  const value = BigInt(raw);
  if (value < 1n) return { error: "Enter a positive integer greater than zero." };
  if (value > FACTOR_INPUT_LIMIT) return { error: "For exact factorization, use an integer no larger than 1 trillion." };

  let remainder = value;
  const factors = [];
  const divisionSteps = [];
  const divideOut = (prime) => {
    let exponent = 0;
    while (remainder % prime === 0n) {
      const next = remainder / prime;
      divisionSteps.push(`${remainder} ÷ ${prime} = ${next}`);
      remainder = next;
      exponent += 1;
    }
    if (exponent) factors.push({ prime, exponent });
  };

  divideOut(2n);
  for (let divisor = 3n; divisor * divisor <= remainder; divisor += 2n) divideOut(divisor);
  if (remainder > 1n) factors.push({ prime: remainder, exponent: 1 });

  const isPrime = value > 1n && factors.length === 1 && factors[0].prime === value && factors[0].exponent === 1;
  const isSquare = BigInt(Math.round(Math.sqrt(Number(value)))) ** 2n === value;
  const divisorCount = factors.reduce((count, factor) => count * (factor.exponent + 1), 1);
  const factorString = factors.length
    ? factors.map(({ prime, exponent }) => exponent > 1 ? `${prime}^${exponent}` : String(prime)).join(" × ")
    : "1";
  const expandedFactors = factors.flatMap(({ prime, exponent }) => Array(exponent).fill(String(prime)));

  return {
    error: "",
    value,
    kind: value === 1n ? "unit" : isPrime ? "prime" : "composite",
    factors,
    factorString,
    expandedFactors,
    divisionSteps,
    divisorCount,
    isSquare,
    digitSum: Array.from(raw, Number).reduce((sum, digit) => sum + digit, 0),
  };
}
