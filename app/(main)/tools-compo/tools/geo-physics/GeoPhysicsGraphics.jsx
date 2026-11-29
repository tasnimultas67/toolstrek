import { DEG } from "./calculations";

const plotPath = (points, mapX, mapY) => points.map((point, index) => `${index === 0 ? "M" : "L"}${mapX(point.x).toFixed(2)},${mapY(point.y).toFixed(2)}`).join(" ");

export function GeodesicGraphic({ initialBearing, finalBearing, converged, originLabel, destinationLabel }) {
  const point = (bearing, radius) => ({ x: 130 + Math.sin(bearing * DEG) * radius, y: 130 - Math.cos(bearing * DEG) * radius });
  const end = point(initialBearing || 0, 73);
  return <svg viewBox="0 0 560 280" role="img" aria-label={`Schematic geodesic from ${originLabel} to ${destinationLabel}, initial bearing ${initialBearing == null ? "not available" : `${initialBearing.toFixed(1)} degrees`}`} className="h-auto w-full">
    <defs><linearGradient id="routeLine" x1="0" x2="1"><stop offset="0" stopColor="#7c3aed" /><stop offset="1" stopColor="#2563eb" /></linearGradient><marker id="geoArrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#7c3aed" /></marker></defs>
    <circle cx="130" cy="130" r="96" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" /><circle cx="130" cy="130" r="64" fill="none" stroke="#dbe3ee" /><circle cx="130" cy="130" r="32" fill="none" stroke="#dbe3ee" /><path d="M34 130H226M130 34V226M62 62L198 198M198 62L62 198" stroke="#e2e8f0" />
    <path d={`M ${end.x} ${end.y} Q ${130 + end.x * 0.2} ${130 + end.y * 0.2 - 14} 130 130`} fill="none" stroke="url(#routeLine)" strokeWidth="4" markerStart="url(#geoArrow)" />
    <circle cx="130" cy="130" r="7" fill="#7c3aed" stroke="white" strokeWidth="3" /><circle cx={end.x} cy={end.y} r="7" fill="#2563eb" stroke="white" strokeWidth="3" />
    <text x="130" y="28" textAnchor="middle" className="fill-slate-500 text-[11px] font-bold">N</text>
    <text x="130" y="250" textAnchor="middle" className="fill-slate-700 text-[12px] font-extrabold">Initial azimuth {initialBearing == null ? "—" : `${initialBearing.toFixed(1)}°`}</text>
    <text x="275" y="74" className="fill-slate-400 text-[10px] font-bold uppercase tracking-[2px]">Geodesic</text>
    <text x="275" y="108" className="fill-slate-900 text-[19px] font-extrabold">{converged ? "Ellipsoid solution" : "Spherical fallback"}</text>
    <text x="275" y="138" className="fill-slate-500 text-[12px]">{originLabel} → {destinationLabel}</text>
    <path d="M276 165H495" stroke="#e2e8f0" strokeWidth="2" /><circle cx="286" cy="165" r="5" fill="#7c3aed" /><circle cx="485" cy="165" r="5" fill="#2563eb" />
    <text x="276" y="190" className="fill-slate-600 text-[11px]">Initial {initialBearing == null ? "—" : `${initialBearing.toFixed(1)}°`}</text><text x="485" y="190" textAnchor="end" className="fill-slate-600 text-[11px]">Arrival {finalBearing == null ? "—" : `${finalBearing.toFixed(1)}°`}</text>
    <text x="275" y="225" className="fill-slate-400 text-[10px]">Bearing diagram is schematic, not a map projection.</text>
  </svg>;
}

