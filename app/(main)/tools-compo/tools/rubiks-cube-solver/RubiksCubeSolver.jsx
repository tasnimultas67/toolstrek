"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Cuboid,
  Eraser,
  FlaskConical,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Shuffle,
  Sparkles,
  X,
} from "lucide-react";
import StudioPage from "../StudioPage";
import { PrimaryButton, StudioCard, StudioStat } from "../StudioUI";
import {
  CUBE_COLORS,
  FACE_NAMES,
  applyMoves,
  createEntryCube,
  createSolvedCube,
  describeMove,
  parseAlgorithm,
  randomScramble,
  toCubeJsFacelets,
  validateCube,
} from "./rubiksCubeMath";

const TOOL_HREF = "/tools/rubiks-cube-solver";
const CUBE_FACE_ORDER = ["F", "R", "B", "L", "U", "D"];
const STARTER_PALETTE = [
  ["W", "White", "#f8fafc"],
  ["R", "Red", "#ef4444"],
  ["G", "Green", "#16a34a"],
  ["Y", "Yellow", "#facc15"],
  ["O", "Orange", "#f97316"],
  ["B", "Blue", "#3b82f6"],
];
const RGB_PALETTE = [
  { key: "W", rgb: [244, 244, 244] },
  { key: "R", rgb: [214, 48, 48] },
  { key: "G", rgb: [18, 145, 63] },
  { key: "Y", rgb: [244, 218, 28] },
  { key: "O", rgb: [242, 112, 20] },
  { key: "B", rgb: [37, 91, 206] },
];
const TUTORIAL_STEPS = [
  { title: "White cross", text: "Place the four white edge pieces around the white centre. Match each edge’s other color to the center on that side." },
  { title: "White corners", text: "Bring each white corner above its slot, then insert it without disturbing the completed cross. Common right-side insert: R U R′." },
  { title: "Middle-layer edges", text: "Use top-layer edges without yellow. Insert to the right with U R U′ R′ U′ F′ U F, or to the left with U′ L′ U L U F U′ F′." },
  { title: "Yellow cross", text: "Build a yellow cross on top with F R U R′ U′ F′. The side colors can be aligned in a later stage." },
  { title: "Yellow face", text: "Orient the yellow corners with the Sune sequence: R U R′ U R U2 R′. Repeat as the case requires." },
  { title: "Yellow corners", text: "Move the last-layer corners into their correct positions. Keep the cube orientation fixed while applying a corner cycle." },
  { title: "Yellow edges", text: "Cycle the final edges to match all side centers. Use a U-permutation and its mirror, then align the last layer." },
];

const COLOR_LABEL = Object.fromEntries(CUBE_COLORS.map(({ key, name }) => [key, name]));
const COLOR_STYLE = Object.fromEntries(CUBE_COLORS.map(({ key, hex, text }) => [key, { backgroundColor: hex, color: text }]));

function CubeNet({ cube, selectedColor, onPaint, painting, onPaintingChange, activeFace }) {
  const layout = [null, "U", null, null, "L", "F", "R", "B", null, "D", null, null];
  return (
    <div
      className="mx-auto grid w-full max-w-xl grid-cols-4 gap-1.5 sm:gap-2"
      onPointerUp={() => onPaintingChange(false)}
      onPointerLeave={() => onPaintingChange(false)}
      aria-label="Cube color entry map"
    >
      {layout.map((face, slot) => face ? (
        <div key={face} className={`aspect-square min-w-0 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800 sm:rounded-2xl sm:p-1.5 ${activeFace === face ? "ring-2 ring-amber-400 ring-offset-1 ring-offset-white dark:ring-offset-slate-900" : ""}`}>
          <div className="grid h-full grid-cols-3 grid-rows-3 gap-0.5 sm:gap-1">
            {cube[face].map((color, index) => {
              const isCenter = index === 4;
              const label = color ? COLOR_LABEL[color] : "empty";
              return (
                <button
                  key={`${face}-${index}`}
                  type="button"
                  disabled={isCenter}
                  aria-label={`${FACE_NAMES[face]} side, square ${index + 1}: ${label}${isCenter ? ", fixed center" : ""}`}
                  title={isCenter ? `${FACE_NAMES[face]} center` : `${FACE_NAMES[face]} ${index + 1}: ${label}`}
                  onPointerDown={(event) => {
                    if (!isCenter) {
                      event.preventDefault();
                      onPaintingChange(true);
                      onPaint(face, index, selectedColor);
                    }
                  }}
                  onPointerEnter={() => {
                    if (painting && !isCenter) onPaint(face, index, selectedColor);
                  }}
                  onClick={() => { if (!isCenter) onPaint(face, index, selectedColor); }}
                  style={color ? COLOR_STYLE[color] : undefined}
                  className={`min-h-0 min-w-0 rounded-[4px] border transition-colors sm:rounded-md ${color ? "border-black/10 shadow-inner" : "border-slate-300 bg-white hover:bg-purple-50 dark:border-slate-600 dark:bg-slate-950 dark:hover:bg-slate-700"} ${isCenter ? "cursor-not-allowed ring-1 ring-slate-500/20" : "cursor-crosshair"}`}
                >
                  {isCenter && <span className="sr-only">Fixed center</span>}
                </button>
              );
            })}
          </div>
          <span className="sr-only">{FACE_NAMES[face]} face, position {slot + 1}</span>
        </div>
      ) : <div key={`spacer-${slot}`} aria-hidden="true" />)}
    </div>
  );
}

