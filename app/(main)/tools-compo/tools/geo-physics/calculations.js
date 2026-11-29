export const DEG = Math.PI / 180;
export const RAD = 180 / Math.PI;
export const ELLIPSOIDS = {
  wgs84: { label: "WGS 84", a: 6378137, inverseFlattening: 298.257223563 },
  grs80: { label: "GRS 80 / NAD 83", a: 6378137, inverseFlattening: 298.257222101 },
  clarke1866: { label: "Clarke 1866 / NAD 27", a: 6378206.4, inverseFlattening: 294.9786982 },
};

const wrapRadians = (value) => ((value + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
const bearingDegrees = (value) => (value * RAD + 360) % 360;

export function geodesicInverse({ lat1, lon1, lat2, lon2, a, inverseFlattening }) {
  const phi1 = lat1 * DEG;
  const phi2 = lat2 * DEG;
  const L = wrapRadians((lon2 - lon1) * DEG);
  const f = 1 / inverseFlattening;
  const b = a * (1 - f);
  const U1 = Math.atan((1 - f) * Math.tan(phi1));
  const U2 = Math.atan((1 - f) * Math.tan(phi2));
  const sinU1 = Math.sin(U1); const cosU1 = Math.cos(U1);
  const sinU2 = Math.sin(U2); const cosU2 = Math.cos(U2);
  let lambda = L;
  let converged = false;
  let sinSigma = 0; let cosSigma = 1; let sigma = 0; let sinAlpha = 0; let cosSqAlpha = 1; let cos2SigmaM = 0;
  for (let i = 0; i < 200; i += 1) {
    const sinLambda = Math.sin(lambda); const cosLambda = Math.cos(lambda);
    sinSigma = Math.hypot(cosU2 * sinLambda, cosU1 * sinU2 - sinU1 * cosU2 * cosLambda);
    if (sinSigma === 0) return { distance: 0, initialBearing: null, finalBearing: null, converged: true, method: "vincenty" };
    cosSigma = sinU1 * sinU2 + cosU1 * cosU2 * cosLambda;
    sigma = Math.atan2(sinSigma, cosSigma);
    sinAlpha = cosU1 * cosU2 * sinLambda / sinSigma;
    cosSqAlpha = 1 - sinAlpha * sinAlpha;
    cos2SigmaM = cosSqAlpha < 1e-15 ? 0 : cosSigma - 2 * sinU1 * sinU2 / cosSqAlpha;
    const C = f / 16 * cosSqAlpha * (4 + f * (4 - 3 * cosSqAlpha));
    const previous = lambda;
    lambda = L + (1 - C) * f * sinAlpha * (sigma + C * sinSigma * (cos2SigmaM + C * cosSigma * (-1 + 2 * cos2SigmaM * cos2SigmaM)));
    if (Math.abs(lambda - previous) < 1e-12) { converged = true; break; }
  }
  if (converged) {
    const uSq = cosSqAlpha * (a * a - b * b) / (b * b);
    const A = 1 + uSq / 16384 * (4096 + uSq * (-768 + uSq * (320 - 175 * uSq)));
    const B = uSq / 1024 * (256 + uSq * (-128 + uSq * (74 - 47 * uSq)));
    const deltaSigma = B * sinSigma * (cos2SigmaM + B / 4 * (cosSigma * (-1 + 2 * cos2SigmaM ** 2) - B / 6 * cos2SigmaM * (-3 + 4 * sinSigma ** 2) * (-3 + 4 * cos2SigmaM ** 2)));
    const initialBearing = Math.atan2(cosU2 * Math.sin(lambda), cosU1 * sinU2 - sinU1 * cosU2 * Math.cos(lambda));
    const finalBearing = Math.atan2(cosU1 * Math.sin(lambda), -sinU1 * cosU2 + cosU1 * sinU2 * Math.cos(lambda));
    return { distance: b * A * (sigma - deltaSigma), initialBearing: bearingDegrees(initialBearing), finalBearing: bearingDegrees(finalBearing), converged: true, method: "vincenty" };
  }
  const dPhi = phi2 - phi1;
  const sinDphi = Math.sin(dPhi / 2); const sinDLambda = Math.sin(L / 2);
  const h = Math.max(0, Math.min(1, sinDphi ** 2 + Math.cos(phi1) * Math.cos(phi2) * sinDLambda ** 2));
  const central = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  const meanRadius = (2 * a + b) / 3;
  const initialBearing = Math.atan2(Math.sin(L) * Math.cos(phi2), Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(L));
  const finalBearing = Math.atan2(Math.sin(L) * Math.cos(phi1), -Math.sin(phi1) * Math.cos(phi2) + Math.cos(phi1) * Math.sin(phi2) * Math.cos(L));
  return { distance: meanRadius * central, initialBearing: bearingDegrees(initialBearing), finalBearing: bearingDegrees(finalBearing), converged: false, method: "spherical fallback" };
}

export const AREA_UNIT_DEFINITIONS = [
  { id: "sqft", label: "Square feet", symbol: "ft²", factor: 1, group: "Imperial" },
  { id: "sqm", label: "Square metres", symbol: "m²", factor: 10.7639104167097, group: "Metric" },
  { id: "acre", label: "Acre", symbol: "ac", factor: 43560, group: "Common" },
  { id: "hectare", label: "Hectare", symbol: "ha", factor: 107639.104167097, group: "Metric" },
  { id: "decimal", label: "Decimal / shotangsho", symbol: "dec", factor: 435.6, group: "South Asian" },
  { id: "bigha", label: "Bigha · regional", symbol: "bigha", regional: true, key: "bighaSqFt", group: "South Asian" },
  { id: "katha", label: "Katha / kattha · regional", symbol: "katha", regional: true, key: "kathaSqFt", group: "South Asian" },
  { id: "marla", label: "Marla · regional", symbol: "marla", regional: true, key: "marlaSqFt", group: "South Asian" },
  { id: "kanal", label: "Kanal · regional", symbol: "kanal", regional: true, key: "kanalSqFt", group: "South Asian" },
  { id: "guntha", label: "Guntha / gunta", symbol: "guntha", factor: 1089, group: "South Asian" },
  { id: "sqyd", label: "Square yards", symbol: "yd²", factor: 9, group: "Imperial" },
  { id: "sqkm", label: "Square kilometres", symbol: "km²", factor: 10763910410.7, group: "Metric" },
];

export const LAND_PROFILES = {
  bangladesh: { label: "Bangladesh · common land measures", bighaSqFt: 14400, kathaSqFt: 720, marlaSqFt: 272.25, kanalSqFt: 5445, sourceNote: "Ministry of Land: 1 bigha = 20 katha; 1 katha ≈ 720 ft²; decimal ≈ 435.6 ft². Traditional references round some relationships.", source: "https://minland.gov.bd/pages/static-pages/694032ae35ce18e1c0560717" },
  westBengal: { label: "West Bengal · common land measures", bighaSqFt: 14400, kathaSqFt: 720, marlaSqFt: 272.25, kanalSqFt: 5445, sourceNote: "West Bengal Registration Department: 1 bigha = 14,400 ft² = 20 katha; 1 katha = 720 ft².", source: "https://wbregistration.gov.in/Help/FAQs.pdf" },
  assam: { label: "Assam · land-record convention", bighaSqFt: 2880, kathaSqFt: 720, marlaSqFt: 272.25, kanalSqFt: 5445, sourceNote: "Government of India land-record standards: Assam bigha = 4 katha = 2,880 ft²; Assam katha = 720 ft².", source: "https://docs.apisetu.gov.in/document-central/mdds/Annexure.html" },
  nepal: { label: "Nepal Terai · bigha–kattha", bighaSqFt: 72900, kathaSqFt: 3645, marlaSqFt: 272.25, kanalSqFt: 5445, sourceNote: "Nepal government land-office references: 1 bigha = 20 kattha = 72,900 ft²; local records and district practice should be confirmed.", source: "https://www.dolma.gov.np/uploads/files/MLV%202079-080/%E0%A4%A8%E0%A5%8D%E0%A4%AF%E0%A5%82%E0%A4%A8%E0%A4%A4%E0%A4%AE%20%E0%A4%AE%E0%A5%82%E0%A4%B2%E0%A5%8D%E0%A4%AF%E0%A4%BE%E2%80%8C%E0%A4%95%E0%A4%A8%202080-81/%E0%A4%A7%E0%A4%A8%E0%A4%97%E0%A4%A2%E0%A5%80%20%E0%A4%95%E0%A5%88%E0%A4%B2%E0%A4%BE%E0%A4%B2%E0%A5%80.pdf" },
  pucca: { label: "North India · pucca bigha reference", bighaSqFt: 27225, kathaSqFt: 1361.25, marlaSqFt: 272.25, kanalSqFt: 5445, sourceNote: "Reference convention: 1 bigha = 165 ft × 165 ft = 27,225 ft². Bigha/katha definitions vary by state and district; edit these values to match your land record.", source: "https://docs.apisetu.gov.in/document-central/mdds/Annexure.html" },
  ict: { label: "Pakistan ICT · revenue marla/kanal", bighaSqFt: 27225, kathaSqFt: 720, marlaSqFt: 272.25, kanalSqFt: 5445, sourceNote: "Capital Development Authority land-measurement rules: 1 marla = 272.25 ft²; 1 kanal = 20 marlas = 5,445 ft². Bigha and katha remain editable reference values.", source: "https://www.cda.gov.pk/public/Assets/pdf/1699885359_5d97b215_9a53_44b9_9d8d_d31e55ff0d4d_.pdf" },
};

export function projectileVacuum({ speed, angleDegrees, launchHeight, landingHeight, gravity }) {
  const theta = angleDegrees * DEG;
  const vx = speed * Math.cos(theta);
  const vy = speed * Math.sin(theta);
  const discriminant = vy * vy + 2 * gravity * (launchHeight - landingHeight);
  if (speed < 0 || gravity <= 0 || discriminant < 0 || vx < 0.000001) return null;
  const flightTime = (vy + Math.sqrt(discriminant)) / gravity;
  if (!Number.isFinite(flightTime) || flightTime <= 0) return null;
  const peakTime = vy > 0 ? Math.min(flightTime, vy / gravity) : 0;
  const peakHeight = launchHeight + vy ** 2 / (2 * gravity);
  const range = vx * flightTime;
  const samples = Math.min(160, Math.max(32, Math.ceil(flightTime * 3)));
  const points = Array.from({ length: samples + 1 }, (_, index) => {
    const time = flightTime * index / samples;
    return { x: vx * time, y: Math.max(landingHeight, launchHeight + vy * time - 0.5 * gravity * time ** 2) };
  });
  points[points.length - 1] = { x: range, y: landingHeight };
  return { flightTime, peakTime, peakHeight, riseAboveLaunch: peakHeight - launchHeight, range, peakX: vx * peakTime, impactSpeed: Math.hypot(vx, vy - gravity * flightTime), impactAngle: Math.atan2(vy - gravity * flightTime, vx) * RAD, points, model: "vacuum" };
}

function derivative(state, params) {
  const [x, y, vx, vy] = state;
  const relativeX = vx - params.wind;
  const relativeY = vy;
  const relativeSpeed = Math.hypot(relativeX, relativeY);
  const dragScale = 0.5 * params.airDensity * params.dragCoefficient * params.area / params.mass * relativeSpeed;
  return [vx, vy, -dragScale * relativeX, -params.gravity - dragScale * relativeY];
}

function addScaled(state, change, scale) {
  return state.map((value, index) => value + change[index] * scale);
}

function rk4(state, dt, params) {
  const k1 = derivative(state, params);
  const k2 = derivative(addScaled(state, k1, dt / 2), params);
  const k3 = derivative(addScaled(state, k2, dt / 2), params);
  const k4 = derivative(addScaled(state, k3, dt), params);
  return state.map((value, index) => value + dt / 6 * (k1[index] + 2 * k2[index] + 2 * k3[index] + k4[index]));
}

export function projectileWithDrag({ speed, angleDegrees, launchHeight, landingHeight, gravity, wind = 0, airDensity = 1.225, dragCoefficient = 0.47, area = 0.01, mass = 0.15 }) {
  if (speed < 0 || gravity <= 0 || speed * Math.cos(angleDegrees * DEG) < 0.000001) return null;
  const theta = angleDegrees * DEG;
  const initialVerticalSpeed = speed * Math.sin(theta);
  if (launchHeight <= landingHeight && initialVerticalSpeed <= 0) return null;
  const vacuum = projectileVacuum({ speed, angleDegrees, launchHeight, landingHeight, gravity });
  const timeEstimate = vacuum?.flightTime || Math.max(1, speed / gravity * 2);
  const dt = Math.max(0.0005, Math.min(0.025, timeEstimate / 5000));
  const stride = Math.max(1, Math.floor(0.025 / dt));
  const params = { gravity, wind, airDensity, dragCoefficient, area, mass };
  let state = [0, launchHeight, speed * Math.cos(theta), speed * Math.sin(theta)];
  let time = 0; let maxY = launchHeight; let peakTime = 0; let peakX = 0;
  let points = [{ x: 0, y: launchHeight }];
  let steps = 0;
  let hasReachedLandingHeight = launchHeight >= landingHeight;
  let landed = false;
  while (!landed && time <= Math.min(1200, timeEstimate * 4 + 30) && steps < 60000) {
    const next = rk4(state, dt, params);
    time += dt; steps += 1;
    if (next[1] > maxY) { maxY = next[1]; peakTime = time; peakX = next[0]; }
    if (next[1] >= landingHeight) hasReachedLandingHeight = true;
    if (steps % stride === 0 && next[1] >= landingHeight) points.push({ x: next[0], y: next[1] });
    if (hasReachedLandingHeight && state[1] >= landingHeight && next[1] < landingHeight) {
      const portion = (state[1] - landingHeight) / Math.max(1e-12, state[1] - next[1]);
      const impact = state.map((value, index) => value + (next[index] - value) * portion);
      time -= dt * (1 - portion);
      state = impact;
      landed = true;
      break;
    }
    state = next;
  }
  if (!landed || steps >= 60000 || time > 1200) return null;
  points.push({ x: state[0], y: landingHeight });
  return { flightTime: time, peakTime, peakHeight: maxY, riseAboveLaunch: maxY - launchHeight, range: state[0], impactSpeed: Math.hypot(state[2], state[3]), impactAngle: Math.atan2(state[3], state[2]) * RAD, points, peakX, model: "quadratic drag" };
}
