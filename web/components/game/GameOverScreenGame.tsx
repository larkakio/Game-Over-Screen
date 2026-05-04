"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  LEVELS,
  type LevelConfig,
  randomSequence,
  STORAGE_MAX_LEVEL,
  type Direction,
} from "./levels";
import { useSwipeField } from "./useSwipeField";

type Phase = "title" | "play" | "won" | "dead";

function readMaxUnlocked(): number {
  if (typeof window === "undefined") return 1;
  const raw = localStorage.getItem(STORAGE_MAX_LEVEL);
  const n = raw ? parseInt(raw, 10) : 1;
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(n, LEVELS.length);
}

function writeMaxUnlocked(levelId: number) {
  const cur = readMaxUnlocked();
  if (levelId > cur) localStorage.setItem(STORAGE_MAX_LEVEL, String(levelId));
}

function ArrowGlyph({ dir }: { dir: Direction }) {
  const rotate: Record<Direction, string> = {
    up: "-rotate-90",
    down: "rotate-90",
    left: "rotate-180",
    right: "",
  };
  return (
    <span
      className={`inline-block text-6xl text-cyan-300 drop-shadow-[0_0_20px_rgba(0,240,255,0.9)] sm:text-7xl ${rotate[dir]}`}
      aria-hidden
    >
      ➤
    </span>
  );
}

