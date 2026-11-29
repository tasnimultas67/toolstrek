"use client";

import { useMemo, useState } from "react";
import { ArrowDownToLine, Check, Clipboard, Crosshair, Gauge, Settings2, Wind } from "lucide-react";
import StudioPage from "../StudioPage";
import { StudioCard, StudioStat } from "../StudioUI";
import { GeoNumber, GeoSelect, GeoToggle } from "./GeoPhysicsFields";
import { ProjectilePlot } from "./GeoPhysicsGraphics";
import { projectileVacuum, projectileWithDrag } from "./calculations";

const SPEED_UNITS = { ms: { label: "Metres per second", symbol: "m/s", factor: 1 }, kmh: { label: "Kilometres per hour", symbol: "km/h", factor: 1 / 3.6 }, mph: { label: "Miles per hour", symbol: "mph", factor: 0.44704 }, fts: { label: "Feet per second", symbol: "ft/s", factor: 0.3048 } };
const DISTANCE_UNITS = { m: { label: "Metres", symbol: "m", factor: 1 }, km: { label: "Kilometres", symbol: "km", factor: 1000 }, ft: { label: "Feet", symbol: "ft", factor: 0.3048 }, mi: { label: "Miles", symbol: "mi", factor: 1609.344 } };
const GRAVITY_PRESETS = { earth: { label: "Earth", value: 9.80665 }, moon: { label: "Moon", value: 1.625 }, mars: { label: "Mars", value: 3.721 }, custom: { label: "Custom", value: 9.80665 } };
const parse = (value) => value === "" || !Number.isFinite(Number(value)) ? null : Number(value);
const format = (value, digits = 2) => Number.isFinite(value) ? value.toLocaleString(undefined, { maximumFractionDigits: digits, minimumFractionDigits: digits }) : "—";