export function LandParcelGraphic({ areaSqFt, aspectRatio, unitProfile, areaLabel, unitLabel }) {
  const ratio = Math.max(0.2, Math.min(5, Number(aspectRatio) || 1));
  const sideA = Math.sqrt(Math.max(0, areaSqFt) * ratio);
  const sideB = Math.sqrt(Math.max(0, areaSqFt) / ratio);
  const shapeWidth = Math.sqrt(ratio);
  const shapeHeight = 1 / Math.sqrt(ratio);
  const sizeScale = Math.sqrt(Math.max(0, areaSqFt) / 10000);
  const maxScale = Math.min(1.4, 390 / (120 * shapeWidth), 165 / (120 * shapeHeight));
  const illustrationScale = Math.min(sizeScale, maxScale);
  const boxW = 120 * shapeWidth * illustrationScale;
  const boxH = 120 * shapeHeight * illustrationScale;
  const x = 270 - boxW / 2;
  const y = 122 - boxH / 2;
  const widthText = sideA < 1000 ? `${sideA.toFixed(1)} ft` : `${(sideA / 3.280839895).toFixed(1)} m`;
  const heightText = sideB < 1000 ? `${sideB.toFixed(1)} ft` : `${(sideB / 3.280839895).toFixed(1)} m`;
  return <svg viewBox="0 0 540 270" role="img" aria-label={`Illustrative plot with area ${areaLabel}, approximately ${widthText} by ${heightText}; ${unitProfile}`} className="h-auto w-full">
    <defs><pattern id="parcelGrid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#ede9fe" strokeWidth="1" /></pattern><marker id="plotArrow" markerWidth="7" markerHeight="7" refX="3.5" refY="3.5" orient="auto-start-reverse"><path d="M0 0L7 3.5L0 7" fill="none" stroke="#7c3aed" strokeWidth="1.4" /></marker></defs>
    <path d={`M${x} ${y + boxH + 10}V${y + boxH + 18}H${x + boxW}V${y + boxH + 10}`} fill="none" stroke="#7c3aed" strokeWidth="1.5" markerStart="url(#plotArrow)" markerEnd="url(#plotArrow)" />
    <path d={`M${x - 10} ${y}H${x - 18}V${y + boxH}H${x - 10}`} fill="none" stroke="#7c3aed" strokeWidth="1.5" markerStart="url(#plotArrow)" markerEnd="url(#plotArrow)" />
    <rect x={x} y={y} width={boxW} height={boxH} rx="5" fill="url(#parcelGrid)" stroke="#6d28d9" strokeWidth="3" />
    <rect x={x + 8} y={y + 8} width={Math.max(0, boxW - 16)} height={Math.max(0, boxH - 16)} rx="3" fill="#8b5cf6" fillOpacity="0.1" />
    <text x="270" y={y + boxH / 2 - 4} textAnchor="middle" className="fill-slate-900 text-[18px] font-extrabold">{areaLabel}</text>
    <text x="270" y={y + boxH / 2 + 15} textAnchor="middle" className="fill-slate-500 text-[10px]">illustrative area</text>
    <text x="270" y="250" textAnchor="middle" className="fill-slate-700 text-[11px] font-bold">{widthText} × {heightText} · aspect {ratio.toFixed(2)}:1 · all conversions update live</text>
    <text x="270" y="25" textAnchor="middle" className="fill-slate-400 text-[10px]">Equal-area rectangle · dimensions depend on the selected shape ratio</text>
    <title>{`${areaLabel} = ${unitLabel}; approximate equivalent parcel ${widthText} × ${heightText}`}</title>
  </svg>;
}

