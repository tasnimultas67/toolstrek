const MAX_INPUT_TERMS = 20;
const MAX_ABSOLUTE_TERM = 1_000_000_000_000;

function nearlyEqual(left, right) {
  return Math.abs(left - right) <= 1e-9 * Math.max(1, Math.abs(left), Math.abs(right));
}

export function parseSequence(rawValue) {
  const raw = String(rawValue ?? "").trim();
  if (!raw) return { error: "Enter at least three terms, separated by commas or spaces." };
  const chunks = raw.split(/[\s,;]+/u).filter(Boolean);
  if (chunks.length < 3) return { error: "Enter at least three terms so a pattern can be compared." };
  if (chunks.length > MAX_INPUT_TERMS) return { error: `Use ${MAX_INPUT_TERMS} terms or fewer for a clear difference table.` };
  const terms = chunks.map(Number);
  if (terms.some((term) => !Number.isFinite(term))) return { error: "Every term must be a finite number." };
  if (terms.some((term) => Math.abs(term) > MAX_ABSOLUTE_TERM)) return { error: "Keep each term between −1 trillion and 1 trillion." };
  return { terms, source: raw };
}

export function makeDifferenceLevels(terms, maxOrder = Math.min(3, terms.length - 1)) {
  const levels = [terms.slice()];
  for (let order = 1; order <= maxOrder; order += 1) {
    const previous = levels[order - 1];
    if (previous.length < 2) break;
    levels.push(previous.slice(1).map((value, index) => value - previous[index]));
  }
  return levels;
}

function isConstant(values) {
  return values.length > 0 && values.every((value) => nearlyEqual(value, values[0]));
}

function isFibonacciLike(terms) {
  return terms.length >= 3 && terms.slice(2).every((term, index) => nearlyEqual(term, terms[index] + terms[index + 1]));
}

function isGeometric(terms) {
  if (terms.length < 3) return false;
  for (let index = 1; index < terms.length; index += 1) {
    const previous = terms[index - 1];
    const expected = previous === 0 ? 0 : previous * (terms[1] / terms[0]);
    if (previous === 0 && terms[index] !== 0) return false;
    if (!nearlyEqual(terms[index], expected)) return false;
  }
  return true;
}

function extendPolynomial(terms, order, count) {
  if (terms.length <= order) return { error: `Enter at least ${order + 1} terms to fit a degree-${order} pattern.` };
  const levels = makeDifferenceLevels(terms, order);
  if (levels.length <= order) return { error: "There are not enough terms to build that difference table." };
  const next = [];
  for (let step = 0; step < count; step += 1) {
    const bottom = levels.at(-1);
    bottom.push(bottom.at(-1));
    for (let level = levels.length - 2; level >= 0; level -= 1) {
      const values = levels[level];
      values.push(values.at(-1) + levels[level + 1].at(-1));
    }
    const term = levels[0].at(-1);
    if (!Number.isFinite(term) || Math.abs(term) > MAX_ABSOLUTE_TERM * 1_000) {
      return { error: "This pattern grows beyond the 1 quadrillion display limit." };
    }
    next.push(term);
  }
  return { next, levels };
}

function detectPattern(terms) {
  const firstDifferences = makeDifferenceLevels(terms, 1)[1];
  if (isConstant(firstDifferences)) return { type: "arithmetic", label: "Arithmetic progression", order: 1 };
  if (isGeometric(terms)) return { type: "geometric", label: "Geometric progression", ratio: terms[0] === 0 ? 0 : terms[1] / terms[0] };
  if (isFibonacciLike(terms)) return { type: "fibonacci", label: "Add the previous two terms" };

  const maxOrder = Math.min(3, terms.length - 1);
  const levels = makeDifferenceLevels(terms, maxOrder);
  for (let order = 2; order < levels.length; order += 1) {
    if (isConstant(levels[order])) {
      return { type: "polynomial", label: `Degree-${order} finite-difference pattern`, order };
    }
  }
  return { type: "polynomial", label: "Finite-difference extrapolation", order: maxOrder };
}

