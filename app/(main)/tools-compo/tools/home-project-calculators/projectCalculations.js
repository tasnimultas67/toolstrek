export const MM_PER_INCH = 25.4;
export const MM_PER_FOOT = 304.8;
export const SQFT_PER_SQM = 10.7639104167;
export const LITERS_PER_US_GALLON = 3.785411784;
export const CURRENCIES = ["USD", "BDT", "GBP", "EUR", "CAD", "AUD", "INR"];

export const STAIR_PROFILES = {
  irc: {
    label: "IRC · one- and two-family residential",
    source: "IRC R311.7 (2021)",
    minRiser: null,
    maxRiser: 196.85,
    targetRiser: 177.8,
    minGoing: 254,
    maxGoing: null,
    maxPitch: null,
    minHeadroom: 2032,
    minWidth: 914.4,
    maxFlight: 3658,
    balance: null,
    note: "Residential dimensional check. Local amendments, landings, handrails, nosings, and other IRC provisions still apply.",
  },
  ibc: {
    label: "IBC · general stairway",
    source: "IBC 1011.5.2 (2024)",
    minRiser: 101.6,
    maxRiser: 177.8,
    targetRiser: 165,
    minGoing: 279.4,
    maxGoing: null,
    maxPitch: null,
    minHeadroom: 2032,
    minWidth: 1117.6,
    lowOccupantWidth: 914.4,
    maxFlight: null,
    balance: null,
    note: "General IBC geometry. Some residential occupancies have a specific exception; check occupancy and adopted edition with the building official.",
  },
  ukPrivate: {
    label: "UK Part K · private stair (England)",
    source: "Approved Document K · Table 1.1, Diagram 1.1",
    minRiser: 150,
    maxRiser: 220,
    targetRiser: 175,
    minGoing: 220,
    maxGoing: 300,
    maxPitch: 42,
    minHeadroom: 2000,
    minWidth: null,
    maxFlight: null,
    balance: { min: 550, max: 700, name: "2 × rise + going" },
    note: "England guidance for private stairs. Scotland, Wales, Northern Ireland, external stairs, and special cases can differ.",
  },
  ukGeneral: {
    label: "UK Part K · general access stair (England)",
    source: "Approved Document K · Table 1.1, Diagram 1.1",
    minRiser: 150,
    maxRiser: 170,
    targetRiser: 160,
    minGoing: 250,
    maxGoing: 400,
    maxPitch: null,
    minHeadroom: 2000,
    minWidth: null,
    maxFlight: null,
    balance: { min: 550, max: 700, name: "2 × rise + going" },
    note: "England guidance for general access stairs; project use and other Part M requirements may affect the design.",
  },
  bnbc: {
    label: "BNBC 2020 · Bangladesh stairway relationship",
    source: "BNBC 2020 · Part III 1.14.5.2; Part IV Table 4.3.5",
    minRiser: 127,
    maxRiser: 229,
    targetRiser: 165,
    minGoing: 203,
    maxGoing: 406,
    maxPitch: null,
    minHeadroom: 2150,
    minWidth: null,
    maxFlight: 3660,
    assemblyMaxFlight: 2440,
    balance: { min: 610, max: 648, name: "2 × rise + tread" },
    note: "Preliminary BNBC dimensional screen; egress stair width, occupancy, fire protection, and the applicable table row must be verified separately.",
  },
};

export function chooseRiserCount(heightMm, profile) {
  if (!Number.isFinite(heightMm) || heightMm <= 0) return 0;
  const lowest = Math.max(2, Math.ceil(heightMm / profile.maxRiser));
  const highest = profile.minRiser ? Math.floor(heightMm / profile.minRiser) : Math.max(lowest, Math.round(heightMm / profile.targetRiser));
  if (lowest > highest) return lowest;
  return Math.min(100, highest, Math.max(lowest, Math.round(heightMm / profile.targetRiser)));
}

