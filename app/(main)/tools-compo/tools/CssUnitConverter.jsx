"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRightLeft,
  Clipboard,
  Download,
  Ruler,
  WandSparkles,
} from "lucide-react";
import { toast } from "sonner";
import ToolPageShell from "../ToolPageShell";

function ToolHeader({ icon: Icon, eyebrow, title, description }) {
  return (
    <header className="tt-studio-hero">
      <div className="tt-studio-mark" aria-hidden="true">
        <Icon size={24} strokeWidth={1.8} />
      </div>
      <div className="tt-studio-copy">
        <p className="tt-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </header>
  );
}

function ToolCard({ children, className = "", ...props }) {
  return (
    <section className={`tt-card ${className}`} {...props}>
      {children}
    </section>
  );
}

function ToolHeading({ title, description, action }) {
  return (
    <div className="tt-card-heading">
      <div>
        <h2>{title}</h2>
        {description ? <p>{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

function ToolLabel({ children, htmlFor, hint }) {
  return (
    <label className="tt-label" htmlFor={htmlFor}>
      <span>{children}</span>
      {hint ? <small>{hint}</small> : null}
    </label>
  );
}

function ToolButton({
  children,
  variant = "primary",
  className = "",
  ...props
}) {
  return (
    <button
      className={`tt-button tt-button-${variant} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

function ToolStat({ label, value, detail }) {
  return (
    <div className="tt-stat">
      <span>{label}</span>
      <strong>{value}</strong>
      {detail ? <small>{detail}</small> : null}
    </div>
  );
}

function ToolCallout({ tone = "info", children }) {
  return <div className={`tt-callout tt-callout-${tone}`}>{children}</div>;
}

const UNITS = [
  { id: "px", label: "Pixels", short: "px" },
  { id: "rem", label: "Root em", short: "rem" },
  { id: "em", label: "Em", short: "em" },
  { id: "%", label: "Percent", short: "%" },
  { id: "vw", label: "Viewport width", short: "vw" },
  { id: "vh", label: "Viewport height", short: "vh" },
  { id: "vmin", label: "Viewport min", short: "vmin" },
  { id: "vmax", label: "Viewport max", short: "vmax" },
  { id: "pt", label: "Points", short: "pt" },
  { id: "pc", label: "Picas", short: "pc" },
  { id: "in", label: "Inches", short: "in" },
  { id: "cm", label: "Centimeters", short: "cm" },
  { id: "mm", label: "Millimeters", short: "mm" },
  { id: "ch", label: "Character width*", short: "ch" },
  { id: "ex", label: "X-height*", short: "ex" },
  { id: "lh", label: "Line height*", short: "lh" },
];

const SAMPLE_CSS = `.card {
  width: 320px;
  padding: 24px 32px;
  border-radius: 16px;
  font-size: 18px;
  line-height: 28px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.12);
}

@media (max-width: 768px) {
  .card { padding: 16px; }
}`;

function unitScale(unit, context) {
  const { root, parent, basis, width, height, lineHeight } = context;
  return (
    {
      px: 1,
      rem: root,
      em: parent,
      "%": basis / 100,
      vw: width / 100,
      vh: height / 100,
      vmin: Math.min(width, height) / 100,
      vmax: Math.max(width, height) / 100,
      pt: 96 / 72,
      pc: 16,
      in: 96,
      cm: 96 / 2.54,
      mm: 96 / 25.4,
      ch: root / 2,
      ex: root / 2,
      lh: root * lineHeight,
    }[unit] || 1
  );
}

function cleanNumber(value, precision) {
  if (!Number.isFinite(value)) return "—";
  const rounded = Number(value.toFixed(precision));
  return Object.is(rounded, -0) ? "0" : String(rounded);
}

function cssConvert(source, target, context, precision, omitZero) {
  let result = "";
  let index = 0;
  while (index < source.length) {
    if (source.slice(index, index + 2) === "/*") {
      const end = source.indexOf("*/", index + 2);
      const stop = end < 0 ? source.length : end + 2;
      result += source.slice(index, stop);
      index = stop;
      continue;
    }
    const current = source[index];
    if (current === '"' || current === "'") {
      const quote = current;
      let end = index + 1;
      while (end < source.length) {
        if (source[end] === "\\") end += 2;
        else if (source[end++] === quote) break;
      }
      result += source.slice(index, end);
      index = end;
      continue;
    }
    const match = source
      .slice(index, index + 64)
      .match(/^(-?(?:\d+(?:\.\d*)?|\.\d+))\s*px\b/i);
    if (match) {
      const px = Number(match[1]);
      const converted = px / unitScale(target, context);
      const replacement =
        omitZero && px === 0
          ? "0"
          : `${cleanNumber(converted, precision)}${target}`;
      result += replacement;
      index += match[0].length;
      continue;
    }
    result += current;
    index += 1;
  }
  return result;
}

async function copyText(value, label) {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(`${label} copied`);
  } catch {
    toast.error("Clipboard access is unavailable in this browser.");
  }
}

function saveText(value, filename) {
  const blob = new Blob([value], { type: "text/css;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function CssUnitConverter() {
  const [value, setValue] = useState("24");
  const [from, setFrom] = useState("px");
  const [to, setTo] = useState("rem");
  const [root, setRoot] = useState(16);
  const [parent, setParent] = useState(16);
  const [basis, setBasis] = useState(320);
  const [width, setWidth] = useState(1440);
  const [height, setHeight] = useState(900);
  const [lineHeight, setLineHeight] = useState(1.5);
  const [precision, setPrecision] = useState(3);
  const [omitZero, setOmitZero] = useState(true);
  const [tab, setTab] = useState("convert");
  const [css, setCss] = useState(SAMPLE_CSS);
  const [cssTarget, setCssTarget] = useState("rem");
  const [converted, setConverted] = useState(false);
  const context = useMemo(
    () => ({
      root: Number(root) || 16,
      parent: Number(parent) || 16,
      basis: Number(basis) || 320,
      width: Number(width) || 1440,
      height: Number(height) || 900,
      lineHeight: Number(lineHeight) || 1.5,
    }),
    [root, parent, basis, width, height, lineHeight],
  );
  const numeric = Number(value);
  const conversion = Number.isFinite(numeric)
    ? (numeric * unitScale(from, context)) / unitScale(to, context)
    : NaN;
  const previewSize = Number.isFinite(conversion)
    ? Math.max(0.75, Math.min(3, conversion / 16 || 1))
    : 1;
  const result = cleanNumber(conversion, Number(precision));
  const table = useMemo(
    () =>
      [8, 10, 12, 14, 16, 18, 20, 24, 32, 40, 48, 64].map((px) => ({
        px,
        values: UNITS.map((unit) =>
          cleanNumber(px / unitScale(unit.id, context), Number(precision)),
        ),
      })),
    [context, precision],
  );
  const convertedCss = useMemo(
    () => cssConvert(css, cssTarget, context, Number(precision), omitZero),
    [css, cssTarget, context, precision, omitZero],
  );
  const formattedResult = `${result}${UNITS.find((unit) => unit.id === to)?.short || to}`;

  const swap = () => {
    const nextFrom = to;
    setTo(from);
    setFrom(nextFrom);
    if (Number.isFinite(conversion))
      setValue(cleanNumber(conversion, Number(precision)));
  };

  return (
    <ToolPageShell widthClassName="max-w-7xl">
      <div className="tt-studio">
        <div className="tt-toolbar">
          <div className="tt-tabs" role="tablist" aria-label="Converter mode">
            {[
              ["convert", "Live converter"],
              ["table", "Reference table"],
              ["stylesheet", "Stylesheet studio"],
            ].map(([id, label]) => (
              <button
                key={id}
                role="tab"
                aria-selected={tab === id}
                className={tab === id ? "is-active" : ""}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="tt-toolbar-note">16 units · live results</span>
        </div>

        {tab === "convert" && (
          <div className="tt-layout tt-layout-two">
            <ToolCard>
              <ToolHeading
                title="Convert a value"
                description="Choose any CSS length unit and tune the reference values to your design."
              />
              <div className="tt-convert-row">
                <div className="tt-field">
                  <ToolLabel htmlFor="css-unit-value">Value</ToolLabel>
                  <input
                    id="css-unit-value"
                    className="tt-input tt-input-large"
                    type="number"
                    step="any"
                    value={value}
                    onChange={(event) => setValue(event.target.value)}
                  />
                </div>
                <div className="tt-field">
                  <ToolLabel htmlFor="css-unit-from">From</ToolLabel>
                  <select
                    id="css-unit-from"
                    className="tt-input"
                    value={from}
                    onChange={(event) => setFrom(event.target.value)}
                  >
                    {UNITS.map((unit) => (
                      <option key={unit.id} value={unit.id}>
                        {unit.label} ({unit.short})
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  className="tt-swap"
                  onClick={swap}
                  aria-label="Swap units"
                >
                  <ArrowRightLeft size={18} />
                </button>
                <div className="tt-field">
                  <ToolLabel htmlFor="css-unit-to">To</ToolLabel>
                  <select
                    id="css-unit-to"
                    className="tt-input"
                    value={to}
                    onChange={(event) => setTo(event.target.value)}
                  >
                    {UNITS.map((unit) => (
                      <option key={unit.id} value={unit.id}>
                        {unit.label} ({unit.short})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="tt-result-box">
                <span>Converted value</span>
                <strong>{formattedResult}</strong>
                <button
                  className="tt-icon-button"
                  aria-label="Copy result"
                  onClick={() => copyText(formattedResult, "Result")}
                >
                  <Clipboard size={17} />
                </button>
              </div>
              <div className="tt-preview-box">
                <span>Scale preview</span>
                <div
                  style={{
                    fontSize: `clamp(14px, ${previewSize}rem, 48px)`,
                    color: "var(--tt-accent)",
                  }}
                >
                  Aa <span>Type scales with your result</span>
                </div>
              </div>
              <ToolCallout>
                <strong>Relative units need a reference.</strong> rem uses the
                root font size; em uses the parent size; % uses your percentage
                basis. Character and line-height units are useful estimates
                because real font metrics vary.
              </ToolCallout>
            </ToolCard>
            <ToolCard>
              <ToolHeading
                title="Your design context"
                description="These values update every conversion, table cell and stylesheet result."
              />
              <div className="tt-settings-grid">
                <div className="tt-field">
                  <ToolLabel htmlFor="css-root">
                    Root font size <span className="tt-hint">rem</span>
                  </ToolLabel>
                  <input
                    id="css-root"
                    className="tt-input"
                    type="number"
                    min="1"
                    max="256"
                    value={root}
                    onChange={(event) => setRoot(event.target.value)}
                  />
                </div>
                <div className="tt-field">
                  <ToolLabel htmlFor="css-parent">
                    Parent font size <span className="tt-hint">em</span>
                  </ToolLabel>
                  <input
                    id="css-parent"
                    className="tt-input"
                    type="number"
                    min="1"
                    max="256"
                    value={parent}
                    onChange={(event) => setParent(event.target.value)}
                  />
                </div>
                <div className="tt-field">
                  <ToolLabel htmlFor="css-basis">
                    Percent basis <span className="tt-hint">px</span>
                  </ToolLabel>
                  <input
                    id="css-basis"
                    className="tt-input"
                    type="number"
                    min="1"
                    value={basis}
                    onChange={(event) => setBasis(event.target.value)}
                  />
                </div>
                <div className="tt-field">
                  <ToolLabel htmlFor="css-viewport-width">
                    Viewport width <span className="tt-hint">px</span>
                  </ToolLabel>
                  <input
                    id="css-viewport-width"
                    className="tt-input"
                    type="number"
                    min="1"
                    value={width}
                    onChange={(event) => setWidth(event.target.value)}
                  />
                </div>
                <div className="tt-field">
                  <ToolLabel htmlFor="css-viewport-height">
                    Viewport height <span className="tt-hint">px</span>
                  </ToolLabel>
                  <input
                    id="css-viewport-height"
                    className="tt-input"
                    type="number"
                    min="1"
                    value={height}
                    onChange={(event) => setHeight(event.target.value)}
                  />
                </div>
                <div className="tt-field">
                  <ToolLabel htmlFor="css-line-height">
                    Line height <span className="tt-hint">× root</span>
                  </ToolLabel>
                  <input
                    id="css-line-height"
                    className="tt-input"
                    type="number"
                    min="0.5"
                    max="4"
                    step="0.1"
                    value={lineHeight}
                    onChange={(event) => setLineHeight(event.target.value)}
                  />
                </div>
                <div className="tt-field">
                  <ToolLabel htmlFor="css-precision">Decimal places</ToolLabel>
                  <select
                    id="css-precision"
                    className="tt-input"
                    value={precision}
                    onChange={(event) => setPrecision(event.target.value)}
                  >
                    {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        {n} places
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <label className="tt-check">
                <input
                  type="checkbox"
                  checked={omitZero}
                  onChange={(event) => setOmitZero(event.target.checked)}
                />
                <span>Remove units from zero values in CSS</span>
              </label>
              <div className="tt-preset-row">
                <span>Quick setup</span>
                {[
                  ["Web default", 16, 1440, 900],
                  ["Large text", 18, 1440, 900],
                  ["Mobile", 16, 390, 844],
                ].map(([label, r, w, h]) => (
                  <button
                    key={label}
                    onClick={() => {
                      setRoot(r);
                      setParent(r);
                      setWidth(w);
                      setHeight(h);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </ToolCard>
          </div>
        )}

        {tab === "table" && (
          <ToolCard>
            <ToolHeading
              title="CSS conversion reference"
              description={`Common pixel sizes translated using your current ${root}px root and ${width}×${height}px viewport.`}
              action={
                <ToolButton
                  variant="secondary"
                  onClick={() =>
                    copyText(
                      table
                        .map((row) => `${row.px}px\t${row.values.join("\t")}`)
                        .join("\n"),
                      "Reference table",
                    )
                  }
                >
                  <Clipboard size={16} /> Copy table
                </ToolButton>
              }
            />
            <div className="tt-table-wrap">
              <table className="tt-table">
                <thead>
                  <tr>
                    <th>px</th>
                    {UNITS.map((unit) => (
                      <th key={unit.id}>
                        {unit.short}
                        {["ch", "ex", "lh"].includes(unit.id) ? "*" : ""}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.map((row) => (
                    <tr key={row.px}>
                      <th>{row.px}px</th>
                      {row.values.map((v, index) => (
                        <td key={`${row.px}-${index}`}>{v}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ToolCallout>
              * ch and ex are estimates at half the selected root size;
              font-specific glyph metrics differ. lh uses your configured
              line-height multiplier.
            </ToolCallout>
          </ToolCard>
        )}

        {tab === "stylesheet" && (
          <div className="tt-layout tt-layout-two">
            <ToolCard>
              <ToolHeading
                title="Convert a stylesheet"
                description="All px length values are converted while comments and quoted strings are preserved."
                action={
                  <button
                    className="tt-text-button"
                    onClick={() => {
                      setCss(SAMPLE_CSS);
                      setConverted(false);
                    }}
                  >
                    Load sample
                  </button>
                }
              />
              <div className="tt-field">
                <ToolLabel
                  htmlFor="css-batch-input"
                  hint={`${css.length.toLocaleString()} characters`}
                >
                  Source CSS
                </ToolLabel>
                <textarea
                  id="css-batch-input"
                  className="tt-code-area"
                  spellCheck="false"
                  value={css}
                  onChange={(event) => {
                    setCss(event.target.value);
                    setConverted(false);
                  }}
                />
              </div>
              <div className="tt-inline-controls">
                <div className="tt-field tt-field-grow">
                  <ToolLabel htmlFor="css-batch-target">
                    Convert px to
                  </ToolLabel>
                  <select
                    id="css-batch-target"
                    className="tt-input"
                    value={cssTarget}
                    onChange={(event) => {
                      setCssTarget(event.target.value);
                      setConverted(false);
                    }}
                  >
                    {UNITS.filter((unit) => unit.id !== "px").map((unit) => (
                      <option value={unit.id} key={unit.id}>
                        {unit.label} ({unit.short})
                      </option>
                    ))}
                  </select>
                </div>
                <label className="tt-check">
                  <input
                    type="checkbox"
                    checked={omitZero}
                    onChange={(event) => setOmitZero(event.target.checked)}
                  />
                  <span>Zero is unitless</span>
                </label>
              </div>
              <div className="tt-button-row">
                <ToolButton onClick={() => setConverted(true)}>
                  <WandSparkles size={16} /> Convert stylesheet
                </ToolButton>
                <ToolButton
                  variant="secondary"
                  onClick={() => {
                    setCss("");
                    setConverted(false);
                  }}
                >
                  Clear
                </ToolButton>
              </div>
            </ToolCard>
            <ToolCard>
              <ToolHeading
                title="Converted output"
                description={`${UNITS.find((unit) => unit.id === cssTarget)?.label || cssTarget} values · ${precision} decimal places`}
                action={
                  <span className="tt-count-pill">
                    {converted ? "Ready" : "Live preview"}
                  </span>
                }
              />
              <pre className="tt-code-output">
                <code>
                  {convertedCss ||
                    "Your converted stylesheet will appear here."}
                </code>
              </pre>
              <div className="tt-button-row">
                <ToolButton
                  variant="secondary"
                  disabled={!css.trim()}
                  onClick={() => copyText(convertedCss, "Stylesheet")}
                >
                  <Clipboard size={16} /> Copy CSS
                </ToolButton>
                <ToolButton
                  variant="secondary"
                  disabled={!css.trim()}
                  onClick={() =>
                    saveText(convertedCss, "converted-stylesheet.css")
                  }
                >
                  <Download size={16} /> Download
                </ToolButton>
              </div>
              <ToolCallout>
                Values in CSS comments and quoted strings stay untouched. URL
                strings and custom text remain unchanged as well.
              </ToolCallout>
            </ToolCard>
          </div>
        )}
        <ToolCard className="tt-info-card">
          <ToolHeading
            title="A dependable reference for responsive design"
            description="CSS units describe different relationships. Pick the reference that matches the property you are sizing."
          />
          <div className="tt-stat-grid tt-stat-grid-four">
            <ToolStat
              label="Root-relative"
              value="rem"
              detail="Scales from html font size"
            />
            <ToolStat
              label="Parent-relative"
              value="em"
              detail="Follows its parent context"
            />
            <ToolStat
              label="Viewport-relative"
              value="vw · vh"
              detail="Tracks the visible viewport"
            />
            <ToolStat
              label="Print units"
              value="pt · cm · in"
              detail="Based on CSS's 96 dpi model"
            />
          </div>
        </ToolCard>
        <p className="tt-privacy-note">
          <span aria-hidden="true">◆</span> Your settings stay on this device.
          No account or subscription required.
        </p>
      </div>
    </ToolPageShell>
  );
}
