"use client";

import { useMemo, useState } from "react";
import { Activity, Clock3, Copy, Flag, Footprints, Gauge, Route } from "lucide-react";
import StudioPage from "./StudioPage";
import { NumberField, PrimaryButton, SelectField, StudioCard, StudioStat } from "./StudioUI";

const KM_IN_MILE = 1.609344;
const EVENTS = [
  { name: "5K", km: 5 },
  { name: "10K", km: 10 },
  { name: "Half marathon", km: 21.0975 },
  { name: "Marathon", km: 42.195 },
];
const asNum = (value) => Number(value) || 0;
const formatPace = (seconds) => {
  if (!Number.isFinite(seconds) || seconds <= 0) return "—";
  const whole = Math.round(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
};
const formatTime = (totalSeconds) => {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
};

export default function RunningPaceCalculator() {
  const [unit, setUnit] = useState("km");
  const [distance, setDistance] = useState("5");
  const [hours, setHours] = useState("0");
  const [minutes, setMinutes] = useState("25");
  const [seconds, setSeconds] = useState("0");
  const [exponent, setExponent] = useState("1.06");
  const [splitSize, setSplitSize] = useState("1");
  const [copyState, setCopyState] = useState("");

  const result = useMemo(() => {
    const distanceEntered = Math.min(1000, Math.max(0, asNum(distance)));
    const distanceKm = unit === "km" ? distanceEntered : distanceEntered * KM_IN_MILE;
    const safeHours = Math.min(999, Math.max(0, asNum(hours)));
    const safeMinutes = Math.min(59, Math.max(0, asNum(minutes)));
    const safeSeconds = Math.min(59, Math.max(0, asNum(seconds)));
    const totalSeconds = safeHours * 3600 + safeMinutes * 60 + safeSeconds;
    const pacePerKm = distanceKm > 0 ? totalSeconds / distanceKm : 0;
    const pacePerMile = pacePerKm * KM_IN_MILE;
    const speedKmh = totalSeconds > 0 ? distanceKm / (totalSeconds / 3600) : 0;
    const startDistance = unit === "km" ? distanceKm : distanceKm / KM_IN_MILE;
    const splitInterval = Math.min(100, Math.max(0.1, asNum(splitSize)));
    const splits = [];
    if (startDistance > 0 && totalSeconds > 0) {
      const oneSplitKm = unit === "km" ? splitInterval : splitInterval * KM_IN_MILE;
      for (let coveredKm = oneSplitKm; coveredKm < distanceKm; coveredKm += oneSplitKm) {
        const fraction = coveredKm / distanceKm;
        const displayedDistance = unit === "km" ? coveredKm : coveredKm / KM_IN_MILE;
        splits.push({
          label: `${Number(displayedDistance.toFixed(2)).toLocaleString()} ${unit}`,
          time: formatTime(totalSeconds * fraction),
          pace: formatPace(unit === "km" ? pacePerKm : pacePerMile),
        });
      }
      splits.push({
        label: `${startDistance.toFixed(Number.isInteger(startDistance) ? 0 : 2)} ${unit} · finish`,
        time: formatTime(totalSeconds),
        pace: formatPace(unit === "km" ? pacePerKm : pacePerMile),
      });
    }
    const power = Math.min(1.2, Math.max(0.8, asNum(exponent)));
    const predictions = EVENTS.map((event) => {
      const eventDistance = unit === "km" ? event.km : event.km / KM_IN_MILE;
      const time = distanceEntered > 0 ? totalSeconds * (eventDistance / distanceEntered) ** power : 0;
      return { ...event, time, pace: eventDistance > 0 ? time / eventDistance : 0 };
    });
    return { distanceKm, totalSeconds, pacePerKm, pacePerMile, speedKmh, splits, predictions };
  }, [unit, distance, hours, minutes, seconds, exponent, splitSize]);

  const selectedPace = unit === "km" ? result.pacePerKm : result.pacePerMile;
  const selectedSpeed = unit === "km" ? result.speedKmh : result.speedKmh / KM_IN_MILE;
  const speedUnit = unit === "km" ? "km/h" : "mph";
  const copySummary = async () => {
    const text = `Running pace estimate\nDistance: ${distance} ${unit}\nTime: ${formatTime(result.totalSeconds)}\nPace: ${formatPace(selectedPace)} min/${unit}\nSpeed: ${selectedSpeed.toFixed(2)} ${speedUnit}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopyState("Copied");
      window.setTimeout(() => setCopyState(""), 1800);
    } catch {
      setCopyState("Clipboard unavailable");
      window.setTimeout(() => setCopyState(""), 2200);
    }
  };

  return (
    <StudioPage
      title="Running Pace Calculator"
      description="Turn a run distance and finish time into pace, speed, split checkpoints, and editable race-time projections in kilometers or miles."
      category="Health"
      href="/tools/running-pace-calculator"
      icon={Footprints}
      badge="Run Performance Studio"
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StudioStat label={`Pace per ${unit}`} value={`${formatPace(selectedPace)} / ${unit}`} icon={Activity} />
        <StudioStat label="Average speed" value={`${selectedSpeed.toFixed(2)} ${speedUnit}`} icon={Gauge} />
        <StudioStat label="Finish time" value={formatTime(result.totalSeconds)} icon={Clock3} />
        <StudioStat label="Distance" value={`${asNum(distance).toLocaleString()} ${unit}`} icon={Route} />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-5">
          <StudioCard className="p-5 sm:p-6">
            <div className="mb-5 flex items-start justify-between gap-4"><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Run details</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Enter a completed effort or target finish time.</p></div><div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">{["km", "mi"].map((value) => <button key={value} type="button" onClick={() => { const numericDistance = asNum(distance); setDistance(value === "mi" && unit === "km" ? String(Number((numericDistance / KM_IN_MILE).toFixed(2))) : value === "km" && unit === "mi" ? String(Number((numericDistance * KM_IN_MILE).toFixed(2))) : distance); setSplitSize(value === "mi" ? "1" : "1"); setUnit(value); }} className={`rounded-lg px-3 py-2 text-xs font-bold uppercase ${unit === value ? "bg-white text-purple-800 shadow-sm dark:bg-slate-700 dark:text-purple-200" : "text-slate-500 dark:text-slate-400"}`}>{value}</button>)}</div></div>
            <div className="space-y-4">
              <NumberField id="run-distance" label="Distance" min="0.01" max="1000" step="0.01" value={distance} onChange={setDistance} unit={unit} />
              <div>
                <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Finish time</div>
                <div className="grid grid-cols-3 gap-3">
                  <NumberField id="run-hours" label="Hours" min="0" max="999" value={hours} onChange={setHours} />
                  <NumberField id="run-minutes" label="Minutes" min="0" max="59" value={minutes} onChange={setMinutes} />
                  <NumberField id="run-seconds" label="Seconds" min="0" max="59" value={seconds} onChange={setSeconds} />
                </div>
              </div>
            </div>
            <div className="mt-5"><PrimaryButton onClick={copySummary} className="w-full"><Copy className="h-4 w-4" />{copyState || "Copy run summary"}</PrimaryButton></div>
          </StudioCard>

          <StudioCard className="p-5 sm:p-6">
            <div className="mb-4"><h2 className="text-lg font-bold text-slate-900 dark:text-white">Split plan</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Even-pace checkpoints calculated from your entered time.</p></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField id="run-split-size" label="Split interval" value={splitSize} onChange={setSplitSize} options={[{ value: "0.5", label: `0.5 ${unit}` }, { value: "1", label: `1 ${unit}` }, { value: "2", label: `2 ${unit}` }, { value: "5", label: `5 ${unit}` }]} />
              <NumberField id="run-pace-exponent" label="Prediction exponent" min="0.8" max="1.2" step="0.01" value={exponent} onChange={setExponent} help="Adjusts endurance fade in race projections." />
            </div>
          </StudioCard>
        </div>

        <div className="space-y-5 xl:col-span-7">
          <StudioCard className="overflow-hidden">
            <div className="bg-gradient-to-br from-purple-700 to-indigo-700 p-5 text-white sm:p-6">
              <div className="text-xs font-bold uppercase tracking-wider text-purple-100">Calculated pace</div>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-3"><span className="text-5xl font-extrabold tabular-nums">{formatPace(selectedPace)}</span><span className="text-base font-semibold text-purple-100">min / {unit}</span></div>
              <div className="mt-2 text-sm text-purple-100">{formatPace(result.pacePerKm)} min/km · {formatPace(result.pacePerMile)} min/mi</div>
            </div>
            <div className="grid grid-cols-2 gap-3 p-5 sm:p-6"><div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950"><div className="text-xs text-slate-500">Pace in seconds</div><div className="mt-1 font-bold text-slate-900 dark:text-white">{Math.round(selectedPace).toLocaleString()} sec/{unit}</div></div><div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-950"><div className="text-xs text-slate-500">Average speed</div><div className="mt-1 font-bold text-slate-900 dark:text-white">{selectedSpeed.toFixed(2)} {speedUnit}</div></div></div>
          </StudioCard>

          <StudioCard className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-slate-800 sm:px-6"><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Race-time projections</h2><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Editable power-law estimates from this result.</p></div><Flag className="h-5 w-5 text-purple-500" /></div>
            <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-6">
              {result.predictions.map((event) => <div key={event.name} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800"><div><div className="font-bold text-slate-900 dark:text-white">{event.name}</div><div className="text-xs text-slate-500">{(unit === "km" ? event.km : event.km / KM_IN_MILE).toFixed(event.name === "Half marathon" ? 2 : 0)} {unit}</div></div><div className="text-right"><div className="text-lg font-extrabold tabular-nums text-purple-700 dark:text-purple-300">{formatTime(event.time)}</div><div className="text-[11px] text-slate-400">{formatPace(event.pace)} / {unit}</div></div></div>)}
            </div>
          </StudioCard>

          <StudioCard className="overflow-hidden">
            <div className="border-b border-slate-100 p-5 dark:border-slate-800 sm:px-6"><h2 className="text-lg font-bold text-slate-900 dark:text-white">Even-pace splits</h2><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Checkpoint time from the start of the run.</p></div>
            <div className="max-h-80 overflow-auto p-3 sm:p-5">
              {result.splits.length ? <div className="space-y-2">{result.splits.map((split, index) => <div key={`${split.label}-${index}`} className="grid grid-cols-[1fr_1fr_1fr] items-center rounded-xl bg-slate-50 px-3 py-2.5 text-xs dark:bg-slate-950"><span className="font-semibold text-slate-700 dark:text-slate-200">{split.label}</span><span className="text-center tabular-nums text-slate-600 dark:text-slate-300">{split.time}</span><span className="text-right tabular-nums text-slate-500">{split.pace}/{unit}</span></div>)}</div> : <div className="py-8 text-center text-sm text-slate-500">Enter a distance and finish time to see splits.</div>}
            </div>
          </StudioCard>

          <p className="px-1 text-xs leading-5 text-slate-500 dark:text-slate-400">Race projections use an adjustable empirical distance-time model and do not account for course, weather, training, or individual conditions. Treat them as estimates, not promises.</p>
        </div>
      </div>
    </StudioPage>
  );
}
