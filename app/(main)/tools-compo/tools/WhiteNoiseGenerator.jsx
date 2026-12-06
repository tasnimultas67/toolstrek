"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AudioLines,
  Headphones,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Volume2,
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

const COLORS = [
  { id: "white", name: "White", slope: 0, description: "Bright, even hiss" },
  {
    id: "pink",
    name: "Pink",
    slope: -3,
    description: "Balanced, softer noise",
  },
  { id: "brown", name: "Brown", slope: -6, description: "Deep, gentle rumble" },
  {
    id: "blue",
    name: "Blue",
    slope: 3,
    description: "Airy, higher frequencies",
  },
  {
    id: "violet",
    name: "Violet",
    slope: 6,
    description: "Crisp, bright texture",
  },
];

const PRESETS = {
  Sleep: { color: "brown", volume: 40, tone: 800, minutes: 60, fade: 30 },
  Focus: { color: "pink", volume: 35, tone: 4000, minutes: 0, fade: 30 },
  "Baby nap": { color: "pink", volume: 25, tone: 1600, minutes: 45, fade: 30 },
  "Mask chatter": {
    color: "brown",
    volume: 30,
    tone: 1200,
    minutes: 30,
    fade: 30,
  },
};

function clockNow() {
  return Date.now();
}

function createNoiseBuffer(context, colorId) {
  const sampleRate = context.sampleRate;
  const length = sampleRate * 9;
  const buffer = context.createBuffer(2, length, sampleRate);
  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;
    let brown = 0,
      previousWhite = 0,
      previousPink = 0;
    let squareSum = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      b6 = white * 0.115926;
      brown = (brown + white * 0.035) * 0.9998;
      let sample = white;
      if (colorId === "pink") sample = pink;
      if (colorId === "brown") sample = brown;
      if (colorId === "blue") sample = pink - previousPink;
      if (colorId === "violet") sample = white - previousWhite;
      previousPink = pink;
      previousWhite = white;
      data[i] = sample;
      squareSum += sample * sample;
    }
    const rms = Math.sqrt(squareSum / length) || 1;
    const normalize = 0.22 / rms;
    for (let i = 0; i < length; i += 1) data[i] *= normalize;
  }
  return buffer;
}

