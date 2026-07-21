"use client";

import { useEffect, useRef, useState } from "react";
import { useAppStorage } from "@/lib/app-sdk";

const PRESETS = [
  { label: "Soft", emoji: "🍳", seconds: 6 * 60 },
  { label: "Medium", emoji: "🥚", seconds: 8 * 60 },
  { label: "Hard", emoji: "🪨", seconds: 11 * 60 },
] as const;

function format(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function beep(ctx: AudioContext) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.value = 880;
  gain.gain.setValueAtTime(0.4, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
  osc.start();
  osc.stop(ctx.currentTime + 0.5);
}

export default function EggTimerApp() {
  const { value: lastSeconds, setValue: saveLastSeconds } = useAppStorage(
    "egg-timer",
    "last-seconds",
    PRESETS[1].seconds
  );
  const [selected, setSelected] = useState<number | null>(null);
  // Absolute end timestamp so the countdown survives tab backgrounding.
  const [endAt, setEndAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [done, setDone] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);

  const seconds = selected ?? lastSeconds;
  const remaining = endAt ? Math.max(0, Math.ceil((endAt - now) / 1000)) : seconds;
  const running = endAt !== null && !done;

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => {
    if (running && remaining === 0) setDone(true);
  }, [running, remaining]);

  // Alarm: repeat a beep while in the done state.
  useEffect(() => {
    if (!done) return;
    const ctx = audioRef.current;
    if (!ctx) return;
    beep(ctx);
    const t = setInterval(() => beep(ctx), 1000);
    if (navigator.vibrate) navigator.vibrate([300, 100, 300]);
    return () => clearInterval(t);
  }, [done]);

  function start() {
    // AudioContext must be created in a user gesture for iOS Safari.
    if (!audioRef.current) {
      audioRef.current = new AudioContext();
    }
    audioRef.current.resume();
    saveLastSeconds(seconds);
    setNow(Date.now());
    setEndAt(Date.now() + seconds * 1000);
    setDone(false);
  }

  function reset() {
    setEndAt(null);
    setDone(false);
  }

  return (
    <div
      className={`flex flex-1 flex-col items-center justify-center gap-10 px-6 transition-colors ${
        done ? "animate-pulse bg-red-900/60" : ""
      }`}
    >
      <div className="text-8xl font-thin tabular-nums tracking-tight">
        {done ? "0:00" : format(remaining)}
      </div>

      {done && (
        <div className="text-2xl font-semibold text-red-300">🥚 Eggs are ready!</div>
      )}

      {!endAt && (
        <div className="flex w-full flex-col gap-4">
          <div className="flex justify-center gap-3">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => setSelected(p.seconds)}
                className={`flex flex-col items-center gap-1 rounded-2xl px-5 py-3 text-sm font-medium transition-colors ${
                  seconds === p.seconds
                    ? "bg-amber-500 text-black"
                    : "bg-neutral-800 text-neutral-200"
                }`}
              >
                <span className="text-2xl">{p.emoji}</span>
                {p.label} · {format(p.seconds)}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-center gap-4 text-neutral-300">
            <button
              onClick={() => setSelected(Math.max(60, seconds - 60))}
              className="h-11 w-11 rounded-full bg-neutral-800 text-xl"
              aria-label="One minute less"
            >
              −
            </button>
            <span className="text-sm">1 min steps</span>
            <button
              onClick={() => setSelected(seconds + 60)}
              className="h-11 w-11 rounded-full bg-neutral-800 text-xl"
              aria-label="One minute more"
            >
              +
            </button>
          </div>
        </div>
      )}

      {endAt ? (
        <button
          onClick={reset}
          className="w-40 rounded-full bg-neutral-800 py-4 text-lg font-semibold text-red-400"
        >
          {done ? "Stop" : "Cancel"}
        </button>
      ) : (
        <button
          onClick={start}
          className="w-40 rounded-full bg-green-600 py-4 text-lg font-semibold"
        >
          Start
        </button>
      )}
    </div>
  );
}
