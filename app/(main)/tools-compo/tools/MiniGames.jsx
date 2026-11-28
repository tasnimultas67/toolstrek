"use client";

import { useEffect, useRef, useState } from "react";
import {
  Brain,
  Bot,
  Check,
  Clock,
  Gamepad2,
  Grid,
  Hand,
  Lightbulb,
  RotateCcw,
  Shuffle,
  Target,
  Trophy,
  Users,
  X,
} from "lucide-react";
import StudioPage from "./StudioPage";
import { NumberField, PrimaryButton, SelectField, StudioCard, StudioStat, STUDIO_FIELD } from "./StudioUI";

const GAME_META = {
  "tic-tac-toe": {
    title: "Tic Tac Toe",
    href: "/tools/tic-tac-toe",
    description: "Play quick head-to-head rounds or challenge an adjustable computer opponent with a perfect hard mode, score tracking, and undo.",
    icon: Grid,
  },
  "rock-paper-scissors": {
    title: "Rock Paper Scissors",
    href: "/tools/rock-paper-scissors",
    description: "Play classic Rock Paper Scissors or expand the rules with Lizard and Spock. Set a best-of match and keep a local round history.",
    icon: Hand,
  },
  "number-guessing": {
    title: "Number Guessing Game",
    href: "/tools/number-guessing-game",
    description: "Pick a range and attempt limit, then use higher/lower clues to find the secret number. Track wins, streaks, and guesses.",
    icon: Target,
  },
  "memory-match": {
    title: "Memory Match Game",
    href: "/tools/memory-match-game",
    description: "Flip cards to find matching pairs. Choose the board size and symbol theme, and try to finish with fewer moves and less time.",
    icon: Brain,
  },
};

const WIN_LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const getWinningLine = (board) => WIN_LINES.find(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c]) || null;
const randomChoice = (items) => items[Math.floor(Math.random() * items.length)];

function minimax(board, isMaximizing, depth = 0) {
  const line = getWinningLine(board);
  if (line) return board[line[0]] === "O" ? 10 - depth : depth - 10;
  if (board.every(Boolean)) return 0;
  const scores = [];
  for (let index = 0; index < board.length; index += 1) {
    if (board[index]) continue;
    const next = [...board];
    next[index] = isMaximizing ? "O" : "X";
    scores.push(minimax(next, !isMaximizing, depth + 1));
  }
  return isMaximizing ? Math.max(...scores) : Math.min(...scores);
}

function chooseComputerMove(board, difficulty) {
  const open = board.map((value, index) => value ? -1 : index).filter((index) => index >= 0);
  if (!open.length) return -1;
  if (difficulty === "easy") return randomChoice(open);
  if (difficulty === "medium") {
    for (const mark of ["O", "X"]) {
      const winningMove = open.find((index) => {
        const next = [...board]; next[index] = mark;
        return Boolean(getWinningLine(next));
      });
      if (winningMove !== undefined) return winningMove;
    }
    return randomChoice(open);
  }
  const scored = open.map((index) => {
    const next = [...board]; next[index] = "O";
    return { index, score: minimax(next, false) };
  });
  const best = Math.max(...scored.map((item) => item.score));
  return randomChoice(scored.filter((item) => item.score === best).map((item) => item.index));
}

