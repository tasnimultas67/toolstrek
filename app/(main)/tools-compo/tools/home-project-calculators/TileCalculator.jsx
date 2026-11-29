"use client";

import { useMemo, useState } from "react";
import { Box, Calculator, Coins, Grid2X2, Info, Layers3, Ruler, Sparkles, SquareDashedBottom } from "lucide-react";
import StudioPage from "../StudioPage";
import { ProjectField, ProjectSelect, ToggleRow, UnitSwitch } from "./CalculatorControls";
import { TilePlanDiagram } from "./ProjectGraphics";
import { CURRENCIES, estimateGroutKg, formatMoney, SQFT_PER_SQM } from "./projectCalculations";
import { StudioCard, StudioStat } from "../StudioUI";

const number = (value, min = 0, max = 1000) => Math.min(max, Math.max(min, Number(value) || 0));
const roomInput = (meters, unit) => unit === "metric" ? meters.toFixed(2) : (meters / 0.3048).toFixed(2);
const tileInput = (meters, unit) => unit === "metric" ? (meters * 100).toFixed(1) : (meters / 0.0254).toFixed(2);
const tileMeasureUnit = (unit) => unit === "metric" ? "cm" : "in";
const roughWaste = (pattern) => pattern === "straight" ? 10 : pattern === "diagonal" ? 15 : 18;

