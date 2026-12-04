"use client";

import { useEffect, useRef } from "react";

type Particle = { x: number; y: number; vx: number; vy: number; r: number };
type Blob = { x: number; y: number; ax: number; ay: number; speed: number; phase: number; radius: number; color: string };

// Soft light sources, kept mostly on the right so the text side stays dark.
const BLOBS: Blob[] = [
  { x: 0.72, y: 0.3, ax: 0.08, ay: 0.06, speed: 0.12, phase: 0, radius: 0.55, color: "138, 99, 248" },
  { x: 0.88, y: 0.72, ax: 0.06, ay: 0.08, speed: 0.09, phase: 2.1, radius: 0.5, color: "90, 140, 255" },
  { x: 0.45, y: 0.85, ax: 0.1, ay: 0.05, speed: 0.07, phase: 4.2, radius: 0.45, color: "92, 67, 250" },
];

const LINK_DISTANCE = 140;
const POINTER_DISTANCE = 180;

/**
 * Code-drawn hero background: drifting purple/blue glows plus a constellation
 * of particles that link up near each other and near the pointer.
 * Static frame under prefers-reduced-motion; paused while the tab is hidden.
 * With `particlesOnly` the glows are skipped (the aurora video supplies colour).
 */
export function AnimatedBackground({ particlesOnly = false }: { particlesOnly?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: -9999, y: -9999 };
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let frameId = 0;
    let running = false;
    let lastTime = 0;
    let inView = true;
    let canvasTop = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvasTop = rect.top + window.scrollY;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(90, Math.max(26, Math.round((width * height) / 16000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() * 1.3 + 0.5,
      }));
      if (!running) draw(lastTime);
    };

    const draw = (timeMs: number) => {
      const t = timeMs / 1000;
      ctx.clearRect(0, 0, width, height);

      const base = Math.max(width, height);
      for (const b of particlesOnly ? [] : BLOBS) {
        const cx = width * (b.x + Math.sin(t * b.speed + b.phase) * b.ax);
        const cy = height * (b.y + Math.cos(t * b.speed * 1.3 + b.phase) * b.ay);
        const radius = base * b.radius;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        g.addColorStop(0, `rgba(${b.color}, 0.32)`);
        g.addColorStop(0.45, `rgba(${b.color}, 0.1)`);
        g.addColorStop(1, `rgba(${b.color}, 0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      }

      // Connections
      ctx.lineWidth = 1;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < LINK_DISTANCE) {
            ctx.strokeStyle = `rgba(156, 122, 250, ${(1 - dist / LINK_DISTANCE) * 0.22})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        const pd = Math.hypot(a.x - pointer.x, a.y - pointer.y);
        if (pd < POINTER_DISTANCE) {
          ctx.strokeStyle = `rgba(90, 140, 255, ${(1 - pd / POINTER_DISTANCE) * 0.45})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }

      // Dots
      for (const p of particles) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const step = (timeMs: number) => {
      const delta = lastTime ? Math.min((timeMs - lastTime) / 16.67, 3) : 1;
      lastTime = timeMs;
      for (const p of particles) {
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        if (p.x < -10) p.x = width + 10;
        else if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        else if (p.y > height + 10) p.y = -10;
      }
      draw(timeMs);
      frameId = requestAnimationFrame(step);
    };

    // Pointer coords arrive in viewport space; the canvas sits at the top of the
    // page, so offsetting by scroll avoids a layout read on every pointer move.
    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY + window.scrollY - canvasTop;
    };
    const onPointerLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const start = () => {
      if (running || !inView || reducedMotion.matches || document.hidden) return;
      running = true;
      lastTime = 0;
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      frameId = requestAnimationFrame(step);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", onPointerMove);
    };

    const onVisibility = () => (document.hidden ? stop() : start());
    const onMotionChange = () => {
      if (reducedMotion.matches) {
        stop();
        draw(lastTime);
      } else {
        start();
      }
    };

    // Only animate while the hero is on screen.
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) start();
      else stop();
    });

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    intersectionObserver.observe(canvas);
    resize();
    start();

    document.addEventListener("visibilitychange", onVisibility);
    reducedMotion.addEventListener("change", onMotionChange);
    document.documentElement.addEventListener("pointerleave", onPointerLeave);

    return () => {
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotion.removeEventListener("change", onMotionChange);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [particlesOnly]);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: "absolute", inset: 0, display: "block", width: "100%", height: "100%" }}
    />
  );
}