function TicTacToeGame() {
  const [mode, setMode] = useState("computer");
  const [difficulty, setDifficulty] = useState("hard");
  const [board, setBoard] = useState(Array(9).fill(null));
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMark, setCurrentMark] = useState("X");
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });
  const [winnerLine, setWinnerLine] = useState(null);
  const [finished, setFinished] = useState(false);
  const [playerX, setPlayerX] = useState("Player X");
  const [playerO, setPlayerO] = useState("Player O");
  const [showScores, setShowScores] = useState(true);

  const resetRound = () => {
    const empty = Array(9).fill(null);
    setBoard(empty);
    setHistory([empty]);
    setWinnerLine(null);
    setFinished(false);
    setCurrentMark("X");
  };
  const resetScores = () => { setScores({ X: 0, O: 0, draws: 0 }); resetRound(); };

  const play = (index) => {
    if (finished || board[index]) return;
    const afterHuman = [...board];
    const playerMark = mode === "computer" ? "X" : currentMark;
    afterHuman[index] = playerMark;
    let finalBoard = afterHuman;
    let line = getWinningLine(afterHuman);
    let ended = Boolean(line) || afterHuman.every(Boolean);
    if (!ended && mode === "computer") {
      const computerIndex = chooseComputerMove(afterHuman, difficulty);
      if (computerIndex >= 0) {
        finalBoard = [...afterHuman];
        finalBoard[computerIndex] = "O";
        line = getWinningLine(finalBoard);
        ended = Boolean(line) || finalBoard.every(Boolean);
      }
    } else if (!ended) {
      setCurrentMark(playerMark === "X" ? "O" : "X");
    }
    if (mode === "computer") setCurrentMark("X");
    setBoard(finalBoard);
    setHistory((current) => [...current, finalBoard]);
    setWinnerLine(line);
    setFinished(ended);
    if (ended) {
      if (line) setScores((current) => ({ ...current, [finalBoard[line[0]]]: current[finalBoard[line[0]]] + 1 }));
      else setScores((current) => ({ ...current, draws: current.draws + 1 }));
    }
  };

  const undo = () => {
    if (history.length <= 1 || finished) return;
    const previous = history.slice(0, -1);
    setHistory(previous);
    setBoard(previous[previous.length - 1]);
    if (mode === "local") {
      const marks = previous[previous.length - 1].filter(Boolean).length;
      setCurrentMark(marks % 2 === 0 ? "X" : "O");
    }
  };

  const resultLine = winnerLine ? board[winnerLine[0]] : null;
  const status = finished
    ? resultLine ? `${resultLine === "X" ? playerX || "Player X" : mode === "computer" ? "Computer" : playerO || "Player O"} wins!` : "It’s a draw."
    : mode === "computer" ? "Your turn · place X" : `${currentMark === "X" ? playerX || "Player X" : playerO || "Player O"} · place ${currentMark}`;

  return (
    <StudioPage title={GAME_META["tic-tac-toe"].title} description={GAME_META["tic-tac-toe"].description} category="Fun" href={GAME_META["tic-tac-toe"].href} icon={Grid} badge="Two-Player Game Studio">
      {showScores && <div className="grid grid-cols-3 gap-3 sm:max-w-2xl">
        <StudioStat label="X wins" value={scores.X} icon={Trophy} />
        <StudioStat label="Draws" value={scores.draws} icon={Gamepad2} />
        <StudioStat label="O wins" value={scores.O} icon={Trophy} />
      </div>}
      <div className="grid items-start gap-6 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-5">
          <StudioCard className="p-5 sm:p-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Game setup</h2>
            <div className="mt-4 space-y-4">
              <SelectField id="ttt-mode" label="Play mode" value={mode} onChange={(value) => { setMode(value); resetRound(); }} options={[{ value: "computer", label: "Vs computer" }, { value: "local", label: "Two players · same device" }]} />
              {mode === "computer" ? <SelectField id="ttt-difficulty" label="Computer difficulty" value={difficulty} onChange={setDifficulty} options={[{ value: "easy", label: "Easy · random" }, { value: "medium", label: "Medium · tactical" }, { value: "hard", label: "Hard · unbeatable" }]} /> : <div className="grid gap-3 sm:grid-cols-2"><input className={STUDIO_FIELD} value={playerX} onChange={(event) => setPlayerX(event.target.value)} aria-label="Player X name" maxLength={24} placeholder="Player X" /><input className={STUDIO_FIELD} value={playerO} onChange={(event) => setPlayerO(event.target.value)} aria-label="Player O name" maxLength={24} placeholder="Player O" /></div>}
              <div className="flex flex-wrap gap-2"><button type="button" onClick={resetRound} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold text-slate-700 hover:border-purple-300 dark:border-slate-700 dark:text-slate-200"><RotateCcw className="h-4 w-4" /> New round</button><button type="button" onClick={undo} disabled={history.length <= 1 || finished} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold text-slate-700 hover:border-purple-300 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-200">Undo move</button><button type="button" onClick={resetScores} className="rounded-xl px-3 py-2.5 text-xs font-bold text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800">Reset scores</button></div>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300"><input type="checkbox" checked={showScores} onChange={(event) => setShowScores(event.target.checked)} className="h-4 w-4 accent-purple-600" /> Show score cards</label>
            </div>
          </StudioCard>
          <StudioCard className="p-5 sm:p-6"><div className="flex items-start gap-3"><Bot className="mt-0.5 h-5 w-5 shrink-0 text-purple-600 dark:text-purple-300" /><div><h2 className="font-bold text-slate-900 dark:text-white">Hard mode strategy</h2><p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">The computer searches all remaining board states with minimax, so it will not lose in hard mode.</p></div></div></StudioCard>
        </div>
        <div className="xl:col-span-7">
          <StudioCard className="p-5 sm:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><div className="text-xs font-bold uppercase tracking-wide text-purple-700 dark:text-purple-300">Classic 3 × 3 board</div><div className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">{status}</div></div><Users className="h-6 w-6 text-slate-300" /></div>
            <div className="mx-auto grid aspect-square w-full max-w-[440px] grid-cols-3 gap-2.5 sm:gap-3">
              {board.map((mark, index) => <button key={index} type="button" onClick={() => play(index)} disabled={finished || Boolean(mark)} aria-label={`Cell ${index + 1}${mark ? `, ${mark}` : ", empty"}`} className={`flex items-center justify-center rounded-2xl border-2 text-5xl font-extrabold transition sm:text-6xl ${winnerLine?.includes(index) ? "border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30" : "border-slate-200 bg-slate-50 hover:border-purple-300 hover:bg-purple-50/70 dark:border-slate-700 dark:bg-slate-950 dark:hover:bg-purple-950/30"} ${mark === "X" ? "text-purple-700 dark:text-purple-300" : "text-indigo-500"} disabled:cursor-default`}>
                {mark === "X" ? <X className="h-14 w-14 sm:h-16 sm:w-16" /> : mark === "O" ? <span aria-hidden="true">○</span> : <span className="text-transparent">·</span>}
              </button>)}
            </div>
            {showScores && <div className="mx-auto mt-5 grid max-w-[440px] grid-cols-3 gap-2 text-center text-xs"><div className="rounded-xl bg-purple-50 p-3 font-semibold text-purple-800 dark:bg-purple-950/30 dark:text-purple-200">{mode === "computer" ? playerX || "Player X" : playerX || "Player X"}</div><div className="rounded-xl bg-slate-100 p-3 font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">Draws</div><div className="rounded-xl bg-indigo-50 p-3 font-semibold text-indigo-800 dark:bg-indigo-950/30 dark:text-indigo-200">{mode === "computer" ? "Computer" : playerO || "Player O"}</div></div>}
            <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">Choose any empty square to make your move.</p>
          </StudioCard>
        </div>
      </div>
    </StudioPage>
  );
}