export function ProjectilePlot({ result, landingHeight, unitLabel, peakLabel, rangeLabel }) {
  if (!result?.points?.length) return <div className="flex h-64 items-center justify-center rounded-2xl bg-slate-50 text-sm text-slate-500 dark:bg-slate-950">Adjust inputs to draw the trajectory.</div>;
  const width = 640; const height = 340;
  const padding = { left: 54, right: 20, top: 24, bottom: 48 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const xValues = result.points.map((point) => point.x);
  const yValues = result.points.map((point) => point.y);
  const xMin = Math.min(0, ...xValues); const xMax = Math.max(0, ...xValues);
  const yMin = Math.min(0, landingHeight, ...yValues); const yMax = Math.max(0, landingHeight, result.peakHeight);
  const xPadding = Math.max((xMax - xMin) * 0.06, 0.5);
  const yPadding = Math.max((yMax - yMin) * 0.1, 0.5);
  const domainXMin = xMin < 0 ? xMin - xPadding : 0;
  const domainXMax = xMax + xPadding;
  const domainYMin = yMin - yPadding;
  const domainYMax = yMax + yPadding;
  const scale = Math.min(plotWidth / Math.max(domainXMax - domainXMin, 1e-9), plotHeight / Math.max(domainYMax - domainYMin, 1e-9));
  const drawnWidth = (domainXMax - domainXMin) * scale;
  const drawnHeight = (domainYMax - domainYMin) * scale;
  const plotLeft = padding.left + (plotWidth - drawnWidth) / 2;
  const plotTop = padding.top + (plotHeight - drawnHeight) / 2;
  const mapX = (value) => plotLeft + (value - domainXMin) * scale;
  const mapY = (value) => plotTop + (domainYMax - value) * scale;
  const path = plotPath(result.points, mapX, mapY);
  const yAtLanding = mapY(landingHeight);
  const peakX = mapX(result.peakX ?? result.range / 2);
  const peakY = mapY(result.peakHeight);
  const launchY = mapY(result.points[0].y);
  const landingX = mapX(result.range);
  return <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Projectile trajectory with range ${rangeLabel}, maximum height ${peakLabel}, flight time ${result.flightTime.toFixed(2)} seconds`} className="h-auto w-full">
    <defs><linearGradient id="trajectoryStroke" x1="0" x2="1"><stop offset="0" stopColor="#7c3aed" /><stop offset="1" stopColor="#2563eb" /></linearGradient><linearGradient id="trajectoryFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8b5cf6" stopOpacity="0.16" /><stop offset="1" stopColor="#8b5cf6" stopOpacity="0.015" /></linearGradient><marker id="plotArrowHead" markerWidth="7" markerHeight="7" refX="3.5" refY="3.5" orient="auto-start-reverse"><path d="M0 0L7 3.5L0 7" fill="none" stroke="#94a3b8" strokeWidth="1.2" /></marker></defs>
    {[0, 0.25, 0.5, 0.75, 1].map((fraction) => { const y = padding.top + fraction * plotHeight; return <line key={fraction} x1={padding.left} x2={width - padding.right} y1={y} y2={y} stroke="#e2e8f0" strokeDasharray="3 5" />; })}
    <line x1={padding.left} x2={width - padding.right} y1={yAtLanding} y2={yAtLanding} stroke="#64748b" strokeWidth="1.5" />
    <path d={`${path} L ${landingX} ${yAtLanding} L ${mapX(0)} ${yAtLanding} Z`} fill="url(#trajectoryFill)" />
    <path d={path} fill="none" stroke="url(#trajectoryStroke)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <line x1={peakX} x2={peakX} y1={peakY} y2={yAtLanding} stroke="#a78bfa" strokeDasharray="4 4" />
    <circle cx={padding.left} cy={launchY} r="6" fill="#7c3aed" stroke="white" strokeWidth="2" />
    <circle cx={peakX} cy={peakY} r="6" fill="#f59e0b" stroke="white" strokeWidth="2" />
    <circle cx={landingX} cy={yAtLanding} r="6" fill="#2563eb" stroke="white" strokeWidth="2" />
    <line x1={mapX(0)} x2={landingX} y1={height - 20} y2={height - 20} stroke="#94a3b8" markerStart="url(#plotArrowHead)" markerEnd="url(#plotArrowHead)" />
    <text x={mapX(0)} y={height - 8} className="fill-slate-500 text-[11px]">0</text><text x={landingX} y={height - 8} textAnchor="end" className="fill-slate-500 text-[11px]">{rangeLabel}</text>
    <text x={padding.left} y={18} className="fill-slate-500 text-[10px]">Height · {unitLabel}</text><text x={width / 2} y={height - 5} textAnchor="middle" className="fill-slate-700 text-[11px] font-bold">Horizontal distance · {unitLabel} · equal scale</text>
    <text x={Math.min(width - 125, peakX + 10)} y={Math.max(padding.top + 10, peakY - 10)} className="fill-amber-700 text-[10px] font-bold">Peak {peakLabel}</text>
  </svg>;
}
