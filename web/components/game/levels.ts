import type { Direction } from "./types";

export type { Direction };

export interface LevelConfig {
  id: number;
  name: string;
  sequenceLength: number;
  /** Time window to perform correct swipe */
  promptWindowMs: number;
  /** Pause between successful steps */
  stepCooldownMs: number;
  lives: number;
  glitchIntensity: number;
}

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: "BOOT SECTOR",
    sequenceLength: 4,
    promptWindowMs: 2400,
    stepCooldownMs: 450,
    lives: 3,
    glitchIntensity: 0.3,
  },
  {
    id: 2,
    name: "OVERCLOCK",
    sequenceLength: 7,
    promptWindowMs: 1500,
    stepCooldownMs: 320,
    lives: 2,
    glitchIntensity: 0.55,
  },
  {
    id: 3,
    name: "NEON CORE",
    sequenceLength: 10,
    promptWindowMs: 980,
    stepCooldownMs: 240,
    lives: 2,
    glitchIntensity: 0.8,
  },
];

const DIRS: Direction[] = ["up", "right", "down", "left"];

export function randomSequence(len: number): Direction[] {
  const out: Direction[] = [];
  for (let i = 0; i < len; i++) {
    out.push(DIRS[Math.floor(Math.random() * DIRS.length)]!);
  }
  return out;
}

export const STORAGE_MAX_LEVEL = "gos_max_unlocked";
