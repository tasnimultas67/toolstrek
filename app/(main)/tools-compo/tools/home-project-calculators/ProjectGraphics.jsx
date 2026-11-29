export function StairDiagram({ result, heightMm, goingMm, riserCount, unitLabel }) {
  if (!result || heightMm <= 0 || goingMm <= 0 || riserCount < 2) return null;
  const bottom = 248;
  const top = 58;
  const firstX = 95;
  const drawnTreads = Math.max(1, result.treadCount);
  const dx = Math.min(330 / drawnTreads, 42);
  const dy = top / Math.max(2, riserCount);
  let x = firstX;
  let y = bottom;
  let path = `M ${firstX} ${bottom}`;
  const stepsToDraw = riserCount;
  for (let index = 1; index <= stepsToDraw; index += 1) {
    y -= dy;
    path += ` L ${x} ${y}`;
    if (index < stepsToDraw) {
      x += dx;
      path += ` L ${x} ${y}`;
    }
  }
  const fillPath = `${path} L ${x} ${bottom} Z`;
  const heightLabel = unitLabel === "m" ? `${(heightMm / 1000).toFixed(2)} m` : `${(heightMm / 304.8).toFixed(2)} ft`;
  const runLabel = unitLabel === "m" ? `${(result.runMm / 1000).toFixed(2)} m` : `${(result.runMm / 304.8).toFixed(2)} ft`;
  const goingLabel = unitLabel === "m" ? `${(goingMm / 10).toFixed(0)} cm going` : `${(goingMm / 25.4).toFixed(1)} in going`;
  return <svg viewBox="0 0 560 310" role="img" aria-label={`Stair flight diagram with ${riserCount} equal risers, ${result.treadCount} treads and a ${heightLabel} floor-to-floor rise`} className="h-auto w-full">
    <defs><linearGradient id="stairFill" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#ede9fe" /><stop offset="1" stopColor="#e0e7ff" /></linearGradient><marker id="stairArrow" markerWidth="7" markerHeight="7" refX="3.5" refY="3.5" orient="auto-start-reverse"><path d="M0 0L7 3.5L0 7" fill="none" stroke="#7c3aed" strokeWidth="1.4" /></marker></defs>
    <path d={fillPath} fill="url(#stairFill)" stroke="#6d28d9" strokeWidth="3" strokeLinejoin="round" />
    <path d={`M 68 ${bottom} H 500 M 68 265 H ${x}`} stroke="#94a3b8" strokeWidth="1.5" />
    <path d={`M 72 ${bottom} V ${top + 8}`} stroke="#7c3aed" strokeWidth="1.5" markerStart="url(#stairArrow)" markerEnd="url(#stairArrow)" />
    <path d={`M ${firstX} 282 H ${x}`} stroke="#7c3aed" strokeWidth="1.5" markerStart="url(#stairArrow)" markerEnd="url(#stairArrow)" />
    <text x="17" y="160" className="fill-slate-700 text-[12px] font-bold" transform="rotate(-90 24 160)">{heightLabel} rise</text>
    <text x={(firstX + x) / 2} y="300" textAnchor="middle" className="fill-slate-700 text-[12px] font-bold">{runLabel} total run</text>
    <text x="355" y="34" textAnchor="end" className="fill-slate-500 text-[11px]">{riserCount} rises · {result.treadCount} treads · {goingLabel}</text>
    <text x="500" y="275" textAnchor="end" className="fill-purple-700 text-[12px] font-bold">Pitch {result.pitch.toFixed(1)}°</text>
  </svg>;
}