function CubeFace({ face, cube, activeFace }) {
  return (
    <div
      aria-label={`${FACE_NAMES[face]} face`}
      className={`absolute left-1/2 top-1/2 grid grid-cols-3 grid-rows-3 gap-1 rounded-xl border-[5px] border-slate-950 bg-slate-950 p-1 shadow-lg ${activeFace === face ? "ring-4 ring-amber-300 ring-offset-2 ring-offset-slate-950" : ""}`}
      style={{
        width: 186,
        height: 186,
        marginLeft: -93,
        marginTop: -93,
        transform: {
          F: "translateZ(93px)",
          R: "rotateY(90deg) translateZ(93px)",
          B: "rotateY(180deg) translateZ(93px)",
          L: "rotateY(-90deg) translateZ(93px)",
          U: "rotateX(90deg) translateZ(93px)",
          D: "rotateX(-90deg) translateZ(93px)",
        }[face],
        backfaceVisibility: "hidden",
      }}
    >
      {cube[face].map((color, index) => (
        <span
          key={`${face}-${index}`}
          aria-hidden="true"
          style={color ? COLOR_STYLE[color] : undefined}
          className={`rounded-md border ${color ? "border-black/20 shadow-sm" : "border-slate-700 bg-slate-800"}`}
        />
      ))}
    </div>
  );
}

function CubeView({ cube, activeMove }) {
  const [rotation, setRotation] = useState({ x: -24, y: -35 });
  const drag = useRef(null);
  const resetView = () => setRotation({ x: -24, y: -35 });
  const activeFace = activeMove?.face;
  return (
    <div className="relative flex min-h-[350px] w-full touch-none items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-violet-50 via-slate-50 to-indigo-50 dark:from-violet-950/40 dark:via-slate-950 dark:to-indigo-950/50">
      <div
        role="img"
        aria-label="Interactive 3D view of the Rubik’s cube. Drag to change the viewing angle."
        className="relative h-[300px] w-full max-w-[360px] cursor-grab active:cursor-grabbing"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerMove={(event) => {
          if (!drag.current) return;
          const dx = event.clientX - drag.current.x;
          const dy = event.clientY - drag.current.y;
          drag.current = { x: event.clientX, y: event.clientY };
          setRotation((current) => ({ x: Math.max(-75, Math.min(75, current.x + dy * 0.7)), y: current.y + dx * 0.7 }));
        }}
        onPointerUp={(event) => {
          drag.current = null;
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
          }
        }}
        onPointerCancel={() => { drag.current = null; }}
        onLostPointerCapture={() => { drag.current = null; }}
      >
        <div className="absolute inset-0" style={{ perspective: "900px" }}>
          <div className="absolute left-1/2 top-1/2 h-[186px] w-[186px]" style={{ transformStyle: "preserve-3d", transform: `translate(-50%, -50%) rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`, transition: "transform 180ms ease-out" }}>
            {CUBE_FACE_ORDER.map((face) => (
              <CubeFace key={face} face={face} cube={cube} activeFace={activeFace} />
            ))}
          </div>
        </div>
      </div>
      <button type="button" onClick={resetView} className="absolute bottom-3 right-3 inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white/90 px-2.5 text-xs font-semibold text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-300">
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset view
      </button>
      <span className="absolute left-3 top-3 rounded-lg bg-white/75 px-2 py-1 text-[10px] font-semibold text-slate-500 dark:bg-slate-900/75 dark:text-slate-400">Drag to look around</span>
    </div>
  );
}