function formatRemaining(seconds) {
  const safe = Math.max(0, Math.ceil(seconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const secondsPart = safe % 60;
  return [hours, minutes, secondsPart]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

function spectrum(color, cutoff) {
  const centers = [31.5, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
  const slope = COLORS.find((item) => item.id === color)?.slope ?? 0;
  return centers.map((frequency) => {
    const noise = slope * Math.log2(frequency / 1000);
    const filtered =
      cutoff >= 18000 ? 0 : Math.max(0, Math.log2(frequency / cutoff)) * 12;
    return Math.max(-48, Math.min(24, noise - filtered));
  });
}

export default function WhiteNoiseGenerator() {
  const [color, setColor] = useState("brown");
  const [volume, setVolume] = useState(40);
  const [tone, setTone] = useState(800);
  const [timerMinutes, setTimerMinutes] = useState(60);
  const [customMinutes, setCustomMinutes] = useState(75);
  const [fadeSeconds, setFadeSeconds] = useState(30);
  const [remaining, setRemaining] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [audioReady, setAudioReady] = useState(false);
  const [audioError, setAudioError] = useState("");
  const audioRef = useRef(null);
  const timerRef = useRef(null);
  const endTimeRef = useRef(0);
  const remainingRef = useRef(0);
  const playingRef = useRef(false);
  const colorRef = useRef(color);
  const volumeRef = useRef(volume);
  const fadeRef = useRef(fadeSeconds);
  const toneRef = useRef(tone);

  const updateRemaining = (seconds) => {
    remainingRef.current = seconds;
    setRemaining(seconds);
  };
  const clearSleepClock = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
  };
  const baseGain = () => 0.8 * (Number(volumeRef.current) / 100) ** 2;
  const setGain = (gain, ramp = 0.08) => {
    const node = audioRef.current?.master;
    if (!node) return;
    const now = audioRef.current.context.currentTime;
    node.gain.cancelScheduledValues(now);
    node.gain.setTargetAtTime(Math.max(0, gain), now, ramp);
  };
  const applyVolume = () => {
    const left = remainingRef.current;
    const fade = Math.max(1, Number(fadeRef.current));
    const factor = timerRef.current && left < fade ? left / fade : 1;
    setGain(baseGain() * factor);
  };

  const stopAudio = async (close = true) => {
    clearSleepClock();
    const audio = audioRef.current;
    audioRef.current = null;
    playingRef.current = false;
    setPlaying(false);
    if (close && audio) {
      try {
        audio.source.stop();
      } catch {}
      try {
        await audio.context.close();
      } catch {}
      setAudioReady(false);
    }
  };

  const startSleepClock = (seconds) => {
    clearSleepClock();
    if (!seconds || seconds <= 0) return;
    updateRemaining(seconds);
    endTimeRef.current = clockNow() + seconds * 1000;
    timerRef.current = window.setInterval(() => {
      const left = Math.max(0, (endTimeRef.current - clockNow()) / 1000);
      updateRemaining(left);
      if (left <= 0) {
        clearSleepClock();
        setGain(0, 0.04);
        window.setTimeout(() => {
          void stopAudio(true);
          updateRemaining(0);
        }, 180);
      } else applyVolume();
    }, 1000);
    applyVolume();
  };

  const createGraph = async () => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass)
      throw new Error("Web Audio is not available in this browser.");
    const context = new AudioContextClass();
    const source = context.createBufferSource();
    source.buffer = createNoiseBuffer(context, colorRef.current);
    source.loop = true;
    const sourceGain = context.createGain();
    sourceGain.gain.value = 1;
    const master = context.createGain();
    master.gain.value = baseGain();
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = Number(toneRef.current);
    filter.Q.value = 0.707;
    source.connect(sourceGain);
    sourceGain.connect(master);
    master.connect(filter);
    filter.connect(context.destination);
    source.start();
    audioRef.current = { context, source, sourceGain, master, filter };
    await context.resume();
    setAudioReady(true);
  };

  const togglePlayback = async () => {
    if (playingRef.current) {
      const left = timerRef.current
        ? Math.max(0, (endTimeRef.current - clockNow()) / 1000)
        : remainingRef.current;
      clearSleepClock();
      updateRemaining(left);
      await audioRef.current?.context.suspend();
      playingRef.current = false;
      setPlaying(false);
      return;
    }
    try {
      setAudioError("");
      if (!audioRef.current) await createGraph();
      else await audioRef.current.context.resume();
      playingRef.current = true;
      setPlaying(true);
      const duration =
        Number(timerMinutes) === -1
          ? Number(customMinutes)
          : Number(timerMinutes);
      const seconds =
        remainingRef.current > 0
          ? remainingRef.current
          : duration > 0
            ? duration * 60
            : 0;
      if (seconds > 0) startSleepClock(seconds);
      else applyVolume();
    } catch (error) {
      setAudioError(
        error?.message ||
          "Audio playback was blocked. Allow audio in this tab and press Play again.",
      );
      toast.error(
        "The sound could not start. Check this tab's audio permission.",
      );
    }
  };

  const changeColor = (nextColor) => {
    setColor(nextColor);
    colorRef.current = nextColor;
    const audio = audioRef.current;
    if (!audio) return;
    try {
      const nextSource = audio.context.createBufferSource();
      nextSource.buffer = createNoiseBuffer(audio.context, nextColor);
      nextSource.loop = true;
      const nextGain = audio.context.createGain();
      nextGain.gain.value = 0;
      nextSource.connect(nextGain);
      nextGain.connect(audio.master);
      nextSource.start();
      const now = audio.context.currentTime;
      nextGain.gain.setTargetAtTime(1, now, 0.04);
      const oldSource = audio.source,
        oldGain = audio.sourceGain;
      oldGain.gain.setTargetAtTime(0, now, 0.04);
      oldSource.onended = () => {
        oldSource.disconnect();
        oldGain.disconnect();
      };
      oldSource.stop(now + 0.2);
      audio.source = nextSource;
      audio.sourceGain = nextGain;
    } catch {
      setAudioError(
        "This noise color could not be loaded. Try another color or restart playback.",
      );
    }
  };

  const changeTimer = (value) => {
    const next = Number(value);
    setTimerMinutes(next);
    if (playingRef.current) {
      if (next === 0) {
        clearSleepClock();
        updateRemaining(0);
        applyVolume();
      } else startSleepClock((next === -1 ? Number(customMinutes) : next) * 60);
    } else updateRemaining(0);
  };

  const applyPreset = (name) => {
    const preset = PRESETS[name];
    if (!preset) return;
    changeColor(preset.color);
    volumeRef.current = preset.volume;
    setVolume(preset.volume);
    toneRef.current = preset.tone;
    setTone(preset.tone);
    fadeRef.current = preset.fade;
    setFadeSeconds(preset.fade);
    changeTimer(preset.minutes);
  };

  useEffect(() => {
    volumeRef.current = volume;
    fadeRef.current = fadeSeconds;
    if (playingRef.current && audioRef.current) {
      const left = remainingRef.current,
        fade = Math.max(1, Number(fadeSeconds));
      const factor = timerRef.current && left < fade ? left / fade : 1;
      const now = audioRef.current.context.currentTime;
      audioRef.current.master.gain.cancelScheduledValues(now);
      audioRef.current.master.gain.setTargetAtTime(
        0.8 * (Number(volume) / 100) ** 2 * factor,
        now,
        0.08,
      );
    }
  }, [volume, fadeSeconds]);
  useEffect(() => {
    toneRef.current = tone;
    if (audioRef.current)
      audioRef.current.filter.frequency.setTargetAtTime(
        Number(tone),
        audioRef.current.context.currentTime,
        0.05,
      );
  }, [tone]);
  useEffect(
    () => () => {
      clearSleepClock();
      const audio = audioRef.current;
      audioRef.current = null;
      if (audio) {
        try {
          audio.source.stop();
        } catch {}
        void audio.context.close();
      }
    },
    [],
  );

  const bars = useMemo(() => spectrum(color, Number(tone)), [color, tone]);
  const currentColor = COLORS.find((item) => item.id === color);
  const timerLabel =
    timerMinutes === -1
      ? `${customMinutes} min`
      : timerMinutes === 0
        ? "Off"
        : `${timerMinutes} min`;

  return (
    <ToolPageShell widthClassName="max-w-7xl">
      <div className="tt-studio">
        <div className="tt-layout tt-layout-two">
          <ToolCard className="tt-noise-player-card">
            <div className="tt-noise-status">
              <span
                className={playing ? "tt-live-dot is-active" : "tt-live-dot"}
              />
              {playing
                ? `${currentColor.name} noise is playing`
                : `${currentColor.name} noise ready`}
              <span className="tt-noise-timer">
                <Moon size={15} />
                {remaining > 0 ? formatRemaining(remaining) : timerLabel}
              </span>
            </div>
            <div className="tt-noise-visual" aria-hidden="true">
              <div className={`tt-noise-orb noise-${color}`}>
                <span />
                <span />
                <span />
              </div>
              <p>{currentColor.description}</p>
            </div>
            <div className="tt-noise-play-row">
              <ToolButton onClick={togglePlayback}>
                {playing ? (
                  <>
                    <Pause size={18} fill="currentColor" /> Pause sound
                  </>
                ) : (
                  <>
                    <Play size={18} fill="currentColor" /> Play{" "}
                    {currentColor.name.toLowerCase()} noise
                  </>
                )}
              </ToolButton>
              {(playing || audioReady) && (
                <ToolButton
                  variant="secondary"
                  onClick={() => {
                    void stopAudio(true);
                    updateRemaining(0);
                  }}
                >
                  <RotateCcw size={16} /> Stop
                </ToolButton>
              )}
            </div>
            {audioError && <ToolCallout tone="error">{audioError}</ToolCallout>}
            <ToolCallout tone="info">
              The sound is synthesized in this tab. After the first Play, you
              can change color without stopping the audio.
            </ToolCallout>
          </ToolCard>

          <div className="tt-stack">
            <ToolCard>
              <ToolHeading
                title="Choose a noise color"
                description="Each color emphasizes a different range of frequencies. The output is normalized for an even level when switching."
              />
              <div
                className="tt-noise-colors"
                role="group"
                aria-label="Noise color"
              >
                {COLORS.map((item) => (
                  <button
                    key={item.id}
                    className={`tt-noise-color noise-color-${item.id} ${color === item.id ? "is-selected" : ""}`}
                    aria-pressed={color === item.id}
                    onClick={() => changeColor(item.id)}
                  >
                    <span className="tt-color-swatch" />
                    <strong>{item.name}</strong>
                    <small>
                      {item.slope > 0 ? "+" : ""}
                      {item.slope} dB/oct
                    </small>
                    <em>{item.description}</em>
                  </button>
                ))}
              </div>
              <div className="tt-preset-row tt-noise-presets">
                <span>Listening presets</span>
                {Object.keys(PRESETS).map((name) => (
                  <button key={name} onClick={() => applyPreset(name)}>
                    {name}
                  </button>
                ))}
              </div>
            </ToolCard>
            <ToolCard>
              <ToolHeading
                title="Shape the sound"
                description="The master level is squared for finer, gentler control near the quiet end."
                action={<Volume2 size={18} className="tt-muted-icon" />}
              />
              <div className="tt-field">
                <ToolLabel htmlFor="noise-volume">
                  Volume <span className="tt-hint">{volume}%</span>
                </ToolLabel>
                <input
                  id="noise-volume"
                  className="tt-range"
                  type="range"
                  min="0"
                  max="100"
                  value={volume}
                  onChange={(event) => setVolume(Number(event.target.value))}
                />
              </div>
              <div className="tt-field tt-tone-field">
                <ToolLabel htmlFor="noise-tone">
                  Tone filter{" "}
                  <span className="tt-hint">
                    {Number(tone) >= 18000
                      ? "Full spectrum"
                      : `${Number(tone).toLocaleString()} Hz low-pass`}
                  </span>
                </ToolLabel>
                <input
                  id="noise-tone"
                  className="tt-range"
                  type="range"
                  min="200"
                  max="18000"
                  step="100"
                  value={tone}
                  onChange={(event) => setTone(Number(event.target.value))}
                />
                <div className="tt-range-ends">
                  <span>Softer · 200 Hz</span>
                  <span>Full · 18 kHz</span>
                </div>
              </div>
              <div
                className="tt-spectrum"
                role="img"
                aria-label={`${currentColor.name} noise frequency spectrum preview`}
              >
                <div className="tt-spectrum-bars">
                  {bars.map((db, index) => (
                    <div className="tt-spectrum-column" key={index}>
                      <span
                        style={{
                          height: `${Math.max(7, ((db + 48) / 72) * 100)}%`,
                        }}
                      />
                    </div>
                  ))}
                </div>
                <div className="tt-spectrum-labels">
                  <span>31 Hz</span>
                  <span>125</span>
                  <span>500</span>
                  <span>2 kHz</span>
                  <span>8 kHz</span>
                  <span>16 kHz</span>
                </div>
                <small>
                  Relative frequency balance · visualization only, not room
                  loudness
                </small>
              </div>
            </ToolCard>
          </div>
        </div>

        <div className="tt-layout tt-layout-two">
          <ToolCard>
            <ToolHeading
              title="Sleep timer and fade"
              description="The timer counts only while audio is playing. The final seconds gently lower the volume, then stop playback."
              action={<Moon size={18} className="tt-muted-icon" />}
            />
            <div className="tt-field">
              <ToolLabel htmlFor="noise-timer">Stop after</ToolLabel>
              <select
                id="noise-timer"
                className="tt-input"
                value={timerMinutes}
                onChange={(event) => changeTimer(event.target.value)}
              >
                <option value="0">Off · play continuously</option>
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">1 hour</option>
                <option value="90">1 hour 30 minutes</option>
                <option value="120">2 hours</option>
                <option value="-1">Custom…</option>
              </select>
            </div>
            {timerMinutes === -1 && (
              <div className="tt-field">
                <ToolLabel htmlFor="noise-custom-timer">
                  Custom duration <span className="tt-hint">minutes</span>
                </ToolLabel>
                <input
                  id="noise-custom-timer"
                  className="tt-input"
                  type="number"
                  min="1"
                  max="600"
                  value={customMinutes}
                  onChange={(event) => {
                    const next = Math.max(
                      1,
                      Math.min(600, Number(event.target.value) || 1),
                    );
                    setCustomMinutes(next);
                    if (playing) startSleepClock(next * 60);
                  }}
                />
              </div>
            )}
            <div className="tt-field">
              <ToolLabel htmlFor="noise-fade">
                Fade-out length{" "}
                <span className="tt-hint">{fadeSeconds} seconds</span>
              </ToolLabel>
              <select
                id="noise-fade"
                className="tt-input"
                value={fadeSeconds}
                onChange={(event) => setFadeSeconds(Number(event.target.value))}
              >
                <option value="10">10 seconds</option>
                <option value="20">20 seconds</option>
                <option value="30">30 seconds</option>
                <option value="45">45 seconds</option>
                <option value="60">1 minute</option>
                <option value="90">1 minute 30 seconds</option>
              </select>
            </div>
            <div className="tt-result-box tt-result-box-compact">
              <span>Timer status</span>
              <strong>
                {remaining > 0
                  ? formatRemaining(remaining)
                  : timerMinutes === 0
                    ? "No timer"
                    : timerLabel}
              </strong>
              <span className="tt-count-pill">
                {playing ? "Active" : "Starts on Play"}
              </span>
            </div>
          </ToolCard>
          <ToolCard>
            <ToolHeading
              title="Built for quiet focus"
              description="Simple presets make it easy to find a sound that fits the room, your work and your rest."
            />
            <div className="tt-stat-grid tt-stat-grid-two">
              <ToolStat
                label="Sound colors"
                value="5"
                detail="White, pink, brown, blue and violet"
              />
              <ToolStat
                label="Audio source"
                value="Live"
                detail="Generated with Web Audio"
              />
              <ToolStat
                label="Sleep fade"
                value="10–90 sec"
                detail="Choose the fade duration"
              />
              <ToolStat
                label="File handling"
                value="None"
                detail="No recording or download"
              />
            </div>
            <div className="tt-noise-method">
              <Headphones size={18} />
              <p>
                <strong>How the colors differ</strong>
                <span>
                  White noise has a flat spectrum. Pink and brown put more
                  energy into lower frequencies; blue and violet emphasize
                  higher frequencies. A low-pass tone filter further softens the
                  top end.
                </span>
              </p>
            </div>
          </ToolCard>
        </div>
        <ToolCard className="tt-info-card">
          <ToolHeading
            title="Use a comfortable listening level"
            description="The level that reaches your ears depends on your speaker, headphones and device. This page cannot measure acoustic loudness."
          />
          <ToolCallout tone="info">
            Start at a low volume and raise it only as much as you need. For a
            baby&apos;s room, keep any speaker well away from the cot and never
            place it in or on the crib. Follow your pediatrician&apos;s advice
            if you have questions about sleep or hearing.
          </ToolCallout>
          <div className="tt-tips-grid">
            <p>
              <strong>For sleep</strong>
              <span>
                Try brown or pink noise with the fade timer set for 30–60
                seconds.
              </span>
            </p>
            <p>
              <strong>For focus</strong>
              <span>
                Use a balanced color, then lower the tone cutoff if nearby
                sounds are still distracting.
              </span>
            </p>
            <p>
              <strong>For privacy</strong>
              <span>
                All sound generation happens in the browser; there are no files,
                microphone requests or sign-up.
              </span>
            </p>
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