export function PaintRoomDiagram({ width, length, height, doors, windows, area, unit, coats }) {
  const lengthText = unit === "metric" ? `${length.toFixed(1)} × ${width.toFixed(1)} × ${height.toFixed(1)} m` : `${length.toFixed(1)} × ${width.toFixed(1)} × ${height.toFixed(1)} ft`;
  const areaText = unit === "metric" ? `${area.toFixed(1)} m²` : `${(area * 10.7639104167).toFixed(0)} ft²`;
  return <svg viewBox="0 0 520 300" role="img" aria-label={`Illustrated room, ${lengthText}, with ${doors} doors and ${windows} windows. Paintable surface ${area.toFixed(1)} square metres.`} className="h-auto w-full">
    <defs><linearGradient id="paintWall" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#f5f3ff" /><stop offset="1" stopColor="#ddd6fe" /></linearGradient><linearGradient id="paintSide" x1="0" x2="1"><stop offset="0" stopColor="#e0e7ff" /><stop offset="1" stopColor="#c7d2fe" /></linearGradient></defs>
    <path d="M75 78L260 34L445 78L260 126Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" /><path d="M75 78L260 126V250L75 205Z" fill="url(#paintSide)" stroke="#a5b4fc" strokeWidth="2" /><path d="M260 126L445 78V205L260 250Z" fill="url(#paintWall)" stroke="#c4b5fd" strokeWidth="2" /><path d="M75 205L260 250L445 205" fill="none" stroke="#94a3b8" strokeWidth="2" />
    {windows > 0 && <><path d="M316 119L382 102V160L316 177Z" fill="#bfdbfe" stroke="#64748b" strokeWidth="2" /><path d="M347 110V169M316 148L382 131" stroke="#ffffff" strokeWidth="2" /></>}
    {doors > 0 && <><path d="M111 127L165 141V206L111 192Z" fill="#c4b5fd" stroke="#64748b" strokeWidth="2" /><path d="M111 127L138 117L191 131V195L165 206" fill="none" stroke="#64748b" strokeWidth="2" /><circle cx="155" cy="170" r="3" fill="#64748b" /></>}
    <rect x="190" y="266" width="152" height="24" rx="12" fill="#fff" stroke="#e2e8f0" /><text x="266" y="282" textAnchor="middle" className="fill-slate-700 text-[11px] font-bold">{areaText} · {coats} coats</text>
    <text x="260" y="18" textAnchor="middle" className="fill-slate-500 text-[11px]">Room surfaces · openings removed before coat allowance</text>
  </svg>;
}

export function TilePlanDiagram({ cols, rows, roomWidth, roomLength, unit, pattern, tileCount }) {
  const left = 74; const top = 40; const width = 370; const height = 190;
  const colsShown = Math.min(12, Math.max(1, cols)); const rowsShown = Math.min(7, Math.max(1, rows));
  const cellWidth = width / colsShown; const cellHeight = height / rowsShown;
  const rotate = pattern === "diagonal";
  return <svg viewBox="0 0 520 290" role="img" aria-label={`Top view tile layout, approximately ${cols} columns by ${rows} rows, ${tileCount} tiles including waste allowance`} className="h-auto w-full">
    <defs><pattern id="tileFill" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#f5f3ff" /><path d="M22 2L2 22" stroke="#ede9fe" strokeWidth="2" /></pattern><marker id="tileArrow" markerWidth="7" markerHeight="7" refX="3.5" refY="3.5" orient="auto-start-reverse"><path d="M0 0L7 3.5L0 7" fill="none" stroke="#7c3aed" strokeWidth="1.4" /></marker></defs>
    <rect x={left} y={top} width={width} height={height} rx="3" fill="url(#tileFill)" stroke="#7c3aed" strokeWidth="2" />
    {Array.from({ length: colsShown - 1 }, (_, index) => <path key={`v${index}`} d={`M ${left + (index + 1) * cellWidth} ${top} V ${top + height}`} stroke="#94a3b8" strokeWidth="1.5" />)}
    {Array.from({ length: rowsShown - 1 }, (_, index) => <path key={`h${index}`} d={`M ${left} ${top + (index + 1) * cellHeight} H ${left + width}`} stroke="#94a3b8" strokeWidth="1.5" />)}
    {rotate && <path d={`M ${left} ${top + height} L ${left + width} ${top}`} stroke="#c4b5fd" strokeDasharray="5 5" strokeWidth="2" />}
    <path d={`M ${left} 24 H ${left + width}`} stroke="#7c3aed" strokeWidth="1.5" markerStart="url(#tileArrow)" markerEnd="url(#tileArrow)" /><path d={`M 52 ${top} V ${top + height}`} stroke="#7c3aed" strokeWidth="1.5" markerStart="url(#tileArrow)" markerEnd="url(#tileArrow)" />
    <text x={left + width / 2} y="17" textAnchor="middle" className="fill-slate-700 text-[11px] font-bold">{roomLength.toFixed(2)} {unit === "metric" ? "m" : "ft"}</text><text x="18" y={top + height / 2} textAnchor="middle" className="fill-slate-700 text-[11px] font-bold" transform={`rotate(-90 18 ${top + height / 2})`}>{roomWidth.toFixed(2)} {unit === "metric" ? "m" : "ft"}</text>
    <text x="260" y="266" textAnchor="middle" className="fill-slate-500 text-[11px]">Illustrative layout · {cols} × {rows} courses · {pattern}</text>
  </svg>;
}
