import { STUDIO_FIELD, STUDIO_LABEL } from "../StudioUI";

export function ProjectField({ id, label, value, onChange, unit, min = 0, max, step = "any", help }) {
  return (
    <div>
      <label htmlFor={id} className={STUDIO_LABEL}>{label}</label>
      <div className="relative">
        <input id={id} className={`${STUDIO_FIELD} ${unit ? "pr-14" : ""}`} type="number" min={min} max={max} step={step} value={value} onChange={(event) => onChange(event.target.value)} />
        {unit && <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-semibold text-slate-400">{unit}</span>}
      </div>
      {help && <p className="mt-1.5 text-xs leading-5 text-slate-500 dark:text-slate-400">{help}</p>}
    </div>
  );
}

export function ProjectSelect({ id, label, value, onChange, options }) {
  return <div><label htmlFor={id} className={STUDIO_LABEL}>{label}</label><select id={id} className={STUDIO_FIELD} value={value} onChange={(event) => onChange(event.target.value)}>{options.map(([optionValue, optionLabel]) => <option key={optionValue} value={optionValue}>{optionLabel}</option>)}</select></div>;
}

export function UnitSwitch({ value, onChange, first = "Metric", second = "Imperial" }) {
  return <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800" role="group" aria-label="Measurement system">{[["metric", first], ["imperial", second]].map(([option, label]) => <button key={option} type="button" onClick={() => onChange(option)} aria-pressed={value === option} className={`rounded-lg px-3 py-2 text-xs font-bold transition ${value === option ? "bg-white text-purple-800 shadow-sm dark:bg-slate-700 dark:text-purple-200" : "text-slate-500 dark:text-slate-400"}`}>{label}</button>)}</div>;
}

export function ToggleRow({ checked, onChange, label, description }) {
  return <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800"><input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="mt-1 accent-purple-700" /><span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-200">{label}</span>{description && <span className="mt-0.5 block text-xs leading-5 text-slate-500">{description}</span>}</span></label>;
}
