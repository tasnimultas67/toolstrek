"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, Check, Clipboard, Compass, Globe, LocateFixed, MapPin, Ruler, Settings2 } from "lucide-react";
import StudioPage from "../StudioPage";
import { GeoNumber, GeoSelect } from "./GeoPhysicsFields";
import { GeodesicGraphic } from "./GeoPhysicsGraphics";
import { DEG, ELLIPSOIDS, geodesicInverse } from "./calculations";
import { StudioCard, StudioStat } from "../StudioUI";

const EXAMPLES = {
  dhaka: { label: "Dhaka → Chattogram", start: [23.8103, 90.4125], end: [22.3569, 91.7832] },
  london: { label: "London → Paris", start: [51.5072, -0.1276], end: [48.8566, 2.3522] },
  nyc: { label: "New York → Los Angeles", start: [40.7128, -74.006], end: [34.0522, -118.2437] },
  tokyo: { label: "Singapore → Tokyo", start: [1.3521, 103.8198], end: [35.6762, 139.6503] },
};
const DISTANCE_UNITS = { km: { label: "Kilometres", factor: 1000, symbol: "km" }, mi: { label: "Miles", factor: 1609.344, symbol: "mi" }, nm: { label: "Nautical miles", factor: 1852, symbol: "nmi" }, m: { label: "Metres", factor: 1, symbol: "m" } };
const number = (value) => value === "" || value == null || !Number.isFinite(Number(value)) ? null : Number(value);
const formatBearing = (value) => value == null ? "—" : `${value.toFixed(2)}°`;

