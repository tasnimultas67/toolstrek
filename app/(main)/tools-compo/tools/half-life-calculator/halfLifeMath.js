export const TIME_UNITS = {
  s: { label: "Seconds", seconds: 1 },
  min: { label: "Minutes", seconds: 60 },
  h: { label: "Hours", seconds: 3600 },
  d: { label: "Days", seconds: 86400 },
  wk: { label: "Weeks", seconds: 604800 },
  mo: { label: "Months · 30.4375 days", seconds: 2_629_800 },
  yr: { label: "Years · 365.25 days", seconds: 31_557_600 },
};

export function calculateHalfLife({ initial, halfLife, halfLifeUnit, elapsed, elapsedUnit, resultUnit, target }) {
  const amount = Number(initial);
  const period = Number(halfLife);
  const duration = Number(elapsed);
  const targetAmount = target === "" || target === undefined ? null : Number(target);
  if (!Number.isFinite(amount) || amount <= 0) return { error: "Enter an initial amount greater than zero." };
  if (!Number.isFinite(period) || period <= 0) return { error: "Half-life must be greater than zero." };
  if (!Number.isFinite(duration) || duration < 0) return { error: "Elapsed time cannot be negative." };
  if (targetAmount !== null && (!Number.isFinite(targetAmount) || targetAmount < 0 || targetAmount > amount)) return { error: "The target amount must be between zero and the initial amount." };
  const halfLifeSeconds = period * (TIME_UNITS[halfLifeUnit]?.seconds || 0);
  const elapsedSeconds = duration * (TIME_UNITS[elapsedUnit]?.seconds || 0);
  const outputScale = TIME_UNITS[resultUnit]?.seconds;
  if (!halfLifeSeconds || !Number.isFinite(halfLifeSeconds) || !Number.isFinite(elapsedSeconds) || !outputScale) return { error: "Choose supported time units and finite durations." };
  const halfLifeInOutputUnit = halfLifeSeconds / outputScale;
  const elapsedInOutputUnit = elapsedSeconds / outputScale;
  if (!Number.isFinite(halfLifeInOutputUnit) || !Number.isFinite(elapsedInOutputUnit) || halfLifeInOutputUnit > Number.MAX_VALUE / 4 || elapsedInOutputUnit > Number.MAX_VALUE / 4) return { error: "These durations are too large to graph or format safely. Use a smaller time value or a larger unit." };
  const halfLivesPassed = elapsedSeconds / halfLifeSeconds;
  const remaining = amount * (0.5 ** halfLivesPassed);
  const decayConstant = Math.LN2 / halfLifeInOutputUnit;
  const timeToTarget = targetAmount === null ? null : targetAmount === 0 ? Infinity : targetAmount >= amount ? 0 : ((Math.log(amount) - Math.log(targetAmount)) / Math.LN2) * halfLifeInOutputUnit;
  if (targetAmount > 0 && !Number.isFinite(timeToTarget)) return { error: "The target time exceeds the supported numeric range. Try a closer target amount or a larger time unit." };
  return {
    error: "",
    initial: amount,
    remaining,
    decayed: Math.max(0, amount - remaining),
    percentRemaining: (remaining / amount) * 100,
    halfLivesPassed,
    elapsedInOutputUnit: elapsedInOutputUnit,
    halfLifeInOutputUnit,
    decayConstant,
    timeToTarget,
    resultUnit,
    target: targetAmount,
  };
}
