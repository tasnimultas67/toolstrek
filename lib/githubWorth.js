function nonNegativeNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, number) : 0;
}

export function calculateGitHubWorthCents({ followers, totalStars, contributions }) {
  return Math.round(
    nonNegativeNumber(followers) * 45 +
      nonNegativeNumber(totalStars) * 75 +
      nonNegativeNumber(contributions) * 25,
  );
}