function MoveNotation({ moves, step, onSelect }) {
  if (!moves.length) return null;
  return (
    <div className="mt-4">
      <div className="mb-2 flex items-center justify-between gap-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
        <span>Solution moves</span><span>{step} / {moves.length}</span>
      </div>
      <div className="flex max-h-24 flex-wrap gap-1.5 overflow-y-auto rounded-xl bg-slate-50 p-2 dark:bg-slate-950">
        {moves.map((move, index) => (
          <button
            type="button"
            key={`${move.token}-${index}`}
            onClick={() => onSelect(index + 1)}
            aria-current={index + 1 === step ? "step" : undefined}
            className={`min-w-10 rounded-lg border px-2 py-1 font-mono text-sm font-bold transition ${index < step ? "border-purple-200 bg-purple-100 text-purple-800 dark:border-purple-900 dark:bg-purple-950/60 dark:text-purple-200" : "border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"} ${index === step ? "ring-2 ring-amber-400" : ""}`}
          >{move.token}</button>
        ))}
      </div>
    </div>
  );
}

function CameraCapture({ stream, face, setFace, onStart, onStop, onCapture, message, videoRef, busy }) {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-sky-200 bg-sky-50 p-3 text-xs leading-5 text-sky-900 dark:border-sky-900/60 dark:bg-sky-950/30 dark:text-sky-200">
        Camera access is requested only after you press <strong>Start camera</strong>. Capture each face straight on, with the face name matching its fixed center; check the colors on the map before solving.
      </div>
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(12rem,.75fr)]">
        <div className="overflow-hidden rounded-2xl bg-slate-950">
          {stream ? <video ref={videoRef} autoPlay playsInline muted className="aspect-video w-full object-cover" /> : <div className="flex aspect-video flex-col items-center justify-center gap-3 text-slate-400"><Camera className="h-8 w-8" aria-hidden="true" /><span className="text-sm">Camera preview appears here</span></div>}
        </div>
        <div className="flex flex-col justify-center gap-3">
          <label htmlFor="camera-face" className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Face currently in view</label>
          <select id="camera-face" value={face} onChange={(event) => setFace(event.target.value)} className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
            {CUBE_FACE_ORDER.map((faceKey) => <option key={faceKey} value={faceKey}>{FACE_NAMES[faceKey]} ({faceKey})</option>)}
          </select>
          {stream ? <><button type="button" onClick={onCapture} disabled={busy} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50 dark:bg-purple-600"><Camera className="h-4 w-4" aria-hidden="true" /> Capture {FACE_NAMES[face]}</button><button type="button" onClick={onStop} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"><X className="h-4 w-4" aria-hidden="true" /> Stop camera</button></> : <button type="button" onClick={onStart} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-bold text-white dark:bg-purple-600"><Camera className="h-4 w-4" aria-hidden="true" /> Start camera</button>}
        </div>
      </div>
      {message && <p role="status" className="rounded-xl bg-slate-50 p-3 text-sm leading-5 text-slate-600 dark:bg-slate-950 dark:text-slate-300">{message}</p>}
    </div>
  );
}

