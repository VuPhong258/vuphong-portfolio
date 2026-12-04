"use client";

import { useEffect, type RefObject } from "react";

/**
 * Tiny scroll engine: writes how far an element has travelled through the
 * viewport as a CSS variable `--p` (0 → 1) on that element. CSS turns `--p`
 * into transforms, so reduced motion and no-JS fallbacks stay in CSS.
 *
 * `start`: viewport fraction where the element's top sits when p = 0.
 * `end`:   viewport fraction where the element's bottom sits when p = 1.
 *   start 1, end 0 → from entering at the bottom to leaving at the top.
 *   start 0, end 0 → from the top of the page until the element is gone.
 */
type Entry = { el: HTMLElement; start: number; end: number; last: number };

const entries = new Set<Entry>();
let frame = 0;

function update() {
  frame = 0;
  const vh = window.innerHeight;
  // Read every rect first, then write, so the browser lays out only once.
  const values = [...entries].map((entry) => {
    const rect = entry.el.getBoundingClientRect();
    const span = (entry.start - entry.end) * vh + rect.height;
    const p = span > 0 ? (entry.start * vh - rect.top) / span : 0;
    return Math.min(1, Math.max(0, p));
  });
  let i = 0;
  for (const entry of entries) {
    const p = Math.round(values[i++] * 1000) / 1000;
    if (p !== entry.last) {
      entry.last = p;
      entry.el.style.setProperty("--p", String(p));
    }
  }
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(update);
}

function register(entry: Entry) {
  if (entries.size === 0) {
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
  }
  entries.add(entry);
  schedule();
  return () => {
    entries.delete(entry);
    entry.el.style.removeProperty("--p");
    if (entries.size === 0) {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };
}

export function useScrollLinked(
  ref: RefObject<HTMLElement | null>,
  start = 1,
  end = 0
): void {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let unregister: (() => void) | null = null;

    const sync = () => {
      if (reducedMotion.matches) {
        unregister?.();
        unregister = null;
      } else if (!unregister) {
        unregister = register({ el, start, end, last: -1 });
      }
    };

    sync();
    reducedMotion.addEventListener("change", sync);
    return () => {
      reducedMotion.removeEventListener("change", sync);
      unregister?.();
    };
  }, [ref, start, end]);
}