export function GameOverScreenGame() {
  const [maxUnlocked, setMaxUnlocked] = useState(1);
  const [phase, setPhase] = useState<Phase>("title");
  const [levelPick, setLevelPick] = useState(1);
  const [level, setLevel] = useState<LevelConfig>(LEVELS[0]!);
  const [sequence, setSequence] = useState<Direction[]>([]);
  const [step, setStep] = useState(0);
  const [lives, setLives] = useState(3);
  const [deadline, setDeadline] = useState<number | null>(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setMaxUnlocked(readMaxUnlocked());
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const armDeadline = useCallback((ms: number) => {
    setDeadline(Date.now() + ms);
  }, []);

  useEffect(() => {
    if (phase !== "play" || deadline == null) return;
    const ms = Math.max(0, deadline - Date.now());
    const id = window.setTimeout(() => {
      setLives((lv) => {
        if (lv <= 1) {
          setPhase("dead");
          setDeadline(null);
          return 0;
        }
        setTimeout(() => armDeadline(level.promptWindowMs), 0);
        return lv - 1;
      });
    }, ms);
    return () => clearTimeout(id);
  }, [deadline, phase, level.promptWindowMs, armDeadline]);

  const startLevel = (id: number) => {
    const cfg = LEVELS.find((l) => l.id === id) ?? LEVELS[0]!;
    setLevel(cfg);
    const seq = randomSequence(cfg.sequenceLength);
    setSequence(seq);
    setStep(0);
    setLives(cfg.lives);
    setPhase("play");
    setDeadline(null);
    queueMicrotask(() => armDeadline(cfg.promptWindowMs));
  };

  const onSwipe = useCallback(
    (dir: Direction) => {
      if (phase !== "play" || !sequence.length) return;

      const expected = sequence[step];
      if (!expected) return;

      if (dir === expected) {
        const next = step + 1;
        if (next >= sequence.length) {
          setPhase("won");
          writeMaxUnlocked(level.id + 1);
          setMaxUnlocked(readMaxUnlocked());
          setDeadline(null);
          return;
        }
        setStep(next);
        setDeadline(null);
        setTimeout(() => armDeadline(level.promptWindowMs), level.stepCooldownMs);
      } else {
        setLives((lv) => {
          const n = lv - 1;
          if (n <= 0) {
            setPhase("dead");
            setDeadline(null);
            return 0;
          }
          setDeadline(null);
          setTimeout(() => armDeadline(level.promptWindowMs), 140);
          return n;
        });
      }
    },
    [phase, sequence, step, level, armDeadline],
  );

  const fieldRef = useSwipeField(onSwipe, { active: phase === "play" });

  const progress = useMemo(() => {
    if (!sequence.length) return 0;
    return step / sequence.length;
  }, [step, sequence.length]);

  const glitchOpacity = 0.45 + level.glitchIntensity * 0.45;

  return (
    <div className="relative flex min-h-0 flex-1 flex-col animate-neon-flicker">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(255,0,170,0.08)_0%,_transparent_55%)]" />
      <div
        className="pointer-events-none absolute inset-0 opacity-30 mix-blend-screen"
        style={{
          backgroundImage: `repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(0, 240, 255, 0.04) 2px,
            rgba(0, 240, 255, 0.04) 4px
          )`,
        }}
      />

      <div className="relative z-10 flex flex-1 flex-col px-3 pb-2 pt-4">
        {phase === "title" ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
            <h1 className="max-w-xs font-[family-name:var(--font-orbitron)] text-3xl font-bold uppercase leading-tight tracking-tight text-transparent [text-shadow:2px_0_0_#ff00aa,-2px_0_0_#00f0ff] bg-gradient-to-br from-fuchsia-400 via-cyan-300 to-lime-300 bg-clip-text">
              Game Over Screen
            </h1>
            <p className="max-w-sm font-mono text-xs leading-relaxed text-cyan-100/70">
              Stabilize the matrix. Swipe in the direction shown before the pulse
              collapses.
            </p>
            <div className="flex flex-col gap-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-magenta-400/80">
                Select level · Unlocked {maxUnlocked} / {LEVELS.length}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {LEVELS.map((L) => {
                  const locked = L.id > maxUnlocked;
                  return (
                    <button
                      key={L.id}
                      type="button"
                      disabled={locked}
                      onClick={() => {
                        setLevelPick(L.id);
                        startLevel(L.id);
                      }}
                      className={`min-w-[5.5rem] rounded border px-3 py-2 font-mono text-xs uppercase tracking-wider ${
                        locked
                          ? "cursor-not-allowed border-white/10 bg-white/5 text-white/25"
                          : levelPick === L.id
                            ? "border-cyan-400 bg-cyan-500/20 text-cyan-100"
                            : "border-white/20 bg-black/40 text-white/80 hover:border-cyan-500/50"
                      }`}
                    >
                      {L.id}. {L.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : null}

        {phase === "play" ? (
          <>
            <div className="mb-3 flex items-center justify-between gap-2 font-mono text-[11px] text-lime-300/90">
              <span>
                {level.name} · STEP {step + 1}/{sequence.length}
              </span>
              <span>LIVES {lives}</span>
            </div>
            <div className="mb-2 h-1 w-full overflow-hidden rounded bg-black/60">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 via-fuchsia-500 to-lime-400 transition-[width] duration-300"
                style={{ width: `${progress * 100}%` }}
              />
            </div>

            <div
              ref={fieldRef}
              className="relative flex flex-1 touch-none select-none flex-col items-center justify-center overflow-hidden rounded-lg border-2 border-cyan-500/40 bg-[#050510]/90 shadow-[inset_0_0_80px_rgba(255,0,170,0.12),0_0_40px_rgba(0,240,255,0.15)] animate-screen-glitch"
              style={{ touchAction: "none", opacity: glitchOpacity }}
            >
              <div className="animate-chromatic-text">
                {sequence[step] ? (
                  <>
                    <p className="mb-4 text-center font-mono text-[10px] tracking-[0.4em] text-fuchsia-400">
                      SWIPE
                    </p>
                    <ArrowGlyph dir={sequence[step]!} />
                  </>
                ) : null}
              </div>
              <p className="mt-8 font-mono text-[10px] text-white/40">
                Drag on this field · U D L R
              </p>
            </div>
          </>
        ) : null}

        {phase === "won" ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-2 text-center">
            <p className="font-[family-name:var(--font-orbitron)] text-2xl uppercase tracking-[0.2em] text-lime-300 drop-shadow-[0_0_20px_rgba(184,255,0,0.8)]">
              Continue?
            </p>
            <p className="font-mono text-sm text-cyan-200/80">
              Level {level.id} cleared. Matrix stable.
            </p>
            {level.id < LEVELS.length ? (
              <button
                type="button"
                className="rounded border border-lime-400/60 bg-lime-500/15 px-6 py-3 font-mono text-sm uppercase tracking-widest text-lime-100"
                onClick={() => startLevel(level.id + 1)}
              >
                Next level
              </button>
            ) : (
              <p className="font-mono text-xs text-magenta-300">
                All sectors cleared. You beat the Game Over screen.
              </p>
            )}
            <button
              type="button"
              className="text-sm text-white/40 underline"
              onClick={() => setPhase("title")}
            >
              Menu
            </button>
          </div>
        ) : null}

        {phase === "dead" ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4">
            <p className="font-[family-name:var(--font-orbitron)] text-3xl uppercase text-magenta-400 drop-shadow-[0_0_24px_#ff00aa]">
              Game Over
            </p>
            <button
              type="button"
              className="rounded border border-cyan-500/50 px-5 py-2 font-mono text-xs uppercase tracking-widest text-cyan-200"
              onClick={() => startLevel(level.id)}
            >
              Retry sector
            </button>
            <button
              type="button"
              className="text-xs text-white/35"
              onClick={() => setPhase("title")}
            >
              Menu
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