const CHOICES = [
  { id: "rock", label: "Rock", emoji: "✊" },
  { id: "paper", label: "Paper", emoji: "✋" },
  { id: "scissors", label: "Scissors", emoji: "✌️" },
  { id: "lizard", label: "Lizard", emoji: "🦎" },
  { id: "spock", label: "Spock", emoji: "🖖" },
];
const BEATS = { rock: ["scissors", "lizard"], paper: ["rock", "spock"], scissors: ["paper", "lizard"], lizard: ["paper", "spock"], spock: ["rock", "scissors"] };

function RockPaperScissorsGame() {
  const [ruleset, setRuleset] = useState("classic");
  const [bestOf, setBestOf] = useState("3");
  const [score, setScore] = useState({ you: 0, computer: 0, ties: 0 });
  const [matchScore, setMatchScore] = useState({ you: 0, computer: 0 });
  const [lastRound, setLastRound] = useState(null);
  const [history, setHistory] = useState([]);
  const [matchWinner, setMatchWinner] = useState("");
  const choices = ruleset === "classic" ? CHOICES.slice(0, 3) : CHOICES;
  const roundsToWin = Math.floor(Number(bestOf) / 2) + 1;

  const resetMatch = () => { setScore({ you: 0, computer: 0, ties: 0 }); setMatchScore({ you: 0, computer: 0 }); setLastRound(null); setHistory([]); setMatchWinner(""); };
  const playRound = (you) => {
    if (matchWinner) return;
    const computer = randomChoice(choices.map((item) => item.id));
    const outcome = you === computer ? "tie" : BEATS[you].includes(computer) ? "win" : "loss";
    const round = { you, computer, outcome, id: score.you + score.computer + score.ties + 1 };
    setLastRound(round);
    setHistory((current) => [round, ...current].slice(0, 8));
    setScore((current) => ({ ...current, [outcome === "win" ? "you" : outcome === "loss" ? "computer" : "ties"]: current[outcome === "win" ? "you" : outcome === "loss" ? "computer" : "ties"] + 1 }));
    if (outcome !== "tie") {
      const next = { ...matchScore, [outcome === "win" ? "you" : "computer"]: matchScore[outcome === "win" ? "you" : "computer"] + 1 };
      setMatchScore(next);
      if (next.you >= roundsToWin) setMatchWinner("You won the match!");
      else if (next.computer >= roundsToWin) setMatchWinner("Computer won the match.");
    }
  };

  return (
    <StudioPage title={GAME_META["rock-paper-scissors"].title} description={GAME_META["rock-paper-scissors"].description} category="Fun" href={GAME_META["rock-paper-scissors"].href} icon={Hand} badge="Quick Match Game">
      <div className="grid grid-cols-3 gap-3 sm:max-w-2xl"><StudioStat label="You · rounds" value={score.you} icon={Trophy} /><StudioStat label="Ties" value={score.ties} icon={Gamepad2} /><StudioStat label="Computer · rounds" value={score.computer} icon={Bot} /></div>
      <div className="grid items-start gap-6 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-5"><StudioCard className="space-y-4 p-5 sm:p-6"><h2 className="text-lg font-bold text-slate-900 dark:text-white">Match settings</h2><SelectField id="rps-rules" label="Rules" value={ruleset} onChange={(value) => { setRuleset(value); resetMatch(); }} options={[{ value: "classic", label: "Classic · 3 choices" }, { value: "extended", label: "Extended · Lizard–Spock" }]} /><SelectField id="rps-best-of" label="Match length" value={bestOf} onChange={(value) => { setBestOf(value); resetMatch(); }} options={[1, 3, 5, 7].map((value) => ({ value: String(value), label: `Best of ${value}` }))} /><div className="rounded-xl bg-purple-50 p-4 text-sm font-bold text-purple-800 dark:bg-purple-950/30 dark:text-purple-200">Match score · You {matchScore.you} — {matchScore.computer} Computer</div>{matchWinner && <div role="status" className="rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300">{matchWinner}</div>}<button type="button" onClick={resetMatch} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:border-purple-300 dark:border-slate-700 dark:text-slate-300"><RotateCcw className="h-4 w-4" /> Reset match</button></StudioCard>
          {ruleset === "extended" && <StudioCard className="p-5 sm:p-6"><div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white"><Lightbulb className="h-4 w-4 text-amber-500" /> Extended rule guide</div><p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">Rock crushes scissors and lizard. Paper covers rock and disproves Spock. Scissors cut paper and decapitate lizard. Lizard poisons Spock and eats paper. Spock smashes scissors and vaporizes rock.</p></StudioCard>}
        </div>
        <div className="space-y-5 xl:col-span-7"><StudioCard className="p-5 sm:p-7"><div className="mb-5 text-center"><div className="text-xs font-bold uppercase tracking-wide text-purple-700 dark:text-purple-300">Choose your move</div><h2 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">{matchWinner || "Ready when you are"}</h2></div><div className="grid grid-cols-3 gap-3 sm:grid-cols-5">{choices.map((choice) => <button key={choice.id} type="button" onClick={() => playRound(choice.id)} disabled={Boolean(matchWinner)} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center transition hover:-translate-y-1 hover:border-purple-300 hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:hover:bg-purple-950/30"><div className="text-4xl">{choice.emoji}</div><div className="mt-2 text-xs font-bold text-slate-700 dark:text-slate-200">{choice.label}</div></button>)}</div>{lastRound && <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-center dark:bg-slate-950"><div className="text-sm font-bold text-slate-900 dark:text-white">You {CHOICES.find((item) => item.id === lastRound.you)?.emoji} · Computer {CHOICES.find((item) => item.id === lastRound.computer)?.emoji}</div><div className={`mt-1 text-sm font-extrabold ${lastRound.outcome === "win" ? "text-emerald-600" : lastRound.outcome === "loss" ? "text-rose-600" : "text-slate-500"}`}>{lastRound.outcome === "win" ? "Round won" : lastRound.outcome === "loss" ? "Round lost" : "It’s a tie"}</div></div>}</StudioCard>
          <StudioCard className="p-5 sm:p-6"><h2 className="font-bold text-slate-900 dark:text-white">Recent rounds</h2><div className="mt-3 space-y-2">{history.length ? history.map((round, index) => <div key={round.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-950"><span className="text-slate-500">Round {history.length - index}</span><span className="font-semibold text-slate-700 dark:text-slate-200">{CHOICES.find((item) => item.id === round.you)?.label} vs {CHOICES.find((item) => item.id === round.computer)?.label}</span><span className="font-bold text-purple-700 dark:text-purple-300">{round.outcome}</span></div>) : <p className="text-sm text-slate-500">Your recent rounds will appear here.</p>}</div></StudioCard></div>
      </div>
    </StudioPage>
  );
}

function randomInteger(min, max) {
  const range = max - min + 1;
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    const buffer = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / range) * range;
    do { window.crypto.getRandomValues(buffer); } while (buffer[0] >= limit);
    return min + (buffer[0] % range);
  }
  return Math.floor(Math.random() * range) + min;
}

