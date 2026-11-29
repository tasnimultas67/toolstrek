import { STUDIO_FIELD, STUDIO_LABEL } from "../StudioUI";

export function GeoNumber({ id, label, value, onChange, unit, min, max, step = "any", help, className = "" }) {
  return <div className={className}><label htmlFor={id} className={STUDIO_LABEL}>{label}</label><div className="relative"><input id={id} className={`${STUDIO_FIELD} ${unit ? "pr-16" : ""}`} type="number" value={value} min={min} max={max} step={step} onChange={(event) => onChange(event.target.value)} /><span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-semibold text-slate-400">{unit}</span></div>{help && <p className="mt-1 text-xs leading-5 text-slate-500">{help}</p>}</div>;
}

export function GeoSelect({ id, label, value, onChange, options, className = "" }) {
  return <div className={className}><label htmlFor={id} className={STUDIO_LABEL}>{label}</label><select id={id} className={STUDIO_FIELD} value={value} onChange={(event) => onChange(event.target.value)}>{options.map(([key, labelText]) => <option key={key} value={key}>{labelText}</option>)}</select></div>;
}

export function GeoToggle({ checked, onChange, label, description }) {
  return <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800"><input className="mt-1 accent-purple-700" type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} /><span><span className="block text-sm font-semibold text-slate-800 dark:text-slate-200">{label}</span><span className="mt-0.5 block text-xs leading-5 text-slate-500">{description}</span></span></label>;
}

export function GeoSegment({ label, value, onChange, options }) {
  return <div><div className={STUDIO_LABEL}>{label}</div><div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">{options.map(([key, text]) => <button key={key} type="button" onClick={() => onChange(key)} aria-pressed={value === key} className={`flex-1 rounded-lg px-2.5 py-2 text-xs font-bold transition ${value === key ? "bg-white text-purple-800 shadow-sm dark:bg-slate-700 dark:text-purple-200" : "text-slate-500 dark:text-slate-400"}`}>{text}</button>)}</div></div>;
}