export function exploreSequence(rawValue, model = "auto", futureCount = 6, startIndex = 1) {
  const parsed = parseSequence(rawValue);
  if (parsed.error) return { error: parsed.error };
  const terms = parsed.terms;
  const count = Math.max(1, Math.min(12, Math.trunc(Number(futureCount) || 1)));
  const rawStartIndex = Number(startIndex);
  const indexStart = Number.isFinite(rawStartIndex)
    ? Math.max(-100_000, Math.min(100_000, Math.trunc(rawStartIndex)))
    : 1;
  const detected = detectPattern(terms);
  let selected = detected;

  if (model === "arithmetic") selected = { type: "arithmetic", label: "Arithmetic progression", order: 1 };
  if (model === "geometric") selected = { type: "geometric", label: "Geometric progression", ratio: terms[0] === 0 ? 0 : terms[1] / terms[0] };
  if (model === "fibonacci") selected = { type: "fibonacci", label: "Add the previous two terms" };
  if (model === "quadratic") selected = { type: "polynomial", label: "Quadratic finite-difference model", order: 2 };
  if (model === "cubic") selected = { type: "polynomial", label: "Cubic finite-difference model", order: 3 };

  let next;
  let levels;
  if (selected.type === "arithmetic") {
    const differences = terms.slice(1).map((term, index) => term - terms[index]);
    if (!isConstant(differences)) return { error: "These terms do not follow a constant difference. Choose another model or use Auto." };
    const difference = differences[0];
    next = Array.from({ length: count }, (_, index) => terms.at(-1) + difference * (index + 1));
    levels = makeDifferenceLevels([...terms, ...next], 1);
    selected.difference = difference;
  } else if (selected.type === "geometric") {
    if (!isGeometric(terms)) return { error: "These terms do not share a consistent ratio. Choose another model or use Auto." };
    next = [];
    let current = terms.at(-1);
    for (let index = 0; index < count; index += 1) {
      current *= selected.ratio;
      next.push(current);
    }
    levels = makeDifferenceLevels([...terms, ...next], Math.min(3, terms.length - 1));
  } else if (selected.type === "fibonacci") {
    if (!isFibonacciLike(terms)) return { error: "These terms do not follow the previous-two-terms rule." };
    const extended = terms.slice();
    for (let index = 0; index < count; index += 1) extended.push(extended.at(-1) + extended.at(-2));
    next = extended.slice(terms.length);
    levels = makeDifferenceLevels(extended, Math.min(3, extended.length - 1));
  } else {
    if (model !== "auto") {
      const inputDifferences = makeDifferenceLevels(terms, selected.order).at(selected.order);
      if (inputDifferences?.length > 1 && !isConstant(inputDifferences)) {
        return { error: `These terms do not have a constant order-${selected.order} difference. Choose another model or use Auto.` };
      }
    }
    const extension = extendPolynomial(terms, selected.order, count);
    if (extension.error) return extension;
    next = extension.next;
    levels = makeDifferenceLevels([...terms, ...next], selected.order);
  }

  if (next.some((term) => !Number.isFinite(term) || Math.abs(term) > MAX_ABSOLUTE_TERM * 1_000)) {
    return { error: "The next terms exceed the 1 quadrillion display limit." };
  }

  const allTerms = [...terms, ...next];
  const formattedTerms = allTerms.map((value, index) => ({
    index: indexStart + index,
    value,
    isFuture: index >= terms.length,
    difference: index > 0 ? value - allTerms[index - 1] : null,
  }));
  const steps = selected.type === "arithmetic"
    ? [`Compare consecutive terms: each difference is ${selected.difference}.`, `Continue the rule: ${allTerms[terms.length - 1]} + ${selected.difference} = ${next[0]}.`, `Repeat the same difference to generate ${count} future term${count === 1 ? "" : "s"}.`]
    : selected.type === "geometric"
      ? [`Compare consecutive terms: each term is multiplied by ${selected.ratio}.`, `Continue the rule: ${allTerms[terms.length - 1]} × ${selected.ratio} = ${next[0]}.`, `Repeat the ratio to generate ${count} future term${count === 1 ? "" : "s"}.`]
      : selected.type === "fibonacci"
        ? [`Each term after the first two is the sum of the previous two.`, `Continue the rule: ${allTerms[terms.length - 2]} + ${allTerms[terms.length - 1]} = ${next[0]}.`, `Keep adding the previous two terms to extend the sequence.`]
        : [`Build the forward-difference table through order ${selected.order}.`, `Assume the final row continues with ${levels.at(-1).at(-1)}.`, `Add upward through the difference table to produce each next term.`];

  return {
    error: "",
    source: parsed.source,
    inputTerms: terms,
    terms: formattedTerms,
    futureTerms: next,
    pattern: selected,
    detectedPattern: detected,
    levels,
    steps,
    startIndex: indexStart,
  };
}

export function formatSequenceValue(value, precision = 4) {
  if (!Number.isFinite(value)) return "—";
  const places = Math.max(0, Math.min(8, Number(precision) || 0));
  const rounded = Number(value.toFixed(places));
  return Object.is(rounded, -0) ? "0" : rounded.toLocaleString("en-US", { maximumFractionDigits: places });
}