function NumberGuessingGame() {
  const [rangePreset, setRangePreset] = useState("1-100");
  const [customMin, setCustomMin] = useState("1");
  const [customMax, setCustomMax] = useState("100");
  const [maxAttempts, setMaxAttempts] = useState("10");
  const [hintStyle, setHintStyle] = useState("direction");
  const [secret, setSecret] = useState(null);
  const [guess, setGuess] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [lastGuess, setLastGuess] = useState(null);
  const [hint, setHint] = useState("Choose a range, then start a round.");
  const [history, setHistory] = useState([]);
  const [wins, setWins] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestAttempts, setBestAttempts] = useState(null);
  const [roundEnded, setRoundEnded] = useState(false);

  const [minValue, maxValue] = rangePreset === "custom" ? [Math.ceil(Number(customMin)), Math.floor(Number(customMax))] : rangePreset.split("-").map(Number);
  const rangeValid = Number.isSafeInteger(minValue) && Number.isSafeInteger(maxValue) && maxValue > minValue && maxValue - minValue < 1000000;
  const remaining = Math.max(0, Number(maxAttempts) - attempts);
  const resetRound = () => {
    setSecret(null); setGuess(""); setAttempts(0); setLastGuess(null); setHistory([]); setRoundEnded(false);
    setHint("Start a new round with your chosen settings.");
  };
  const startGame = () => {
    if (!rangeValid) return;
    setSecret(randomInteger(minValue, maxValue));
    setGuess(""); setAttempts(0); setLastGuess(null); setHistory([]); setRoundEnded(false);
    setHint(`I picked a number from ${minValue} to ${maxValue}.`);
  };
  const submitGuess = (event) => {
    event.preventDefault();
    if (secret === null || roundEnded) return;
    const value = Number(guess);
    if (!Number.isInteger(value) || value < minValue || value > maxValue) return;
    const nextAttempts = attempts + 1;
    const outcome = value === secret ? "correct" : value < secret ? "higher" : "lower";
    const distance = Math.abs(secret - value);
    const warm = hintStyle !== "warmth" || lastGuess === null ? "" : distance < Math.abs(secret - lastGuess) ? "warmer · " : distance > Math.abs(secret - lastGuess) ? "colder · " : "same distance · ";
    const text = outcome === "correct" ? `Correct — ${value} was the number!` : `${warm}${outcome === "higher" ? "Go higher." : "Go lower."}`;
    setAttempts(nextAttempts); setLastGuess(value); setHistory((current) => [{ value, text, id: nextAttempts }, ...current].slice(0, 12)); setHint(text);
    if (outcome === "correct") { setWins((current) => current + 1); setStreak((current) => current + 1); setBestAttempts((current) => current === null ? nextAttempts : Math.min(current, nextAttempts)); setRoundEnded(true); }
    else if (nextAttempts >= Number(maxAttempts)) { setHint(`No attempts left. The number was ${secret}.`); setStreak(0); setRoundEnded(true); }
    setGuess("");
  };

  return (
    <StudioPage title={GAME_META["number-guessing"].title} description={GAME_META["number-guessing"].description} category="Fun" href={GAME_META["number-guessing"].href} icon={Target} badge="Logic Mini Game">
      <div className="grid grid-cols-3 gap-3 sm:max-w-2xl"><StudioStat label="Rounds won" value={wins} icon={Trophy} /><StudioStat label="Current streak" value={streak} icon={Target} /><StudioStat label="Best guesses" value={bestAttempts ?? "—"} icon={Lightbulb} /></div>
      <div className="grid items-start gap-6 xl:grid-cols-12">
        <StudioCard className="space-y-4 p-5 sm:p-6 xl:col-span-5"><h2 className="text-lg font-bold text-slate-900 dark:text-white">Round settings</h2><SelectField id="guess-range" label="Number range" value={rangePreset} onChange={(value) => { setRangePreset(value); resetRound(); }} options={[{ value: "1-20", label: "Easy · 1 to 20" }, { value: "1-50", label: "Medium · 1 to 50" }, { value: "1-100", label: "Challenge · 1 to 100" }, { value: "custom", label: "Custom range" }]} />{rangePreset === "custom" && <div className="grid grid-cols-2 gap-3"><NumberField id="guess-min" label="Minimum" value={customMin} step="1" onChange={(value) => { setCustomMin(value); resetRound(); }} /><NumberField id="guess-max" label="Maximum" value={customMax} step="1" onChange={(value) => { setCustomMax(value); resetRound(); }} /></div>}<SelectField id="guess-attempts" label="Attempts per round" value={maxAttempts} onChange={(value) => { setMaxAttempts(value); resetRound(); }} options={[5, 7, 10, 12, 15, 20].map((value) => ({ value: String(value), label: `${value} attempts` }))} /><SelectField id="guess-hints" label="Hint style" value={hintStyle} onChange={setHintStyle} options={[{ value: "direction", label: "Higher / lower" }, { value: "warmth", label: "Higher / lower + warmer / colder" }]} /><PrimaryButton onClick={startGame} className="w-full"><Shuffle className="h-4 w-4" />{secret === null ? "Start a round" : "New number"}</PrimaryButton>{!rangeValid && <p role="alert" className="text-xs font-semibold text-rose-600">Enter safe whole-number bounds with a range smaller than one million.</p>}<div className="rounded-xl bg-slate-50 p-3 text-xs font-semibold text-slate-600 dark:bg-slate-950 dark:text-slate-300">{secret === null ? "Ready to play" : `${remaining} guesses remaining`}</div></StudioCard>
        <div className="space-y-5 xl:col-span-7"><StudioCard className="p-5 sm:p-7"><div className="text-center"><div className="text-xs font-bold uppercase tracking-wide text-purple-700 dark:text-purple-300">Find the secret number</div><h2 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">{secret === null ? "Ready?" : roundEnded ? (hint.startsWith("Correct") ? "You got it!" : "Round over") : "Make a guess"}</h2><p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{hint}</p></div><form onSubmit={submitGuess} className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row"><input className={`${STUDIO_FIELD} text-center text-lg font-bold tabular-nums`} type="number" step="1" value={guess} min={minValue} max={maxValue} onChange={(event) => setGuess(event.target.value)} disabled={secret === null || roundEnded || !rangeValid} placeholder={`${minValue}–${maxValue}`} aria-label="Your guess" /><PrimaryButton type="submit" className="shrink-0">Submit guess</PrimaryButton></form><p className="mt-3 text-center text-xs text-slate-400">{attempts} / {maxAttempts} guesses used</p></StudioCard>
          <StudioCard className="p-5 sm:p-6"><div className="flex items-center justify-between"><h2 className="font-bold text-slate-900 dark:text-white">Guess history</h2><span className="text-xs text-slate-400">Latest first</span></div><div className="mt-3 space-y-2">{history.length ? history.map((item, index) => <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2.5 text-sm dark:bg-slate-950"><span className="font-bold tabular-nums text-slate-800 dark:text-slate-100">{item.value}</span><span className="text-right text-xs text-slate-500 dark:text-slate-400">{hintStyle === "direction" ? item.text.replace(/^(warmer|colder|same distance) · /, "") : item.text}</span><span className="text-xs text-slate-400">#{history.length - index}</span></div>) : <p className="py-3 text-sm text-slate-500">Your guesses will appear here.</p>}</div></StudioCard></div>
      </div>
    </StudioPage>
  );
}

const MEMORY_THEMES = {
  animals: ["🐼", "🦊", "🐸", "🐵", "🐙", "🦋", "🐧", "🦁", "🐳", "🦄", "🐢", "🐝", "🦉", "🐬", "🦖", "🐰"],
  food: ["🍓", "🍋", "🍉", "🍇", "🥑", "🍕", "🍩", "🍪", "🍣", "🥨", "🧁", "🍍", "🥝", "🍒", "🧀", "🥐"],
  symbols: ["⭐", "🌙", "☀️", "⚡", "💎", "🔥", "🌈", "❄️", "🎈", "🎯", "🎵", "🍀", "🌻", "🪐", "🎨", "🧩"],
};
const shuffle = (items) => {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
};

function MemoryMatchGame() {
  const [pairCount, setPairCount] = useState("6");
  const [theme, setTheme] = useState("animals");
  const [deck, setDeck] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [locked, setLocked] = useState(false);
  const timeoutRef = useRef(null);
  const complete = deck.length > 0 && matched.length === deck.length / 2;
  const activePairs = deck.length ? deck.length / 2 : Number(pairCount);

  useEffect(() => {
    if (!deck.length || complete) return undefined;
    const timer = window.setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [deck.length, complete]);
  useEffect(() => () => { if (timeoutRef.current) window.clearTimeout(timeoutRef.current); }, []);

  const startGame = () => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    const pairs = Number(pairCount);
    const selected = shuffle(MEMORY_THEMES[theme].slice(0, pairs));
    setDeck(shuffle(selected.flatMap((symbol, index) => [{ id: `${symbol}-${index}-a`, symbol }, { id: `${symbol}-${index}-b`, symbol }])));
    setFlipped([]); setMatched([]); setMoves(0); setElapsed(0); setLocked(false);
  };
  const flipCard = (index) => {
    if (locked || !deck.length || complete || matched.includes(index) || flipped.includes(index)) return;
    const nextFlipped = [...flipped, index];
    setFlipped(nextFlipped);
    if (nextFlipped.length === 2) {
      setMoves((value) => value + 1);
      setLocked(true);
      const [first, second] = nextFlipped;
      if (deck[first].symbol === deck[second].symbol) {
        timeoutRef.current = window.setTimeout(() => {
          setMatched((current) => [...current, first, second]);
          setFlipped([]); setLocked(false);
        }, 450);
      } else {
        timeoutRef.current = window.setTimeout(() => { setFlipped([]); setLocked(false); }, 800);
      }
    }
  };
  const timeText = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, "0")}`;
  return (
    <StudioPage title={GAME_META["memory-match"].title} description={GAME_META["memory-match"].description} category="Fun" href={GAME_META["memory-match"].href} icon={Brain} badge="Focus & Memory Game">
      <div className="grid grid-cols-3 gap-3 sm:max-w-2xl"><StudioStat label="Moves" value={moves} icon={Gamepad2} /><StudioStat label="Time" value={timeText} icon={Clock} /><StudioStat label="Pairs found" value={`${matched.length / 2} / ${activePairs}`} icon={Check} /></div>
      <div className="grid items-start gap-6 xl:grid-cols-12">
        <StudioCard className="space-y-4 p-5 sm:p-6 xl:col-span-4"><h2 className="text-lg font-bold text-slate-900 dark:text-white">Board settings</h2><SelectField id="memory-pairs" label="Board difficulty" value={pairCount} onChange={setPairCount} options={[4, 6, 8, 10].map((value) => ({ value: String(value), label: `${value} pairs · ${value * 2} cards` }))} /><SelectField id="memory-theme" label="Symbol theme" value={theme} onChange={setTheme} options={[{ value: "animals", label: "Animals" }, { value: "food", label: "Food" }, { value: "symbols", label: "Symbols" }]} /><PrimaryButton onClick={startGame} className="w-full"><Shuffle className="h-4 w-4" />{deck.length ? "Shuffle & restart" : "Start game"}</PrimaryButton><div className="rounded-xl bg-purple-50 p-3 text-xs leading-5 text-purple-800 dark:bg-purple-950/30 dark:text-purple-200">Flip two cards per move. Matched pairs stay face up. Finish in as few moves as you can.</div>{complete && <div role="status" className="rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300">All pairs matched in {moves} moves and {timeText}!</div>}</StudioCard>
        <StudioCard className="p-5 sm:p-6 xl:col-span-8"><div className="mb-4 flex items-center justify-between gap-3"><div><h2 className="font-bold text-slate-900 dark:text-white">Memory board</h2><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{deck.length ? "Find every matching pair." : "Choose your settings and start when ready."}</p></div><Brain className="h-5 w-5 text-purple-500" /></div><div className={`grid grid-cols-4 gap-2 sm:gap-3 ${activePairs >= 10 ? "lg:grid-cols-5" : ""}`}>
          {deck.length ? deck.map((card, index) => { const faceUp = flipped.includes(index) || matched.includes(index); return <button key={card.id} type="button" onClick={() => flipCard(index)} disabled={locked || complete || matched.includes(index)} aria-label={faceUp ? `Card ${index + 1}: ${card.symbol}` : `Reveal card ${index + 1}`} className={`flex aspect-square items-center justify-center rounded-xl border-2 text-2xl transition sm:rounded-2xl sm:text-4xl ${faceUp ? "border-purple-300 bg-purple-50 dark:border-purple-800 dark:bg-purple-950/40" : "border-slate-200 bg-slate-100 text-purple-500 hover:border-purple-300 hover:bg-purple-50 dark:border-slate-700 dark:bg-slate-950 dark:hover:bg-purple-950/30"}`}>{faceUp ? card.symbol : "?"}</button>; }) : Array.from({ length: Number(pairCount) * 2 }, (_, index) => <div key={index} className="flex aspect-square items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 text-xl text-slate-300 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-700">?</div>)}
        </div></StudioCard>
      </div>
    </StudioPage>
  );
}

export default function MiniGames({ gameId }) {
  if (gameId === "tic-tac-toe") return <TicTacToeGame />;
  if (gameId === "rock-paper-scissors") return <RockPaperScissorsGame />;
  if (gameId === "number-guessing") return <NumberGuessingGame />;
  if (gameId === "memory-match") return <MemoryMatchGame />;
  return null;
}
