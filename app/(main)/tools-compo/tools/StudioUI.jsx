import React from "react";

export const STUDIO_CARD =
  "rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900";
export const STUDIO_FIELD =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-purple-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-purple-700 dark:focus:ring-purple-950";
export const STUDIO_LABEL =
  "mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400";

export function StudioCard({ children, className = "" }) {
  return <section className={`${STUDIO_CARD} ${className}`}>{children}</section>;
}

export function StudioStat({ label, value, detail, icon: Icon }) {
  return (
    <div className={`${STUDIO_CARD} flex min-w-0 items-center justify-between gap-3 p-4`}>
      <div className="min-w-0">
        <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{label}</div>
        <div className="mt-1 truncate text-xl font-extrabold tabular-nums text-slate-900 dark:text-white">{value}</div>
        {detail && <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{detail}</div>}
      </div>
      {Icon && <Icon className="h-5 w-5 shrink-0 text-purple-500/70" />}
    </div>
  );
}

export function NumberField({ id, label, value, onChange, min, max, step = 1, unit, help }) {
  return (
    <div>
      <label htmlFor={id} className={STUDIO_LABEL}>{label}</label>
      <div className="relative">
        <input
          id={id}
          className={`${STUDIO_FIELD} ${unit ? "pr-14" : ""}`}
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        {unit && <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-semibold text-slate-400">{unit}</span>}
      </div>
      {help && <p className="mt-1.5 text-xs leading-5 text-slate-500 dark:text-slate-400">{help}</p>}
    </div>
  );
}

export function SelectField({ id, label, value, onChange, options, help }) {
  return (
    <div>
      <label htmlFor={id} className={STUDIO_LABEL}>{label}</label>
      <select id={id} className={STUDIO_FIELD} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      {help && <p className="mt-1.5 text-xs leading-5 text-slate-500 dark:text-slate-400">{help}</p>}
    </div>
  );
}

export function PrimaryButton({ children, onClick, type = "button", className = "" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2 dark:bg-purple-600 dark:hover:bg-purple-500 ${className}`}
    >
      {children}
    </button>
  );
}