export default function ProjectileMotionCalculator() {
  const [speed, setSpeed] = useState("25");
  const [speedUnit, setSpeedUnit] = useState("ms");
  const [angle, setAngle] = useState("42");
  const [launchHeight, setLaunchHeight] = useState("1.5");
  const [landingHeight, setLandingHeight] = useState("0");
  const [gravityPreset, setGravityPreset] = useState("earth");
  const [customGravity, setCustomGravity] = useState("9.80665");
  const [outputUnit, setOutputUnit] = useState("m");
  const [precision, setPrecision] = useState("2");
  const [useDrag, setUseDrag] = useState(false);
  const [mass, setMass] = useState("0.15");
  const [dragCoefficient, setDragCoefficient] = useState("0.47");
  const [area, setArea] = useState("0.01");
  const [airDensity, setAirDensity] = useState("1.225");
  const [wind, setWind] = useState("0");
  const [copied, setCopied] = useState(false);
  const speedFactor = SPEED_UNITS[speedUnit]?.factor || 1;
  const distance = DISTANCE_UNITS[outputUnit] || DISTANCE_UNITS.m;
  const speedMps = (parse(speed) ?? NaN) * speedFactor;
  const angleValue = parse(angle) ?? NaN;
  const launch = parse(launchHeight) ?? NaN;
  const landing = parse(landingHeight) ?? NaN;
  const gravity = gravityPreset === "custom" ? parse(customGravity) ?? NaN : GRAVITY_PRESETS[gravityPreset].value;
  const dragValues = [parse(mass), parse(dragCoefficient), parse(area), parse(airDensity), parse(wind)];
  const valid = Number.isFinite(speedMps) && speedMps >= 0 && angleValue > -89.9 && angleValue < 89.9 && Number.isFinite(launch) && Number.isFinite(landing) && gravity > 0 && (!useDrag || dragValues.slice(0, 4).every((value) => value !== null && value > 0) && dragValues[4] !== null);
  const result = useMemo(() => {
    if (!valid) return null;
    const params = { speed: speedMps, angleDegrees: angleValue, launchHeight: launch, landingHeight: landing, gravity };
    return useDrag ? projectileWithDrag({ ...params, mass: parse(mass) ?? NaN, dragCoefficient: parse(dragCoefficient) ?? NaN, area: parse(area) ?? NaN, airDensity: parse(airDensity) ?? NaN, wind: parse(wind) ?? NaN }) : projectileVacuum(params);
  }, [valid, speedMps, angleValue, launch, landing, gravity, useDrag, mass, dragCoefficient, area, airDensity, wind]);
  const digits = Number(precision);
  const formatDistance = (meters) => `${format(meters / distance.factor, digits)} ${distance.symbol}`;
  const formatSpeed = (metersPerSecond) => `${format(metersPerSecond / speedFactor, digits)} ${SPEED_UNITS[speedUnit].symbol}`;
  const copy = async () => {
    if (!result) return;
    const report = ["PROJECTILE MOTION", `Model: ${useDrag ? "Quadratic drag (RK4 numerical integration)" : "Ideal projectile · no air resistance"}`, `Launch speed: ${formatSpeed(speedMps)}`, `Launch angle: ${format(angleValue, digits)}°`, `Gravity: ${format(gravity, digits)} m/s²`, `Flight time: ${format(result.flightTime, digits)} s`, `Horizontal range: ${formatDistance(result.range)}`, `Peak height: ${formatDistance(result.peakHeight)}`, `Rise above launch: ${formatDistance(result.riseAboveLaunch)}`, `Impact speed: ${formatSpeed(result.impactSpeed)}`].join("\n");
    try { await navigator.clipboard.writeText(report); setCopied(true); window.setTimeout(() => setCopied(false), 1600); } catch { setCopied(false); }
  };

  return <StudioPage title="Projectile Motion Calculator" description="Explore a projectile's flight time, range, and peak height from launch speed, angle, and elevation. Draw the trajectory to scale, then add drag, wind, and custom gravity for a richer model." category="Calculator" href="/tools/projectile-motion-calculator" icon={Crosshair} badge="Motion Analysis Studio">
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><StudioStat label="Horizontal range" value={result ? formatDistance(result.range) : "—"} icon={Crosshair} /><StudioStat label="Peak height" value={result ? formatDistance(result.peakHeight) : "—"} icon={ArrowDownToLine} /><StudioStat label="Time in air" value={result ? `${format(result.flightTime, digits)} s` : "—"} icon={Gauge} /><StudioStat label="Motion model" value={useDrag ? "Drag + wind" : "Ideal flight"} icon={useDrag ? Wind : Settings2} /></div>
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(300px,.8fr)_minmax(0,1.2fr)]">
      <div className="space-y-5">
        <StudioCard className="p-5 sm:p-6"><div className="flex items-start gap-3"><span className="rounded-xl bg-purple-100 p-2.5 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Crosshair className="h-5 w-5" /></span><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Launch conditions</h2><p className="mt-1 text-sm leading-5 text-slate-500">Set the initial velocity and both elevations. The chart and all results update as you edit.</p></div></div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2"><GeoNumber id="projectile-speed" label="Launch speed" value={speed} onChange={setSpeed} min="0" step="any" /><GeoSelect id="projectile-speed-unit" label="Speed unit" value={speedUnit} onChange={setSpeedUnit} options={Object.entries(SPEED_UNITS).map(([key, unit]) => [key, `${unit.label} (${unit.symbol})`])} /><GeoNumber id="projectile-angle" label="Launch angle" value={angle} onChange={setAngle} unit="°" min="-89.8" max="89.8" step="any" help="Measured above horizontal; a negative angle launches downward." /><GeoSelect id="projectile-gravity" label="Gravity model" value={gravityPreset} onChange={setGravityPreset} options={Object.entries(GRAVITY_PRESETS).map(([key, preset]) => [key, `${preset.label}${key === "custom" ? "" : ` · ${preset.value} m/s²`}`])} /><GeoNumber id="projectile-launch-height" label="Launch height" value={launchHeight} onChange={setLaunchHeight} unit="m" step="any" /><GeoNumber id="projectile-landing-height" label="Landing elevation" value={landingHeight} onChange={setLandingHeight} unit="m" step="any" />{gravityPreset === "custom" && <GeoNumber id="projectile-custom-gravity" label="Custom gravity" value={customGravity} onChange={setCustomGravity} unit="m/s²" min="0.0001" step="any" />}</div>
          {!valid && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/30 dark:text-rose-200">Check the launch values. Speed must be non-negative, angle must be between −89.9° and 89.9°, and gravity must be positive.</p>}
          {valid && !result && <p role="status" className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950/30 dark:text-amber-200">This trajectory does not reach the selected landing elevation with the current inputs. Adjust the angle, launch height, or model settings.</p>}
          <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 dark:border-slate-800 sm:grid-cols-2"><GeoSelect id="projectile-distance-unit" label="Chart & result distance" value={outputUnit} onChange={setOutputUnit} options={Object.entries(DISTANCE_UNITS).map(([key, unit]) => [key, `${unit.label} (${unit.symbol})`])} /><GeoSelect id="projectile-precision" label="Displayed precision" value={precision} onChange={setPrecision} options={[["0", "Whole number"], ["1", "1 decimal"], ["2", "2 decimals"], ["3", "3 decimals"], ["4", "4 decimals"]]} /></div>
          <div className="mt-5"><GeoToggle checked={useDrag} onChange={setUseDrag} label="Include aerodynamic drag and wind" description="Uses a numerical quadratic-drag model. Adjust object and air properties below; this is an estimate, not a validated ballistic solver." /></div>
          {useDrag && <div className="mt-4 rounded-2xl border border-slate-200 p-4 dark:border-slate-800"><div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-200"><Wind className="h-4 w-4 text-purple-600" />Object & atmosphere</div><div className="grid gap-3 sm:grid-cols-2"><GeoNumber id="projectile-mass" label="Mass" value={mass} onChange={setMass} unit="kg" min="0.0001" step="any" /><GeoNumber id="projectile-cd" label="Drag coefficient" value={dragCoefficient} onChange={setDragCoefficient} min="0.0001" step="any" help="Typical sphere ≈ 0.47; shape dependent." /><GeoNumber id="projectile-area" label="Frontal area" value={area} onChange={setArea} unit="m²" min="0.000001" step="any" /><GeoNumber id="projectile-density" label="Air density" value={airDensity} onChange={setAirDensity} unit="kg/m³" min="0.000001" step="any" /><GeoNumber id="projectile-wind" label="Horizontal wind" value={wind} onChange={setWind} unit="m/s" step="any" help="Positive wind blows downrange; negative is a headwind." /></div></div>}
        </StudioCard>
      </div>
      <div className="space-y-5">
        <StudioCard className="overflow-hidden"><div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 p-5 dark:border-slate-800"><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Trajectory plot</h2><p className="mt-1 text-xs text-slate-500">Proportional axes · launch, apex, and landing are marked</p></div><button type="button" onClick={copy} disabled={!result} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-purple-300 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"><Clipboard className="h-4 w-4" />{copied ? "Copied" : "Copy report"}</button></div><div className="bg-gradient-to-br from-slate-50 via-white to-indigo-50/70 p-3 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/20 sm:p-5"><ProjectilePlot result={result ? { ...result, range: result.range / distance.factor, peakHeight: result.peakHeight / distance.factor, peakX: (result.peakX ?? result.range / 2) / distance.factor, points: result.points.map((point) => ({ x: point.x / distance.factor, y: point.y / distance.factor })) } : null} landingHeight={landing / distance.factor} unitLabel={distance.symbol} peakLabel={result ? formatDistance(result.peakHeight) : "—"} rangeLabel={result ? formatDistance(result.range) : "—"} /></div><div className="flex items-start gap-2 border-t border-slate-100 p-4 text-xs leading-5 text-slate-500 dark:border-slate-800"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />{useDrag ? "Numerically integrated with quadratic drag and horizontal wind using fourth-order Runge–Kutta." : "Ideal model assumes constant gravity, level atmosphere, and no aerodynamic drag or wind."} Plot is a mathematical visualization, not a safety or aiming tool.</div></StudioCard>
        <StudioCard className="p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Flight breakdown</h2><p className="mt-1 text-xs text-slate-500">Computed for {useDrag ? "the selected drag model" : "constant-gravity ideal motion"}</p></div><span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700 dark:bg-purple-950/40 dark:text-purple-300">g = {format(gravity, digits)} m/s²</span></div><div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/60"><div className="text-xs font-semibold text-slate-500">Horizontal range</div><div className="mt-1 text-xl font-extrabold tabular-nums text-slate-900 dark:text-white">{result ? formatDistance(result.range) : "—"}</div></div><div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/60"><div className="text-xs font-semibold text-slate-500">Maximum height</div><div className="mt-1 text-xl font-extrabold tabular-nums text-slate-900 dark:text-white">{result ? formatDistance(result.peakHeight) : "—"}</div><div className="mt-1 text-[11px] text-slate-500">{result ? `${formatDistance(result.riseAboveLaunch)} above launch` : ""}</div></div><div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/60"><div className="text-xs font-semibold text-slate-500">Flight time</div><div className="mt-1 text-xl font-extrabold tabular-nums text-slate-900 dark:text-white">{result ? `${format(result.flightTime, digits)} s` : "—"}</div><div className="mt-1 text-[11px] text-slate-500">Apex at {result ? `${format(result.peakTime, digits)} s` : "—"}</div></div><div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/60"><div className="text-xs font-semibold text-slate-500">Impact velocity</div><div className="mt-1 text-xl font-extrabold tabular-nums text-slate-900 dark:text-white">{result ? formatSpeed(result.impactSpeed) : "—"}</div><div className="mt-1 text-[11px] text-slate-500">Impact angle {result ? `${format(result.impactAngle, digits)}°` : "—"}</div></div></div></StudioCard>
      </div>
    </div>
  </StudioPage>;
}
