"use client";

import { useEffect, useRef } from "react";
import type { Direction } from "./types";

function classify(dx: number, dy: number, minDist: number): Direction | null {
  const adx = Math.abs(dx);
  const ady = Math.abs(dy);
  if (adx < minDist && ady < minDist) return null;
  if (adx > ady) return dx > 0 ? "right" : "left";
  return dy > 0 ? "down" : "up";
}

type SwipeFieldOptions = {
  minDist?: number;
  /** When false, listeners are not attached (e.g. menu screen before playfield exists). */
  active?: boolean;
};

export function useSwipeField(
  onSwipe: (direction: Direction) => void,
  { minDist = 52, active = true }: SwipeFieldOptions = {},
) {
  const ref = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const handler = useRef(onSwipe);

  useEffect(() => {
    handler.current = onSwipe;
  }, [onSwipe]);

  useEffect(() => {
    if (!active) return;
    const el = ref.current;
    if (!el) return;

    function onDown(x: number, y: number) {
      start.current = { x, y };
    }

    function onUp(x: number, y: number) {
      if (!start.current) return;
      const dx = x - start.current.x;
      const dy = y - start.current.y;
      start.current = null;
      const dir = classify(dx, dy, minDist);
      if (dir) handler.current(dir);
    }

    const ts = (e: TouchEvent) => {
      const t = e.touches[0] ?? e.changedTouches[0];
      if (t) onDown(t.clientX, t.clientY);
    };
    const te = (e: TouchEvent) => {
      const t = e.changedTouches[0];
      if (t) onUp(t.clientX, t.clientY);
    };
    const md = (e: MouseEvent) => {
      if (e.button !== 0) return;
      onDown(e.clientX, e.clientY);
    };
    const mu = (e: MouseEvent) => {
      if (e.button !== 0) return;
      onUp(e.clientX, e.clientY);
    };

    el.addEventListener("touchstart", ts, { passive: true });
    el.addEventListener("touchend", te, { passive: true });
    el.addEventListener("mousedown", md);
    const winMu = (e: MouseEvent) => mu(e);
    window.addEventListener("mouseup", winMu);

    return () => {
      start.current = null;
      el.removeEventListener("touchstart", ts);
      el.removeEventListener("touchend", te);
      el.removeEventListener("mousedown", md);
      window.removeEventListener("mouseup", winMu);
    };
  }, [minDist, active]);

  return ref;
}