export default function TileCalculator() {
  const [unit, setUnit] = useState("metric");
  const [surface, setSurface] = useState("floor");
  const [roomWidth, setRoomWidth] = useState(4.2);
  const [roomLength, setRoomLength] = useState(5.3);
  const [roomHeight, setRoomHeight] = useState(2.7);
  const [doorCount, setDoorCount] = useState(1);
  const [windowCount, setWindowCount] = useState(1);
  const [doorWidth, setDoorWidth] = useState(0.9);
  const [doorHeight, setDoorHeight] = useState(2.05);
  const [windowWidth, setWindowWidth] = useState(1.2);
  const [windowHeight, setWindowHeight] = useState(1.2);
  const [tileWidth, setTileWidth] = useState(0.6);
  const [tileLength, setTileLength] = useState(0.6);
  const [jointMm, setJointMm] = useState(3);
  const [groutDepthMm, setGroutDepthMm] = useState(8);
  const [pattern, setPattern] = useState("straight");
  const [orientation, setOrientation] = useState("auto");
  const [customWasteEnabled, setCustomWasteEnabled] = useState(false);
  const [customWaste, setCustomWaste] = useState(10);
  const [tilesPerBox, setTilesPerBox] = useState(8);
  const [pricePerBox, setPricePerBox] = useState(35);
  const [currency, setCurrency] = useState("USD");
  const roomUnit = unit === "metric" ? "m" : "ft";
  const tileUnit = tileMeasureUnit(unit);
  const roomSize = (value) => number(value, 0.1, unit === "metric" ? 100 : 328) * (unit === "metric" ? 1 : 0.3048);
  const tileSize = (value) => number(value, 1, unit === "metric" ? 200 : 80) * (unit === "metric" ? 0.01 : 0.0254);
  const jointSize = (value) => number(value, 0.5, unit === "metric" ? 25 : 1) * (unit === "metric" ? 1 : 25.4);
  const waste = customWasteEnabled ? number(customWaste, 0, 50) : roughWaste(pattern);
  const result = useMemo(() => {
    let surfaceWidth = roomWidth;
    let surfaceLength = roomLength;
    let grossArea = roomWidth * roomLength;
    let openingsArea = 0;
    if (surface === "wall") {
      surfaceWidth = roomLength;
      surfaceLength = roomHeight;
      grossArea = surfaceWidth * surfaceLength;
      openingsArea = doorCount * doorWidth * doorHeight + windowCount * windowWidth * windowHeight;
    } else if (surface === "all-walls") {
      surfaceWidth = 2 * (roomWidth + roomLength);
      surfaceLength = roomHeight;
      grossArea = surfaceWidth * surfaceLength;
      openingsArea = doorCount * doorWidth * doorHeight + windowCount * windowWidth * windowHeight;
    }
    openingsArea = Math.min(grossArea, openingsArea);
    const areaSqM = Math.max(0, grossArea - openingsArea);
    const moduleW = tileWidth + jointMm / 1000;
    const moduleL = tileLength + jointMm / 1000;
    const standard = { cols: Math.ceil(surfaceWidth / moduleW), rows: Math.ceil(surfaceLength / moduleL) };
    const rotated = { cols: Math.ceil(surfaceWidth / moduleL), rows: Math.ceil(surfaceLength / moduleW) };
    let courses = standard;
    if (orientation === "rotated") courses = rotated;
    else if (orientation === "auto" && rotated.cols * rotated.rows < standard.cols * standard.rows) courses = rotated;
    const baseTiles = Math.ceil(areaSqM / Math.max(0.0001, moduleW * moduleL));
    const tilesNeeded = Math.ceil(baseTiles * (1 + waste / 100));
    const tilesInBoxes = Math.max(1, Math.round(number(tilesPerBox, 1, 1000)));
    const boxCount = Math.ceil(tilesNeeded / tilesInBoxes);
    const purchasedTiles = boxCount * tilesInBoxes;
    const groutKg = estimateGroutKg({ areaSqM, tileWidthMm: tileWidth * 1000, tileLengthMm: tileLength * 1000, jointMm, depthMm: groutDepthMm, wastePercent: waste });
    return { surfaceWidth, surfaceLength, grossArea, openingsArea, areaSqM, cols: courses.cols, rows: courses.rows, baseTiles, tilesNeeded, boxCount, purchasedTiles, excessTiles: purchasedTiles - tilesNeeded, groutKg, cost: boxCount * number(pricePerBox, 0, 100000) };
  }, [surface, roomWidth, roomLength, roomHeight, doorCount, doorWidth, doorHeight, windowCount, windowWidth, windowHeight, tileWidth, tileLength, jointMm, groutDepthMm, waste, orientation, tilesPerBox, pricePerBox]);
  const setRoom = (setter, value) => setter(roomSize(value));
  const setTile = (setter, value) => setter(tileSize(value));
  const copy = async () => {
    const area = unit === "metric" ? `${result.areaSqM.toFixed(2)} m²` : `${(result.areaSqM * SQFT_PER_SQM).toFixed(1)} ft²`;
    const text = `TILE TAKEOFF\nSurface: ${surface === "all-walls" ? "All room walls" : surface === "wall" ? "One wall" : "Floor"}\nArea: ${area}\nTile: ${tileInput(tileWidth, unit)} × ${tileInput(tileLength, unit)} ${tileUnit}\nWaste allowance: ${waste}%\nTiles required: ${result.tilesNeeded}\nPurchase: ${result.boxCount} boxes · ${result.purchasedTiles} tiles\nGrout estimate: ${result.groutKg.toFixed(1)} kg\nMaterial cost: ${formatMoney(result.cost, currency)}`;
    try { await navigator.clipboard.writeText(text); } catch { /* clipboard can be blocked by browser settings */ }
  };
  const areaLabel = unit === "metric" ? `${result.areaSqM.toFixed(2)} m²` : `${(result.areaSqM * SQFT_PER_SQM).toFixed(1)} ft²`;

  return <StudioPage title="Tile Calculator" description="Plan floor, single-wall, or full-room wall tiling. Estimate tile counts, boxes, grout and material cost from surface dimensions, tile size, grout joint, layout direction, and a customizable waste allowance." category="Calculator" href="/tools/tile-calculator" icon={Grid2X2} badge="Tile & Grout Planner">
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><StudioStat label="Tiled area" value={areaLabel} icon={Ruler} /><StudioStat label="Tile pieces" value={result.tilesNeeded.toLocaleString()} icon={Grid2X2} /><StudioStat label="Boxes to buy" value={result.boxCount.toLocaleString()} icon={Box} /><StudioStat label="Grout estimate" value={`${result.groutKg.toFixed(1)} kg`} icon={Layers3} /></div>
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(340px,.9fr)_minmax(0,1.1fr)]"><div className="space-y-5"><StudioCard className="p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Project surface</h2><p className="mt-1 text-sm text-slate-500">Select a floor, one wall, or the full room perimeter.</p></div><UnitSwitch value={unit} onChange={setUnit} /></div><div className="mt-5"><ProjectSelect id="tile-surface" label="Surface to tile" value={surface} onChange={setSurface} options={[["floor", "Floor"], ["wall", "One wall"], ["all-walls", "All room walls"]]} /></div><div className="mt-4 grid gap-4 sm:grid-cols-2">{surface !== "wall" && <ProjectField id="tile-room-width" label="Room width" value={roomInput(roomWidth, unit)} onChange={(value) => setRoom(setRoomWidth, value)} unit={roomUnit} min="0.1" max={unit === "metric" ? "100" : "328"} step="0.01" />}<ProjectField id="tile-room-length" label={surface === "wall" ? "Wall length" : "Room length"} value={roomInput(roomLength, unit)} onChange={(value) => setRoom(setRoomLength, value)} unit={roomUnit} min="0.1" max={unit === "metric" ? "100" : "328"} step="0.01" />{surface !== "floor" && <ProjectField id="tile-room-height" label="Wall height" value={roomInput(roomHeight, unit)} onChange={(value) => setRoom(setRoomHeight, value)} unit={roomUnit} min="0.1" max={unit === "metric" ? "10" : "32.8"} step="0.01" />}</div>{surface !== "floor" && <div className="mt-4 space-y-3"><div className="grid gap-4 sm:grid-cols-2"><ProjectField id="tile-door-count" label="Doors" value={doorCount} onChange={(value) => setDoorCount(number(value, 0, 100))} min="0" max="100" step="1" /><ProjectField id="tile-window-count" label="Windows" value={windowCount} onChange={(value) => setWindowCount(number(value, 0, 100))} min="0" max="100" step="1" /></div><div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><ProjectField id="tile-door-width" label="Door width" value={roomInput(doorWidth, unit)} onChange={(value) => setDoorWidth(roomSize(value))} unit={roomUnit} min="0" max={unit === "metric" ? "5" : "16"} step="0.01" /><ProjectField id="tile-door-height" label="Door height" value={roomInput(doorHeight, unit)} onChange={(value) => setDoorHeight(roomSize(value))} unit={roomUnit} min="0" max={unit === "metric" ? "5" : "16"} step="0.01" /><ProjectField id="tile-window-width" label="Window width" value={roomInput(windowWidth, unit)} onChange={(value) => setWindowWidth(roomSize(value))} unit={roomUnit} min="0" max={unit === "metric" ? "5" : "16"} step="0.01" /><ProjectField id="tile-window-height" label="Window height" value={roomInput(windowHeight, unit)} onChange={(value) => setWindowHeight(roomSize(value))} unit={roomUnit} min="0" max={unit === "metric" ? "5" : "16"} step="0.01" /></div></div>}</StudioCard>
      <StudioCard className="p-5"><div className="flex items-center justify-between gap-3"><div><h2 className="font-bold text-slate-900 dark:text-white">Tile and joint spec</h2><p className="mt-1 text-xs text-slate-500">Coverage modules include the grout joint between tiles.</p></div><SquareDashedBottom className="h-5 w-5 text-purple-500" /></div><div className="mt-4 grid gap-4 sm:grid-cols-2"><ProjectField id="tile-width" label="Tile width" value={tileInput(tileWidth, unit)} onChange={(value) => setTile(setTileWidth, value)} unit={tileUnit} min="1" max={unit === "metric" ? "200" : "80"} step="0.1" /><ProjectField id="tile-length" label="Tile length" value={tileInput(tileLength, unit)} onChange={(value) => setTile(setTileLength, value)} unit={tileUnit} min="1" max={unit === "metric" ? "200" : "80"} step="0.1" /><ProjectField id="tile-joint" label="Grout joint width" value={unit === "metric" ? jointMm.toFixed(1) : (jointMm / 25.4).toFixed(3)} onChange={(value) => setJointMm(jointSize(value))} unit={unit === "metric" ? "mm" : "in"} min={unit === "metric" ? "0.5" : "0.02"} max={unit === "metric" ? "25" : "1"} step={unit === "metric" ? "0.1" : "0.001"} /><ProjectField id="tile-depth" label="Grout depth" value={unit === "metric" ? groutDepthMm.toFixed(1) : (groutDepthMm / 25.4).toFixed(3)} onChange={(value) => setGroutDepthMm(jointSize(value))} unit={unit === "metric" ? "mm" : "in"} min={unit === "metric" ? "1" : "0.04"} max={unit === "metric" ? "40" : "1.5"} step={unit === "metric" ? "0.1" : "0.001"} /></div><div className="mt-4 grid gap-4 sm:grid-cols-2"><ProjectSelect id="tile-pattern" label="Pattern" value={pattern} onChange={setPattern} options={[["straight", "Straight / stacked"], ["diagonal", "Diagonal"], ["herringbone", "Herringbone"]]} /><ProjectSelect id="tile-orientation" label="Tile orientation" value={orientation} onChange={setOrientation} options={[["auto", "Auto · fewer calculated cuts"], ["straight", "Width × length"], ["rotated", "Rotate 90°"]]} /></div></StudioCard>
      <StudioCard className="p-5"><div className="flex items-center justify-between gap-3"><div><h2 className="font-bold text-slate-900 dark:text-white">Waste, boxes and budget</h2><p className="mt-1 text-xs text-slate-500">Pattern-based allowance can be overridden.</p></div><Coins className="h-5 w-5 text-purple-500" /></div><div className="mt-4 space-y-3"><ToggleRow checked={customWasteEnabled} onChange={setCustomWasteEnabled} label={`Use custom waste · current ${waste}%`} description="Suggested allowance: 10% straight, 15% diagonal, 18% herringbone." />{customWasteEnabled && <ProjectField id="tile-waste" label="Custom tile waste" value={customWaste} onChange={(value) => setCustomWaste(number(value, 0, 50))} unit="%" min="0" max="50" step="1" />}</div><div className="mt-4 grid gap-4 sm:grid-cols-3"><ProjectField id="tile-per-box" label="Tiles per box" value={tilesPerBox} onChange={(value) => setTilesPerBox(number(value, 1, 1000))} min="1" max="1000" step="1" /><ProjectField id="tile-box-price" label={`Price / box (${currency})`} value={pricePerBox} onChange={(value) => setPricePerBox(number(value, 0, 100000))} unit={currency} min="0" max="100000" step="0.01" /><ProjectSelect id="tile-currency" label="Currency" value={currency} onChange={setCurrency} options={CURRENCIES.map((code) => [code, code])} /></div></StudioCard></div>
    <div className="space-y-5"><StudioCard className="overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 dark:border-slate-800"><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Tile layout preview</h2><p className="mt-1 text-xs text-slate-500">Top-down illustration with course count and measurement guides</p></div><button type="button" onClick={copy} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300"><Calculator className="h-4 w-4" />Copy takeoff</button></div><div className="bg-gradient-to-br from-slate-50 via-white to-purple-50/70 p-4 dark:from-slate-950 dark:via-slate-900 dark:to-purple-950/20 sm:p-6"><TilePlanDiagram cols={result.cols} rows={result.rows} roomWidth={result.surfaceWidth} roomLength={result.surfaceLength} unit={unit} tileWidth={tileWidth} tileLength={tileLength} pattern={pattern} tileCount={result.tilesNeeded} /></div></StudioCard>
      <StudioCard className="p-5"><div className="flex items-center justify-between gap-3"><div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Material takeoff</h2><p className="mt-1 text-xs text-slate-500">The box count rounds up to complete cartons.</p></div><Box className="h-5 w-5 text-purple-500" /></div><div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/60"><div className="text-xs font-semibold text-slate-500">Area before waste</div><div className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">{areaLabel}</div><div className="mt-1 text-xs text-slate-500">{result.openingsArea > 0 ? `${unit === "metric" ? result.openingsArea.toFixed(2) + " m²" : (result.openingsArea * SQFT_PER_SQM).toFixed(1) + " ft²"} openings deducted` : "No openings deducted"}</div></div><div className="rounded-xl bg-purple-50 p-4 dark:bg-purple-950/30"><div className="text-xs font-semibold text-purple-700 dark:text-purple-300">Buy</div><div className="mt-1 text-2xl font-extrabold text-purple-900 dark:text-purple-100">{result.boxCount} boxes</div><div className="mt-1 text-xs text-purple-700 dark:text-purple-300">{result.purchasedTiles} tiles · {result.excessTiles} over calculated need</div></div><div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/60"><div className="text-xs font-semibold text-slate-500">Grout estimate</div><div className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">{result.groutKg.toFixed(1)} kg</div><div className="mt-1 text-xs text-slate-500">Includes configured depth, joint and waste.</div></div><div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-950/60"><div className="text-xs font-semibold text-slate-500">Material budget</div><div className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">{formatMoney(result.cost, currency)}</div><div className="mt-1 text-xs text-slate-500">Tiles only · based on price per box.</div></div></div></StudioCard>
      <StudioCard className="p-4"><div className="flex gap-2 text-xs leading-5 text-slate-500"><Info className="mt-0.5 h-4 w-4 shrink-0 text-purple-500" /><p>Tile counts are a planning estimate based on area/course coverage, selected orientation and a waste allowance. Diagonal and herringbone patterns need more cuts; verify actual layout, edge cuts, movement joints, substrate and adhesive with the installer. Grout weight is an estimate and depends on product density and installation depth.</p></div></StudioCard></div></div>
  </StudioPage>;
}