export function calculateStair({ heightMm, goingMm, riserCount, profile, clearWidthMm, headroomMm, bnbcAssembly = false, ibcLowOccupant = false }) {
  const valid = heightMm > 0 && goingMm > 0 && riserCount >= 2;
  if (!valid) return { riseMm: 0, treadCount: 0, runMm: 0, pitch: 0, stringerMm: 0, checks: [{ label: "Flight dimensions", pass: false, detail: "Enter a positive floor height and tread going." }], allPass: false };
  const riseMm = heightMm / riserCount;
  const treadCount = riserCount - 1;
  const runMm = treadCount * goingMm;
  const pitch = Math.atan2(riseMm, goingMm) * 180 / Math.PI;
  const flightLimit = profile === STAIR_PROFILES.bnbc && bnbcAssembly ? profile.assemblyMaxFlight : profile.maxFlight;
  const checks = [
    { label: "Riser height", pass: riseMm <= profile.maxRiser && (!profile.minRiser || riseMm >= profile.minRiser), detail: `${riseMm.toFixed(1)} mm · ${profile.minRiser ? `${profile.minRiser}–` : "≤ "}${profile.maxRiser} mm` },
    { label: "Tread going", pass: goingMm >= profile.minGoing && (!profile.maxGoing || goingMm <= profile.maxGoing), detail: `${goingMm.toFixed(1)} mm · ${profile.maxGoing ? `${profile.minGoing}–${profile.maxGoing}` : `≥ ${profile.minGoing}`} mm` },
  ];
  if (profile.balance) {
    const value = 2 * riseMm + goingMm;
    checks.push({ label: profile.balance.name, pass: value >= profile.balance.min && value <= profile.balance.max, detail: `${value.toFixed(1)} mm · ${profile.balance.min}–${profile.balance.max} mm` });
  }
  if (profile.maxPitch) checks.push({ label: "Stair pitch", pass: pitch <= profile.maxPitch, detail: `${pitch.toFixed(1)}° · maximum ${profile.maxPitch}°` });
  if (flightLimit) checks.push({ label: "Flight rise", pass: heightMm <= flightLimit, detail: `${heightMm.toFixed(0)} mm · maximum ${flightLimit} mm between landings` });
  if (profile.minHeadroom) checks.push({ label: "Entered headroom", pass: headroomMm >= profile.minHeadroom, detail: `${headroomMm.toFixed(0)} mm · minimum ${profile.minHeadroom} mm` });
  const minimumWidth = profile === STAIR_PROFILES.ibc && ibcLowOccupant ? profile.lowOccupantWidth : profile.minWidth;
  if (minimumWidth) checks.push({ label: "Clear stair width", pass: clearWidthMm >= minimumWidth, detail: `${clearWidthMm.toFixed(0)} mm · minimum ${minimumWidth} mm for selected occupancy` });
  return { riseMm, treadCount, runMm, pitch, stringerMm: Math.hypot(heightMm, runMm), checks, allPass: checks.every((check) => check.pass) };
}

export function estimateTinMix(requiredLiters, packs) {
  const cleanPacks = packs.map((pack) => ({ sizeLiters: Number(pack.sizeLiters), price: Math.max(0, Number(pack.price) || 0) })).filter((pack) => pack.sizeLiters > 0 && Number.isFinite(pack.sizeLiters));
  if (requiredLiters <= 0 || !cleanPacks.length) return { counts: [], totalLiters: 0, cost: 0, extraLiters: 0 };
  const scale = 10;
  const target = Math.max(1, Math.ceil(requiredLiters * scale));
  const packUnits = cleanPacks.map((pack) => Math.max(1, Math.round(pack.sizeLiters * scale)));
  const limit = target + Math.max(...packUnits);
  const costs = new Float64Array(limit + 1);
  costs.fill(Infinity);
  costs[0] = 0;
  const previousPack = new Int16Array(limit + 1);
  previousPack.fill(-1);
  for (let volume = 1; volume <= limit; volume += 1) {
    for (let index = 0; index < cleanPacks.length; index += 1) {
      const prior = volume - packUnits[index];
      if (prior < 0 || !Number.isFinite(costs[prior])) continue;
      const candidate = costs[prior] + cleanPacks[index].price;
      if (candidate < costs[volume]) {
        costs[volume] = candidate;
        previousPack[volume] = index;
      }
    }
  }
  let best = -1;
  for (let volume = target; volume <= limit; volume += 1) {
    if (Number.isFinite(costs[volume]) && (best < 0 || costs[volume] < costs[best] || costs[volume] === costs[best] && volume < best)) best = volume;
  }
  if (best < 0) return { counts: [], totalLiters: 0, cost: 0, extraLiters: 0 };
  const counts = cleanPacks.map(() => 0);
  let remaining = best;
  while (remaining > 0 && previousPack[remaining] >= 0) {
    const index = previousPack[remaining];
    counts[index] += 1;
    remaining -= packUnits[index];
  }
  const totalLiters = best / scale;
  return { counts, totalLiters, cost: costs[best], extraLiters: Math.max(0, totalLiters - requiredLiters) };
}

export function formatMoney(value, currency) {
  try { return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(value); }
  catch { return `${currency} ${Number(value).toFixed(2)}`; }
}

export function estimateGroutKg({ areaSqM, tileWidthMm, tileLengthMm, jointMm, depthMm, wastePercent }) {
  if (!areaSqM || !tileWidthMm || !tileLengthMm || !jointMm || !depthMm) return 0;
  const kgPerSquareMeter = ((tileWidthMm + tileLengthMm) / (tileWidthMm * tileLengthMm)) * jointMm * depthMm * 1.6;
  return areaSqM * kgPerSquareMeter * (1 + wastePercent / 100);
}