export default function RubiksCubeSolver() {
  const [cube, setCube] = useState(createEntryCube);
  const [mode, setMode] = useState("colors");
  const [selectedColor, setSelectedColor] = useState("W");
  const [scrambleText, setScrambleText] = useState("");
  const [moves, setMoves] = useState([]);
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [playSpeed, setPlaySpeed] = useState(900);
  const [painting, setPainting] = useState(false);
  const [cameraFace, setCameraFace] = useState("F");
  const [cameraStream, setCameraStream] = useState(null);
  const [cameraMessage, setCameraMessage] = useState("");
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const workerRef = useRef(null);
  const solveVersionRef = useRef(0);

  const validation = useMemo(() => validateCube(cube), [cube]);
  const colorCounts = validation.counts;
  const filled = Object.values(colorCounts).reduce((total, count) => total + count, 0);
  const displayCube = useMemo(() => step > 0 && moves.length ? applyMoves(cube, moves.slice(0, step)) : cube, [cube, moves, step]);
  const currentMove = moves[step] ?? null;
  const isAtSolution = moves.length > 0 && step === moves.length;

  useEffect(() => {
    if (videoRef.current && cameraStream) videoRef.current.srcObject = cameraStream;
  }, [cameraStream, mode]);

  useEffect(() => {
    if (!playing) return undefined;
    const timer = window.setInterval(() => {
      setStep((current) => {
        if (current >= moves.length) {
          setPlaying(false);
          return current;
        }
        return current + 1;
      });
    }, playSpeed);
    return () => window.clearInterval(timer);
  }, [playing, moves.length, playSpeed]);

  useEffect(() => () => { workerRef.current?.terminate(); }, []);
  useEffect(() => () => { cameraStream?.getTracks().forEach((track) => track.stop()); }, [cameraStream]);

  useEffect(() => {
    if (!moves.length) return undefined;
    const onKeyDown = (event) => {
      if (event.target instanceof HTMLElement && ["INPUT", "TEXTAREA", "SELECT"].includes(event.target.tagName)) return;
      if (event.key === "ArrowRight") setStep((current) => Math.min(moves.length, current + 1));
      if (event.key === "ArrowLeft") setStep((current) => Math.max(0, current - 1));
      if (event.code === "Space") { event.preventDefault(); setPlaying((current) => !current); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [moves.length]);

  const clearSolution = () => {
    solveVersionRef.current += 1;
    setMoves([]);
    setStep(0);
    setPlaying(false);
  };

  const updateCube = (nextCube) => {
    setCube(nextCube);
    clearSolution();
    setError("");
    setNotice("");
  };

  const paintSticker = (face, index, color) => {
    setCube((current) => ({ ...current, [face]: current[face].map((value, sticker) => sticker === index ? color : value) }));
    clearSolution();
    setError("");
    setNotice("");
  };

  const clearCube = () => {
    cameraStream?.getTracks().forEach((track) => track.stop());
    setCameraStream(null);
    updateCube(createEntryCube());
    setMode("colors");
    setSelectedColor("W");
    setScrambleText("");
  };

  const showSolvedCube = () => {
    updateCube(createSolvedCube());
    setMode("colors");
    setNotice("Solved cube loaded. Enter a scramble or paint a different position to solve it.");
  };

  const loadRandomCube = () => {
    const scramble = randomScramble(20);
    const nextCube = applyMoves(createSolvedCube(), scramble);
    updateCube(nextCube);
    setMode("colors");
    setScrambleText(scramble.map((move) => move.token).join(" "));
    setNotice(`A legal random cube is ready. Scramble: ${scramble.map((move) => move.token).join(" ")}`);
  };

  const applyScramble = () => {
    const parsed = parseAlgorithm(scrambleText);
    if (parsed.error) { setError(parsed.error); return; }
    updateCube(applyMoves(createSolvedCube(), parsed.moves));
    setNotice(`Scramble applied: ${parsed.moves.map((move) => move.token).join(" ")}`);
    setMode("colors");
  };

  const getWorker = () => {
    if (workerRef.current) return workerRef.current;
    if (typeof Worker === "undefined") throw new Error("Web Workers are not available in this browser.");
    const worker = new Worker(new URL("./rubiksCubeSolver.worker.js", import.meta.url));
    workerRef.current = worker;
    return worker;
  };

  const solveCube = () => new Promise((resolve, reject) => {
    const worker = getWorker();
    const timeout = window.setTimeout(() => {
      workerRef.current?.terminate();
      workerRef.current = null;
      reject(new Error("The solver took too long to respond. Check your connection and try again."));
    }, 60_000);
    worker.onmessage = (event) => {
      window.clearTimeout(timeout);
      if (event.data?.ok) resolve(event.data.moves);
      else reject(new Error(event.data?.error || "The solver could not solve this position."));
    };
    worker.onerror = () => {
      window.clearTimeout(timeout);
      workerRef.current?.terminate();
      workerRef.current = null;
      reject(new Error("Could not load the browser solver. Check your internet connection and try again."));
    };
    worker.postMessage({ facelets: toCubeJsFacelets(cube) });
  });

  const handleSolve = async () => {
    cameraStream?.getTracks().forEach((track) => track.stop());
    setCameraStream(null);
    setError("");
    setNotice("");
    if (!validation.valid) {
      setError(validation.errors[0] || "Complete and check all six sides before solving.");
      return;
    }
    setBusy(true);
    const solveVersion = solveVersionRef.current;
    setMoves([]);
    setStep(0);
    setPlaying(false);
    setNotice("Loading the solver and checking the cube locally. The first solve can take a few seconds.");
    try {
      const solution = await solveCube();
      if (solveVersion !== solveVersionRef.current) return;
      const parsed = solution ? parseAlgorithm(solution) : { moves: [], error: "" };
      if (parsed.error) throw new Error("The solver returned a move sequence this page could not read.");
      setMoves(parsed.moves);
      setStep(0);
      setNotice(parsed.moves.length ? `Solution ready: ${parsed.moves.length} moves. Follow each turn and press Next move when your real cube matches.` : "This cube is already solved.");
    } catch (solveError) {
      if (solveVersion === solveVersionRef.current) setError(solveError instanceof Error ? solveError.message : "Unable to solve this cube.");
    } finally {
      setBusy(false);
    }
  };

  const startCamera = async () => {
    setCameraMessage("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraMessage("Camera capture is unavailable in this browser. Use Enter colours or Scramble instead.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      setCameraStream(stream);
      setCameraMessage(`Camera ready. Hold the ${FACE_NAMES[cameraFace].toLowerCase()} face straight toward the camera, then capture it.`);
    } catch {
      setCameraMessage("Camera access was not granted or no camera was found. You can still enter the colors manually.");
    }
  };

  const stopCamera = () => {
    cameraStream?.getTracks().forEach((track) => track.stop());
    setCameraStream(null);
    setCameraMessage("Camera stopped.");
  };

  const captureFace = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !video.videoWidth) {
      setCameraMessage("Wait for the camera preview, then try the capture again.");
      return;
    }
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const readPixel = (x, y) => {
      const radius = Math.max(2, Math.round(Math.min(canvas.width, canvas.height) * 0.012));
      const data = context.getImageData(Math.max(0, x - radius), Math.max(0, y - radius), radius * 2 + 1, radius * 2 + 1).data;
      const rgb = [0, 0, 0];
      for (let index = 0; index < data.length; index += 4) {
        rgb[0] += data[index]; rgb[1] += data[index + 1]; rgb[2] += data[index + 2];
      }
      const samples = data.length / 4;
      return rgb.map((channel) => channel / samples);
    };
    const classify = (rgb) => RGB_PALETTE.map((color) => ({ key: color.key, score: color.rgb.reduce((total, channel, index) => total + (channel - rgb[index]) ** 2, 0) })).sort((a, b) => a.score - b.score)[0].key;
    const samples = Array.from({ length: 9 }, (_, index) => {
      const col = index % 3;
      const row = Math.floor(index / 3);
      return classify(readPixel(Math.round(((col + 0.5) / 3) * canvas.width), Math.round(((row + 0.5) / 3) * canvas.height)));
    });
    const fixedCenter = CUBE_COLORS.find((color) => color.face === cameraFace)?.key;
    samples[4] = fixedCenter;
    setCube((current) => ({ ...current, [cameraFace]: samples }));
    clearSolution();
    setError("");
    const nextFaceIndex = CUBE_FACE_ORDER.indexOf(cameraFace) + 1;
    setCameraMessage(nextFaceIndex < CUBE_FACE_ORDER.length ? `${FACE_NAMES[cameraFace]} captured. Check its colors on the map, then show ${FACE_NAMES[CUBE_FACE_ORDER[nextFaceIndex]].toLowerCase()} and capture again.` : "All six faces were captured. Check the map carefully and correct any color the camera misread.");
    if (nextFaceIndex < CUBE_FACE_ORDER.length) setCameraFace(CUBE_FACE_ORDER[nextFaceIndex]);
  };

  const setModeAndStopCamera = (nextMode) => {
    if (nextMode !== "camera" && cameraStream) stopCamera();
    setMode(nextMode);
  };

  const currentInstruction = currentMove ? describeMove(currentMove) : "Your cube will appear here as you enter its colors.";
  const canSolve = validation.valid && !busy;

  return (
    <StudioPage title="Rubik’s Cube Solver" category="Games" href={TOOL_HREF}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StudioStat label="Stickers entered" value={`${filled} / 54`} detail="The six centers are fixed" icon={Cuboid} />
        <StudioStat label="Color check" value={validation.valid ? "Ready" : "Needs input"} detail={validation.valid ? "Counts and pieces look consistent" : "Enter each sticker and review errors"} icon={validation.valid ? Check : CircleHelp} />
        <StudioStat label="Solution" value={moves.length ? `${moves.length} moves` : "—"} detail={moves.length ? "Kociemba two-phase solver" : "Solve to create a move list"} icon={Sparkles} />
        <StudioStat label="Progress" value={moves.length ? `${step} / ${moves.length}` : "—"} detail={moves.length ? isAtSolution ? "Cube solved" : "Moves applied in the viewer" : "Use arrows or playback controls"} icon={RotateCw} />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.08fr)_minmax(0,.92fr)]">
        <StudioCard className="p-4 sm:p-6">
          <div className="mb-5 flex items-start gap-3">
            <div className="rounded-xl bg-purple-100 p-2.5 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"><Cuboid className="h-5 w-5" aria-hidden="true" /></div>
            <div><p className="text-[11px] font-bold uppercase tracking-[0.14em] text-purple-700 dark:text-purple-300">3×3 cube input</p><h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">Enter your cube</h2><p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">Hold white on top and green facing you. Keep the standard centers fixed, then fill the stickers or enter a scramble.</p></div>
          </div>

          <div role="tablist" aria-label="How to enter the cube" className="mb-4 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            {[{ id: "camera", label: "Camera", Icon: Camera }, { id: "colors", label: "Enter colors", Icon: Cuboid }, { id: "scramble", label: "Scramble", Icon: Shuffle }].map(({ id, label, Icon }) => (
              <button key={id} type="button" role="tab" aria-selected={mode === id} onClick={() => setModeAndStopCamera(id)} className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-bold transition sm:text-sm ${mode === id ? "bg-white text-purple-800 shadow-sm dark:bg-slate-950 dark:text-purple-200" : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"}`}><Icon className="h-4 w-4" aria-hidden="true" />{label}</button>
            ))}
          </div>

          {mode === "colors" && <>
            <p className="mb-3 text-xs leading-5 text-slate-500 dark:text-slate-400">Pick a color, then tap or drag across the net. Fixed centers show which side is which. Layout: top above left, front, right and back; bottom below front.</p>
            <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {STARTER_PALETTE.map(([key, name, color]) => (
                <button key={key} type="button" aria-pressed={selectedColor === key} onClick={() => setSelectedColor(key)} className={`flex min-h-10 items-center justify-between gap-2 rounded-xl border px-2.5 text-left text-xs font-semibold transition ${selectedColor === key ? "border-purple-500 bg-purple-50 text-purple-900 ring-2 ring-purple-100 dark:bg-purple-950/40 dark:text-purple-100 dark:ring-purple-950" : "border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"}`}><span className="flex min-w-0 items-center gap-2"><span className="h-4 w-4 shrink-0 rounded-full border border-black/10" style={{ backgroundColor: color }} /><span>{name}</span></span><span className="tabular-nums text-[10px] text-slate-500">{colorCounts[key]} / 9</span></button>
              ))}
            </div>
            <CubeNet cube={cube} selectedColor={selectedColor} onPaint={paintSticker} painting={painting} onPaintingChange={setPainting} activeFace={currentMove?.face} />
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={clearCube} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300"><Eraser className="h-4 w-4" aria-hidden="true" /> Clear</button>
              <button type="button" onClick={showSolvedCube} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300"><Check className="h-4 w-4" aria-hidden="true" /> Solved cube</button>
              <button type="button" onClick={loadRandomCube} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300"><Shuffle className="h-4 w-4" aria-hidden="true" /> Try a random cube</button>
            </div>
          </>}

          {mode === "scramble" && <div className="space-y-4">
            <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">Type the moves that scrambled your cube. The page applies them to a solved cube, then calculates a solution for the resulting state.</p>
            <label htmlFor="rubiks-scramble" className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Scramble notation</label>
            <textarea id="rubiks-scramble" value={scrambleText} onChange={(event) => { setScrambleText(event.target.value); setError(""); }} rows={4} placeholder="R U R' U' F2 L D'" className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-3 font-mono text-sm text-slate-800 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-purple-700 dark:focus:ring-purple-950" />
            <div className="flex flex-col gap-2 sm:flex-row">
              <PrimaryButton onClick={applyScramble} className="min-h-11"><Shuffle className="h-4 w-4" aria-hidden="true" /> Apply scramble</PrimaryButton>
              <button type="button" onClick={() => setScrambleText(randomScramble(20).map((move) => move.token).join(" "))} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200"><FlaskConical className="h-4 w-4" aria-hidden="true" /> Generate example scramble</button>
            </div>
            <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">Supported moves: U, R, F, D, L and B, with 2 for a half turn or a prime mark (′) for an anticlockwise turn.</p>
          </div>}

          {mode === "camera" && <CameraCapture stream={cameraStream} face={cameraFace} setFace={setCameraFace} onStart={startCamera} onStop={stopCamera} onCapture={captureFace} message={cameraMessage} videoRef={videoRef} busy={busy} />}
          <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

          <div className="mt-5 rounded-2xl border border-slate-200 p-3 dark:border-slate-700 sm:p-4">
            <div className="mb-2 flex items-center justify-between gap-3"><h3 className="text-sm font-bold text-slate-900 dark:text-white">Cube validation</h3><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${validation.valid ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200" : "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200"}`}>{validation.valid ? "Ready to solve" : `${54 - filled} stickers remaining`}</span></div>
            <div className="flex flex-wrap gap-1.5">
              {STARTER_PALETTE.map(([key, name, color]) => <span key={key} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-600 dark:bg-slate-950 dark:text-slate-300"><span className="h-2.5 w-2.5 rounded-full border border-black/10" style={{ backgroundColor: color }} />{name} {colorCounts[key]}/9</span>)}
            </div>
            {!validation.valid && filled > 6 && <ul className="mt-3 space-y-1 text-xs leading-5 text-rose-700 dark:text-rose-300">{validation.errors.slice(0, 3).map((message) => <li key={message}>• {message}</li>)}</ul>}
          </div>

          {error && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm leading-5 text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-200">{error}</p>}
          {notice && <p role="status" className="mt-4 rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm leading-5 text-sky-900 dark:border-sky-900/50 dark:bg-sky-950/30 dark:text-sky-200">{notice}</p>}

          <div className="mt-5 flex flex-col gap-2 border-t border-slate-100 pt-4 dark:border-slate-800 sm:flex-row sm:items-center">
            <button type="button" onClick={clearCube} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200"><RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset</button>
            <button type="button" onClick={handleSolve} disabled={!canSolve} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-purple-600 dark:hover:bg-purple-500">{busy ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" /> Solving cube…</> : <><Sparkles className="h-4 w-4" aria-hidden="true" /> Solve</>}</button>
          </div>
        </StudioCard>

        <div className="space-y-6">
          <StudioCard className="overflow-hidden p-3 sm:p-4">
            <div className="mb-3 flex items-start justify-between gap-3 px-1 pt-1"><div><h2 className="text-base font-bold text-slate-900 dark:text-white">Your cube in 3D</h2><p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">Drag to change the view. The highlighted face shows the side to turn next.</p></div><Cuboid className="h-5 w-5 shrink-0 text-purple-500" aria-hidden="true" /></div>
            <CubeView cube={displayCube} activeMove={currentMove} />
            <p className="mt-3 min-h-6 text-center text-sm font-semibold leading-6 text-slate-700 dark:text-slate-200">{currentMove ? `${currentMove.token} · ${currentInstruction}` : isAtSolution ? "Cube solved. Nice work!" : currentInstruction}</p>

            {moves.length > 0 && <>
              <div className="mt-4 grid grid-cols-4 gap-2">
                <button type="button" onClick={() => setStep(0)} disabled={step === 0} aria-label="Go to start" className="inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"><RotateCcw className="h-4 w-4" aria-hidden="true" /></button>
                <button type="button" onClick={() => setStep((current) => Math.max(0, current - 1))} disabled={step === 0} aria-label="Previous move" className="inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"><ChevronLeft className="h-4 w-4" aria-hidden="true" /></button>
                <button type="button" onClick={() => { if (step === moves.length) setStep(0); setPlaying((current) => !current); }} aria-label={playing ? "Pause solution" : "Play solution"} className="inline-flex min-h-10 items-center justify-center rounded-lg bg-purple-700 text-white dark:bg-purple-600">{playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}</button>
                <button type="button" onClick={() => setStep((current) => Math.min(moves.length, current + 1))} disabled={step === moves.length} aria-label="Next move" className="inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"><ChevronRight className="h-4 w-4" aria-hidden="true" /></button>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3"><label htmlFor="solution-speed" className="text-xs font-semibold text-slate-500 dark:text-slate-400">Playback speed</label><select id="solution-speed" value={playSpeed} onChange={(event) => setPlaySpeed(Number(event.target.value))} className="min-h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"><option value={1400}>Slow</option><option value={900}>Normal</option><option value={450}>Fast</option></select></div>
              <MoveNotation moves={moves} step={step} onSelect={(nextStep) => { setPlaying(false); setStep(nextStep); }} />
              <p className="mt-2 text-center text-[10px] text-slate-400">Keyboard: ← previous · → next · Space play/pause</p>
            </>}
          </StudioCard>

          <StudioCard className="p-5 sm:p-6">
            <div className="flex items-start gap-3"><span className="rounded-lg bg-amber-100 p-2 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"><CircleHelp className="h-4 w-4" aria-hidden="true" /></span><div><h2 className="text-base font-bold text-slate-900 dark:text-white">Read the moves</h2><p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">Each letter names the face to turn, viewed straight on. A prime means anticlockwise; 2 means a half turn.</p></div></div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
              {[["U", "Top"], ["R", "Right"], ["F", "Front"], ["D", "Bottom"], ["L", "Left"], ["B", "Back"]].map(([move, face]) => <div key={move} className="rounded-xl border border-slate-100 p-2 dark:border-slate-800"><span className="font-mono font-extrabold text-purple-700 dark:text-purple-300">{move}</span><span className="ml-2 text-slate-500 dark:text-slate-400">{face} face, clockwise</span></div>)}
            </div>
            <button type="button" aria-expanded={tutorialOpen} onClick={() => setTutorialOpen((open) => !open)} className="mt-4 inline-flex min-h-10 w-full items-center justify-between rounded-xl border border-slate-200 px-3 text-left text-sm font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200"><span className="inline-flex items-center gap-2"><Sparkles className="h-4 w-4 text-purple-500" aria-hidden="true" /> Beginner method · 7 stages</span><span className="text-xs text-purple-700 dark:text-purple-300">{tutorialOpen ? "Hide" : "Learn"}</span></button>
            {tutorialOpen && <div className="mt-3 space-y-2">{TUTORIAL_STEPS.map((item, index) => <button type="button" key={item.title} onClick={() => setTutorialStep(index)} className={`w-full rounded-xl border p-3 text-left ${tutorialStep === index ? "border-purple-300 bg-purple-50 dark:border-purple-900 dark:bg-purple-950/30" : "border-slate-100 dark:border-slate-800"}`}><span className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[10px] dark:bg-slate-800">{index + 1}</span>{item.title}</span>{tutorialStep === index && <span className="mt-2 block text-xs leading-5 text-slate-600 dark:text-slate-300">{item.text}</span>}</button>)}</div>}
            <p className="mt-4 rounded-xl bg-slate-50 p-3 text-[11px] leading-5 text-slate-500 dark:bg-slate-950 dark:text-slate-400">The first solve loads an open-source solver script from jsDelivr and builds its search tables in a web worker. Your entered colors stay in this browser and are not sent with that request.</p>
          </StudioCard>
        </div>
      </div>
    </StudioPage>
  );
}
