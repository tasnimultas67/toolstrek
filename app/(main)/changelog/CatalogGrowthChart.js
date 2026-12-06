import { ArrowUpRight } from "lucide-react";

const WIDTH = 960;
const HEIGHT = 320;
const PADDING = { top: 30, right: 28, bottom: 58, left: 58 };

const formatNumber = (value) => new Intl.NumberFormat("en-US").format(value);

const getLabelIndexes = (length) => {
  if (length <= 1) return [0];
  const candidates = [0, 0.25, 0.5, 0.75, 1].map((ratio) =>
    Math.round((length - 1) * ratio),
  );
  return [...new Set(candidates)];
};

export default function CatalogGrowthChart({ snapshots }) {
  if (!snapshots?.length) return null;

  const values = snapshots.map((snapshot) => snapshot.toolCount);
  const maxValue = Math.max(...values);
  const niceMax = Math.max(50, Math.ceil(maxValue / 50) * 50);
  const plotWidth = WIDTH - PADDING.left - PADDING.right;
  const plotHeight = HEIGHT - PADDING.top - PADDING.bottom;

  const xFor = (index) =>
    PADDING.left + (index / Math.max(snapshots.length - 1, 1)) * plotWidth;
  const yFor = (value) =>
    PADDING.top + plotHeight - (value / niceMax) * plotHeight;

  const points = snapshots.map((snapshot, index) => ({
    ...snapshot,
    x: xFor(index),
    y: yFor(snapshot.toolCount),
  }));

  const linePath = points
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x},${point.y}`)
    .join(" ");
  const areaPath = `${linePath} L${points[points.length - 1].x},${
    PADDING.top + plotHeight
  } L${points[0].x},${PADDING.top + plotHeight} Z`;

  const tickValues = [0, 0.25, 0.5, 0.75, 1].map((ratio) =>
    Math.round(niceMax * ratio),
  );
  const labelIndexes = getLabelIndexes(points.length);
  const first = points[0];
  const latest = points[points.length - 1];
  const growth = latest.toolCount - first.toolCount;

  return (
    <figure className="rounded-3xl border border-gray-200/80 bg-white/85 p-4 shadow-sm shadow-black/5 sm:p-6 dark:border-white/10 dark:bg-gray-900/70 dark:shadow-black/25">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gray-500 dark:text-gray-400">
            Catalog growth
          </p>
          <h3 className="mt-1 text-lg font-semibold tracking-tight text-gray-900 dark:text-white">
            From {formatNumber(first.toolCount)} to {formatNumber(latest.toolCount)} tools
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brandColor/10 px-3 py-1 text-xs font-semibold text-brandColor dark:text-emerald-300">
          +{formatNumber(growth)} tools
          <ArrowUpRight aria-hidden className="size-3.5" />
        </span>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl bg-gray-50/70 p-1 dark:bg-white/[0.025]">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-labelledby="catalog-growth-title catalog-growth-description"
          className="h-auto w-full"
        >
          <title id="catalog-growth-title">
            ToolsTrek catalog growth by release
          </title>
          <desc id="catalog-growth-description">
            A line chart showing the recorded catalog size at each release, from{" "}
            {first.toolCount} tools at {first.label} to {latest.toolCount} tools at{" "}
            {latest.label}.
          </desc>

          <defs>
            <linearGradient id="catalog-growth-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          <g className="text-gray-200 dark:text-white/10">
            {tickValues.map((tick) => (
              <line
                key={tick}
                x1={PADDING.left}
                x2={WIDTH - PADDING.right}
                y1={yFor(tick)}
                y2={yFor(tick)}
                stroke="currentColor"
                strokeDasharray={tick === 0 ? undefined : "4 7"}
                strokeWidth="1"
              />
            ))}
          </g>

          <g className="text-gray-400 dark:text-gray-500">
            {tickValues.map((tick) => (
              <text
                key={tick}
                x={PADDING.left - 12}
                y={yFor(tick) + 4}
                textAnchor="end"
                fill="currentColor"
                fontSize="11"
              >
                {formatNumber(tick)}
              </text>
            ))}
          </g>

          <path d={areaPath} fill="url(#catalog-growth-area)" className="text-brandColor" />
          <path
            d={linePath}
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-brandColor"
          />

          <g>
            {points.map((point) => {
              const isLatest = point === latest;
              const label = `${point.label} · ${point.dateLabel} · ${formatNumber(
                point.toolCount,
              )} tools`;
              const anchor =
                point.x < 120 ? "start" : point.x > WIDTH - 120 ? "end" : "middle";
              return (
                <g key={`${point.label}-${point.date}`} className="group/point">
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r={isLatest ? 6 : 3.5}
                    fill={isLatest ? "currentColor" : undefined}
                    stroke="currentColor"
                    strokeWidth={isLatest ? 3 : 2}
                    className={
                      isLatest
                        ? "text-brandColor"
                        : "fill-white text-brandColor dark:fill-gray-950"
                    }
                    aria-label={label}
                  />
                  <text
                    x={point.x}
                    y={point.y - 14}
                    textAnchor={anchor}
                    strokeWidth="4"
                    fontSize="11"
                    fontWeight="600"
                    className="pointer-events-none fill-gray-900 stroke-white opacity-0 transition-opacity duration-150 [paint-order:stroke] group-hover/point:opacity-100 dark:fill-white dark:stroke-gray-950"
                  >
                    {label}
                  </text>
                </g>
              );
            })}
          </g>

          <g className="text-gray-500 dark:text-gray-400">
            {labelIndexes.map((index) => {
              const point = points[index];
              return (
                <text
                  key={`${point.label}-${point.date}`}
                  x={point.x}
                  y={PADDING.top + plotHeight + 26}
                  textAnchor={
                    index === 0
                      ? "start"
                      : index === points.length - 1
                        ? "end"
                        : "middle"
                  }
                  fill="currentColor"
                  fontSize="11"
                  fontWeight="600"
                >
                  {point.label}
                </text>
              );
            })}
          </g>

          <g className="text-gray-400 dark:text-gray-500">
            {labelIndexes.map((index) => {
              const point = points[index];
              return (
                <text
                  key={`${point.label}-${point.date}-date`}
                  x={point.x}
                  y={PADDING.top + plotHeight + 42}
                  textAnchor={
                    index === 0
                      ? "start"
                      : index === points.length - 1
                        ? "end"
                        : "middle"
                  }
                  fill="currentColor"
                  fontSize="10"
                >
                  {point.dateLabel}
                </text>
              );
            })}
          </g>

          <g className="text-brandColor dark:text-emerald-300">
            <line
              x1={latest.x}
              x2={latest.x}
              y1={PADDING.top}
              y2={latest.y}
              stroke="currentColor"
              strokeDasharray="3 5"
              strokeOpacity="0.4"
            />
            <text
              x={latest.x - 10}
              y={latest.y - 14}
              textAnchor="end"
              fill="currentColor"
              fontSize="12"
              fontWeight="700"
            >
              {formatNumber(latest.toolCount)}
            </text>
          </g>
        </svg>
      </div>

      <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
        <span>
          Recorded catalog snapshots, ordered by release. The live registry can
          include tools added between entries.
        </span>
        <span className="font-semibold text-gray-700 dark:text-gray-300">
          Latest snapshot: {formatNumber(latest.toolCount)} tools
        </span>
      </figcaption>
    </figure>
  );
}