export default function GeodeticDistanceCalculator() {
  const [origin, setOrigin] = useState("Dhaka");
  const [destination, setDestination] = useState("Chattogram");
  const [lat1, setLat1] = useState("23.8103");
  const [lon1, setLon1] = useState("90.4125");
  const [lat2, setLat2] = useState("22.3569");
  const [lon2, setLon2] = useState("91.7832");
  const [height1, setHeight1] = useState("0");
  const [height2, setHeight2] = useState("0");
  const [useElevation, setUseElevation] = useState(false);
  const [ellipsoidKey, setEllipsoidKey] = useState("wgs84");
  const [customA, setCustomA] = useState("6378137");
  const [customInverseF, setCustomInverseF] = useState("298.257223563");
  const [distanceUnit, setDistanceUnit] = useState("km");
  const [precision, setPrecision] = useState("2");
  const [copied, setCopied] = useState(false);
  const ellipsoid = useMemo(() => ellipsoidKey === "custom" ? { label: "Custom ellipsoid", a: Number(customA), inverseFlattening: Number(customInverseF) } : ELLIPSOIDS[ellipsoidKey], [ellipsoidKey, customA, customInverseF]);
  const coordinates = [number(lat1), number(lon1), number(lat2), number(lon2)];
  const heightValues = [number(height1), number(height2)];
  const coordinatesValid = coordinates.every((value) => value !== null) && Math.abs(coordinates[0]) <= 90 && Math.abs(coordinates[2]) <= 90 && Math.abs(coordinates[1]) <= 180 && Math.abs(coordinates[3]) <= 180;
  const ellipsoidValid = Number.isFinite(ellipsoid.a) && ellipsoid.a > 0 && Number.isFinite(ellipsoid.inverseFlattening) && ellipsoid.inverseFlattening > 1;
  const heightsValid = !useElevation || heightValues.every((value) => value !== null && value >= -12000 && value <= 100000);
  const valid = coordinatesValid && ellipsoidValid && heightsValid;
  const result = useMemo(() => valid ? geodesicInverse({ lat1: Number(lat1), lon1: Number(lon1), lat2: Number(lat2), lon2: Number(lon2), a: ellipsoid.a, inverseFlattening: ellipsoid.inverseFlattening }) : null, [valid, lat1, lon1, lat2, lon2, ellipsoid]);
  const surfaceDistance = result?.distance || 0;
  const elevDelta = (number(height2) ?? 0) - (number(height1) ?? 0);
  const combinedDistance = Math.hypot(surfaceDistance, elevDelta);
  const chosenDistance = useElevation ? combinedDistance : surfaceDistance;
  const unit = DISTANCE_UNITS[distanceUnit];
  const displayDistance = (meters, digits = Number(precision)) => `${(meters / unit.factor).toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits })} ${unit.symbol}`;
  const applyExample = (key) => {
    const example = EXAMPLES[key];
    setOrigin(example.label.split(" → ")[0]); setDestination(example.label.split(" → ")[1]);
    setLat1(String(example.start[0])); setLon1(String(example.start[1])); setLat2(String(example.end[0])); setLon2(String(example.end[1]));
  };
  const swap = () => { setOrigin(destination); setDestination(origin); setLat1(lat2); setLon1(lon2); setLat2(lat1); setLon2(lon1); setHeight1(height2); setHeight2(height1); };
  const copy = async () => {
    const text = `GEODETIC DISTANCE\nFrom: ${origin} (${lat1}, ${lon1})\nTo: ${destination} (${lat2}, ${lon2})\nEllipsoid: ${ellipsoid.label}\nSurface distance: ${displayDistance(surfaceDistance)}\nInitial bearing: ${formatBearing(result?.initialBearing)}\nArrival bearing: ${formatBearing(result?.finalBearing)}${useElevation ? `\nSurface-plus-height distance estimate: ${displayDistance(combinedDistance)}` : ""}\nMethod: ${result?.method || "N/A"}`;
    try { await navigator.clipboard.writeText(text); setCopied(true); window.setTimeout(() => setCopied(false), 1600); } catch { setCopied(false); }
  };
  const errors = !valid ? !coordinatesValid ? "Enter decimal-degree coordinates within latitude −90 to 90 and longitude −180 to 180." : !ellipsoidValid ? "Enter a positive semi-major axis and an inverse flattening greater than 1." : "Enter both ellipsoid heights between −12,000 m and 100,000 m." : "";
  const azimuth = result?.initialBearing ?? 0;

  return <StudioPage title="Geodetic Distance Calculator" description="Measure the shortest surface path between two geographic coordinates on a selectable reference ellipsoid. Inspect bearings, optional elevation difference, and a clear solution-method indicator." category="Travel" href="/tools/geodetic-distance-calculator" icon={Globe} badge="Geodesy Studio">
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><StudioStat label="Surface distance" value={result ? displayDistance(surfaceDistance) : "—"} icon={Ruler} /><StudioStat label="Initial bearing" value={formatBearing(result?.initialBearing)} icon={Compass} /><StudioStat label="Arrival bearing" value={formatBearing(result?.finalBearing)} icon={LocateFixed} /><StudioStat label="Reference model" value={ellipsoid.label} icon={Globe} /></div>
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(340px,.9fr)_minmax(0,1.1fr)]"><div className="space-y-5">
      <StudioCard className="p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Coordinates</h2><p className="mt-1 text-sm text-slate-500">Use signed decimal degrees: north/east positive, south/west negative.</p></div><button type="button" onClick={swap} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:border-purple-300 dark:border-slate-700 dark:text-slate-300"><ArrowLeftRight className="h-4 w-4" />Swap</button></div>
        <div className="mt-4"><GeoSelect id="geodesic-example" label="Load a sample route" value="" onChange={applyExample} options={[["", "Choose a sample"], ...Object.entries(EXAMPLES).map(([key, item]) => [key, item.label])]} /></div>
        <div className="mt-4 grid gap-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-800"><div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white"><span className="grid h-7 w-7 place-items-center rounded-lg bg-purple-100 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><MapPin className="h-4 w-4" /></span>{origin || "Origin"}</div><div className="grid gap-3 sm:grid-cols-2"><GeoNumber id="geo-lat1" label="Latitude" value={lat1} onChange={setLat1} unit="°" min="-90" max="90" step="any" /><GeoNumber id="geo-lon1" label="Longitude" value={lon1} onChange={setLon1} unit="°" min="-180" max="180" step="any" /></div><label className="block"><span className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">Point label</span><input className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950" value={origin} onChange={(event) => setOrigin(event.target.value.slice(0, 48))} /></label></div>
        <div className="flex justify-center"><span className="rounded-full border border-slate-200 bg-slate-50 p-2 text-slate-400 dark:border-slate-800 dark:bg-slate-950"><ArrowLeftRight className="h-4 w-4 rotate-90" /></span></div>
        <div className="grid gap-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-800"><div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white"><span className="grid h-7 w-7 place-items-center rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300"><MapPin className="h-4 w-4" /></span>{destination || "Destination"}</div><div className="grid gap-3 sm:grid-cols-2"><GeoNumber id="geo-lat2" label="Latitude" value={lat2} onChange={setLat2} unit="°" min="-90" max="90" step="any" /><GeoNumber id="geo-lon2" label="Longitude" value={lon2} onChange={setLon2} unit="°" min="-180" max="180" step="any" /></div><label className="block"><span className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">Point label</span><input className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950" value={destination} onChange={(event) => setDestination(event.target.value.slice(0, 48))} /></label></div>
        {errors && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/30 dark:text-rose-200">{errors}</p>}
      </StudioCard>
      <StudioCard className="p-5"><div className="flex items-center gap-2"><Settings2 className="h-5 w-5 text-purple-600" /><h2 className="font-bold text-slate-900 dark:text-white">Reference ellipsoid & output</h2></div><div className="mt-4 grid gap-4 sm:grid-cols-2"><GeoSelect id="geo-ellipsoid" label="Earth ellipsoid" value={ellipsoidKey} onChange={setEllipsoidKey} options={[["wgs84", "WGS 84 · GPS default"], ["grs80", "GRS 80 · NAD 83"], ["clarke1866", "Clarke 1866 · NAD 27"], ["custom", "Custom ellipsoid"]]} /><GeoSelect id="geo-unit" label="Distance unit" value={distanceUnit} onChange={setDistanceUnit} options={Object.entries(DISTANCE_UNITS).map(([key, value]) => [key, value.label])} /><GeoSelect id="geo-precision" label="Displayed precision" value={precision} onChange={setPrecision} options={[["0", "Nearest unit"], ["1", "1 decimal"], ["2", "2 decimals"], ["3", "3 decimals"], ["4", "4 decimals"]]} />{ellipsoidKey === "custom" && <><GeoNumber id="geo-semimajor" label="Semi-major axis" value={customA} onChange={setCustomA} unit="m" min="1000000" max="10000000" /><GeoNumber id="geo-invf" label="Inverse flattening" value={customInverseF} onChange={setCustomInverseF} unit="1/f" min="100" max="1000" /></>}</div>
        <details className="mt-4 rounded-xl border border-slate-200 p-3 dark:border-slate-800"><summary className="cursor-pointer text-sm font-semibold text-slate-700 dark:text-slate-300">Advanced · include ellipsoid heights</summary><p className="my-3 text-xs leading-5 text-slate-500">Adds the height difference to the surface geodesic by a right-triangle estimate. It is not a full 3D geodetic chord or terrain route.</p><label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300"><input type="checkbox" checked={useElevation} onChange={(event) => setUseElevation(event.target.checked)} className="accent-purple-700" />Include point heights in a combined distance estimate</label>{useElevation && <div className="mt-3 grid gap-3 sm:grid-cols-2"><GeoNumber id="geo-height1" label={`${origin} ellipsoid height`} value={height1} onChange={setHeight1} unit="m" min="-12000" max="100000" /><GeoNumber id="geo-height2" label={`${destination} ellipsoid height`} value={height2} onChange={setHeight2} unit="m" min="-12000" max="100000" /></div>}</details>
      </StudioCard>
    </div><div className="space-y-5"><StudioCard className="overflow-hidden"><div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 p-5 dark:border-slate-800"><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Route geometry</h2><p className="mt-1 text-xs text-slate-500">Initial and arrival azimuths along the shortest ellipsoid path</p></div><button type="button" onClick={copy} disabled={!result} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"><Clipboard className="h-4 w-4" />{copied ? "Copied" : "Copy report"}</button></div><div className="bg-gradient-to-br from-slate-50 via-white to-indigo-50/70 p-4 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/20 sm:p-6"><GeodesicGraphic initialBearing={result?.initialBearing} finalBearing={result?.finalBearing} converged={Boolean(result?.converged)} originLabel={origin || "Origin"} destinationLabel={destination || "Destination"} /></div></StudioCard>
      <StudioCard className="p-5"><div className="flex flex-wrap items-start justify-between gap-4"><div><div className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300">{useElevation ? "Surface and elevation estimate" : "Shortest surface path"}</div><div className="mt-2 text-4xl font-extrabold tabular-nums tracking-tight text-slate-950 dark:text-white sm:text-5xl">{result ? displayDistance(chosenDistance) : "—"}</div><p className="mt-2 text-sm text-slate-500">{ellipsoid.label} · inverse geodesic</p></div><span className="grid h-14 w-14 place-items-center rounded-2xl bg-purple-100 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Ruler className="h-7 w-7" /></span></div><div className="mt-5 grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950/60"><div className="text-xs font-semibold text-slate-500">Surface distance</div><div className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">{result ? displayDistance(surfaceDistance) : "—"}</div></div><div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950/60"><div className="text-xs font-semibold text-slate-500">Central angle</div><div className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">{result ? `${(surfaceDistance / ellipsoid.a / DEG).toFixed(4)}°` : "—"}</div></div>{useElevation && <><div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950/60"><div className="text-xs font-semibold text-slate-500">Height difference</div><div className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">{Math.abs(elevDelta).toLocaleString()} m</div></div><div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950/60"><div className="text-xs font-semibold text-slate-500">Combined estimate</div><div className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">{displayDistance(combinedDistance)}</div></div></>}</div></StudioCard>
      <StudioCard className="p-4"><div className="flex gap-2 text-xs leading-5 text-slate-500"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /><p>{result?.converged ? `Vincenty inverse converged on ${ellipsoid.label}.` : "Vincenty iteration did not converge near this coordinate pair; a mean-radius spherical estimate is shown instead."} This is a surface geodesic, not driving distance, terrain distance, or a surveyed property boundary.</p></div></StudioCard></div></div>
  </StudioPage>;
}
